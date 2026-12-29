/* Sun: the hour of the day, shown by what the light does, for from above one never sees the sky. Light is never a colour laid over the whole
   picture (Robin turned that down: "more like some weird filter over it", 2026-10-12). It falls on some things and not on others:
     the open ground takes the sun's colour (ground), what stands is gold on the sun's side and cool on the other (Props, st.low), the shadows
     are the sky's blue (shadows), and only when the sun is gone does the sky's blue come over everything (draw), with holes where fires burn.
   Every colour is a factor, 1 as painted: a factor cannot lift a dark, so lines and darks stay dark at every hour.
     Sun.setup(look, takes)      an idea's `light` is the sun's own colour; takes: how much a land takes of it, for snow is no desert at sunset
     Sun.state(hour)      the row of that hour, blended
     Sun.ground(c, box, st), Sun.shadows(c, st, lay) before what stands is drawn; Sun.draw(c, view, st, lights) after it
     lay(foot) is called with foot(x, y, wide, draw), once for everything that stands
   side: where the sun is, 1 the right (morning), -1 the left. shade: what is left of a colour in the shadow; blue: what the sky adds there;
   sk, len: a shadow's strength, length. low: how much the sun comes from the side. sky: over all; cool: how much of its colour a thing gives up to the blue. mist: how much lies about. Loads in Node. */
var Sun = (function () {
  var KEYS = [
    { h: 4, side: 1, sun: [1, 1, 1], shade: [0.6, 0.68, 0.9], blue: [0, 0, 0], sk: 0, len: 2.6, low: 0, sky: [0.34, 0.42, 0.68], cool: 0.36, night: 0.85, mist: 0.6 },
    { h: 4.8, side: 1, sun: [1.06, 0.97, 0.92], shade: [0.56, 0.64, 0.9], blue: [0, 3, 12], sk: 0.3, len: 2.9, low: 0.35, sky: [0.68, 0.72, 0.93], cool: 0.2, night: 0.35, mist: 0.9 },
    { h: 5.5, side: 1, sun: [1.17, 0.99, 0.8], shade: [0.52, 0.62, 0.9], blue: [0, 4, 16], sk: 0.75, len: 2.8, low: 0.8, sky: [0.94, 0.94, 1], cool: 0.04, night: 0.06, mist: 1 },
    { h: 6.5, side: 0.95, sun: [1.13, 1.01, 0.85], shade: [0.54, 0.63, 0.9], blue: [0, 4, 14], sk: 0.85, len: 2.3, low: 0.6, sky: [1, 1, 1], cool: 0, night: 0, mist: 0.8 },
    { h: 9, side: 0.6, sun: [1.04, 1.01, 0.95], shade: [0.6, 0.68, 0.9], blue: [0, 2, 10], sk: 0.9, len: 1.5, low: 0.18, sky: [1, 1, 1], cool: 0, night: 0, mist: 0.15 },
    { h: 12, side: 0.1, sun: [1.02, 1.01, 0.98], shade: [0.62, 0.7, 0.9], blue: [0, 2, 10], sk: 0.9, len: 1, low: 0, sky: [1, 1, 1], cool: 0, night: 0, mist: 0 },
    { h: 15, side: -0.55, sun: [1.05, 1.02, 0.93], shade: [0.6, 0.68, 0.9], blue: [0, 2, 10], sk: 0.9, len: 1.5, low: 0.18, sky: [1, 1, 1], cool: 0, night: 0, mist: 0 },
    { h: 17, side: -0.85, sun: [1.11, 1.02, 0.86], shade: [0.54, 0.65, 0.92], blue: [0, 4, 16], sk: 0.92, len: 2, low: 0.6, sky: [1, 1, 1], cool: 0, night: 0, mist: 0.05 },
    { h: 18.5, side: -1, sun: [1.19, 1.03, 0.77], shade: [0.47, 0.59, 0.94], blue: [0, 6, 24], sk: 0.95, len: 2.9, low: 1, sky: [1, 1, 1], cool: 0, night: 0, mist: 0.15 },
    { h: 19.5, side: -1, sun: [1.18, 1, 0.82], shade: [0.48, 0.57, 0.94], blue: [0, 4, 22], sk: 0.7, len: 3.3, low: 0.9, sky: [0.82, 0.87, 1], cool: 0.12, night: 0.12, mist: 0.35 },
    { h: 20.5, side: -1, sun: [1.02, 0.96, 0.96], shade: [0.6, 0.68, 0.95], blue: [0, 0, 6], sk: 0.2, len: 2.6, low: 0.25, sky: [0.5, 0.6, 0.94], cool: 0.38, night: 0.5, mist: 0.5 },
    { h: 21.7, side: -1, sun: [1, 1, 1], shade: [0.6, 0.68, 0.9], blue: [0, 0, 0], sk: 0, len: 2, low: 0, sky: [0.3, 0.39, 0.64], cool: 0.44, night: 1, mist: 0.4 },
    { h: 26.8, side: 1, sun: [1, 1, 1], shade: [0.6, 0.68, 0.9], blue: [0, 0, 0], sk: 0, len: 2, low: 0, sky: [0.3, 0.39, 0.64], cool: 0.44, night: 1, mist: 0.4 }
  ], own = [1, 1, 1], pale = 1;
  function setup(look, takes) { pale = takes == null ? 1 : takes; var h = look && look.light, c = h && [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }), m = c && Math.max(c[0], c[1], c[2], 1); own = c ? c.map(function (v) { return Math.pow(v / m, 0.25); }) : [1, 1, 1]; }
  function mix(a, b, t) { return Array.isArray(a) ? a.map(function (v, i) { return v + (b[i] - v) * t; }) : a + (b - a) * t; }
  function state(hour) {
    var h = ((hour % 24) + 24) % 24, i, k, s = { hour: h }; if (h < KEYS[0].h) h += 24;
    for (i = KEYS.length - 1; i > 0 && KEYS[i].h > h; i--);
    var a = KEYS[i], b = KEYS[(i + 1) % KEYS.length], bh = i + 1 < KEYS.length ? b.h : b.h + 24, u = (h - a.h) / (bh - a.h); u = u * u * (3 - 2 * u);
    for (k in a) if (k !== 'h') s[k] = mix(a[k], b[k], u); s.sun = s.sun.map(function (v, j) { return (1 + (v - 1) * pale) * (1 + (own[j] - 1) * pale * (1 - s.night)); }); s.shade = s.shade.map(function (v) { return v + (1 - v) * (1 - pale) * 0.5; }); return s;
  }
  function rgb(f, k) { return 'rgb(' + f.map(function (v) { return Math.round(Math.max(0, Math.min(1, v)) * (k || 255)); }).join(',') + ')'; }
  function times(c, v, f) {                   /* everything drawn so far times f: under 1 by multiply, over 1 by color-dodge (which divides) */
    c.save(); if (Math.min(f[0], f[1], f[2]) < 0.995) { c.globalCompositeOperation = 'multiply'; c.fillStyle = rgb(f); c.fillRect(v.x || 0, v.y || 0, v.w, v.h); }
    if (Math.max(f[0], f[1], f[2]) > 1.005) { c.globalCompositeOperation = 'color-dodge'; c.fillStyle = rgb(f.map(function (q) { return q > 1 ? 1 - 1 / q : 0; })); c.fillRect(v.x || 0, v.y || 0, v.w, v.h); } c.restore();
  }
  function ground(c, box, st) { times(c, box, st.sun); }
  function angle(side) { return side >= 0 ? 0.36 + (Math.PI - 0.48) * side : 0.36 - 0.48 * -side; }      /* which way a shadow lies: to the west in the morning, up at noon, to the east in the evening */

  var layer = null, dark = null;
  function sheet(cv, w, h) { cv = cv || document.createElement('canvas'); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } return cv; }
  function shadows(c, st, lay) {              /* every picture once more, laid flat from its foot, into one layer half the size, and that laid down once: where two cross it is no darker. It takes the sun's gold away again and leaves the sky's blue */
    if (st.sk < 0.01) return; var W = c.canvas.width, H = c.canvas.height, M = c.getTransform(), e = Math.round(M.e / 2) * 2, f = Math.round(M.f / 2) * 2, a = angle(st.side), k = 0.5 * st.len, ca = Math.cos(a) * k, sa = Math.sin(a) * k, g;
    layer = sheet(layer, Math.ceil(W / 2) + 2, Math.ceil(H / 2) + 2); g = layer.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, layer.width, layer.height);
    lay(function (x, y, wide, draw) {         /* wide: 0 a thing that stands (its shadow turns with the sun), 1 a long low one (it keeps its length) */
      var p = Math.sin(a) * (1 - wide) + wide, q = -0.75 * Math.cos(a) * (1 - wide); g.setTransform(M.a / 2, 0, 0, M.d / 2, e / 2 + 1, f / 2 + 1); g.transform(p, q, -ca, -sa, x - p * x + ca * y, y - q * x + sa * y); draw(g);
    });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = st.sk;
    [['multiply', rgb(st.shade.map(function (q, i) { return q / st.sun[i]; }))], ['lighter', rgb(st.blue.map(function (q) { return q / 255; }))]].forEach(function (p) {
      g.fillStyle = p[1]; g.fillRect(0, 0, layer.width, layer.height); c.globalCompositeOperation = p[0]; c.drawImage(layer, M.e - e - 2, M.f - f - 2, layer.width * 2, layer.height * 2); }); c.restore();      /* made on whole points, laid down where the eye truly is: the edges neither shimmer nor jump */
  }
  function draw(c, v, st, lights) {           /* the sky's blue once the sun is gone, and the fires in it. lights: [{ x, y, r, k }] in the picture's own units */
    if (st.night < 0.01 && st.cool < 0.01) { times(c, v, st.sky); return; }
    dark = sheet(dark, Math.ceil(v.w / 2), Math.ceil(v.h / 2)); var g = dark.getContext('2d'), n = Math.sqrt(st.night);
    function round(to, x, y, r, stops) { var q = to.createRadialGradient(x, y, 0, x, y, r); stops.forEach(function (p) { q.addColorStop(p[0], p[1]); }); to.save(); to.translate(0, y * 0.25); to.scale(1, 0.75); to.fillStyle = q; to.fillRect(x - r, y - r, r * 2, r * 2); to.restore(); }
    function lay(op, fill, hole, how) { g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, dark.width, dark.height); g.fillStyle = fill; g.fillRect(0, 0, dark.width, dark.height); g.globalCompositeOperation = how; (lights || []).forEach(function (l) { round(g, l.x / 2, l.y / 2, l.r / 2, hole(n * l.k)); }); c.globalCompositeOperation = op; c.drawImage(dark, 0, 0, v.w, v.h); }
    c.save(); c.globalAlpha = st.cool; lay('color', '#4f74b4', function (k) { return [[0, 'rgba(0,0,0,' + k + ')'], [0.5, 'rgba(0,0,0,' + 0.8 * k + ')'], [1, 'rgba(0,0,0,0)']]; }, 'destination-out');      /* colours give way to the blue; how light or dark a thing is stays */
    c.globalAlpha = 1; lay('multiply', rgb(st.sky), function (k) { return [[0, 'rgba(255,226,178,' + k + ')'], [0.35, 'rgba(255,206,146,' + 0.8 * k + ')'], [0.7, 'rgba(214,170,140,' + 0.28 * k + ')'], [1, 'rgba(120,120,150,0)']]; }, 'source-over');      /* a fire's light takes the night's place, it is not added to it: orange on blue is pink */
    c.globalCompositeOperation = 'color-dodge'; (lights || []).forEach(function (l) { var k = n * l.k; round(c, l.x, l.y, l.r * 0.7, [[0, rgb([0.36 * k, 0.17 * k, 0])], [0.5, rgb([0.17 * k, 0.05 * k, 0])], [1, '#000']]); }); c.restore();
  }
  var one = null, two = null;
  function side(c, x, y, w, h, low, draw) {   /* a figure with the sun at its side, as Props.sided does for a tree: painted anew each picture, for it moves. x, y the foot; w, h round it */
    if (Math.abs(low) < 0.03) { draw(c); return; } var M = c.getTransform(), a = M.a, W = Math.ceil(w * a), H = Math.ceil(h * a), X = Math.floor(M.e + (x - w / 2) * a), Y = Math.floor(M.f + (y - h * 0.7) * a), g, left = low > 0, q, t = Math.abs(low);
    one = one || document.createElement('canvas'); two = two || document.createElement('canvas'); if (one.width < W || one.height < H) { one.width = two.width = W; one.height = two.height = H; } g = one.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.setTransform(a, 0, 0, a, M.e - X, M.f - Y); draw(g);
    q = two.getContext('2d'); q.globalCompositeOperation = 'copy'; q.drawImage(one, 0, 0, W, H, 0, 0, W, H); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#1e1814'; g.fillRect(0, 0, W, H);      /* the line's own dark behind it while it is coloured, or its soft edge takes the white of the light */
    function lay(op, l, m, r) { var p = g.createLinearGradient(W * 0.36, 0, W * 0.64, 0); p.addColorStop(left ? 0 : 1, rgb(l)); p.addColorStop(0.5, rgb(m)); p.addColorStop(left ? 1 : 0, rgb(r)); g.globalCompositeOperation = op; g.fillStyle = p; g.fillRect(0, 0, W, H); }
    lay('multiply', [1, 1 - 0.04 * t, 1 - 0.16 * t], [1, 1, 1], [1 - 0.36 * t, 1 - 0.26 * t, 1 - 0.04 * t]); lay('color-dodge', [0.34 * t, 0.2 * t, 0.03 * t], [0.1 * t, 0.05 * t, 0], [0, 0, 0]); g.globalCompositeOperation = 'destination-in'; g.drawImage(two, 0, 0);
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(one, 0, 0, W, H, X, Y, W, H); c.restore();
  }
  function clock(h) { var a = Math.floor(h), m = Math.floor((h - a) * 60); return (a < 10 ? '0' : '') + a + ':' + (m < 10 ? '0' : '') + m; }
  return { KEYS: KEYS, setup: setup, state: state, angle: angle, ground: ground, shadows: shadows, side: side, draw: draw, clock: clock };
})();
if (typeof module !== 'undefined') module.exports = Sun;
