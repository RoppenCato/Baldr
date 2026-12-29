/* Props: the pictures of what stands in the world (assets/things.js, assets/things/*.webp) and how they are drawn so that they stand
   in the ground and not on it like stickers: a dark halo under the foot, the meadow's own blades over the base, a sway in the
   wind, a shiver when struck, a fall when felled. A thing with an _autumn or _winter picture takes it when the land's season says so.
     Props.load(season, kinds, done)      every picture that land needs, fetched before the first frame
     Props.draw(c, t, time, low, onGrass) Props.flat(g, t)  its picture alone, for the shadow        Props.step(t, dt) */
var Props = (function () {
  function need(name, file) { return typeof require === 'function' ? require(file) : window[name]; }
  var World = need('World', './world.js'), Sheets = need('Sheets', './sheets.js'), img = {}, season = '', halo = null, lit = {}, tufts = {}, blade = null, wind = { x: 0, t: 0 };
  function nameOf(t) { var b = PLAIN[t.kind] || t.kind + '_' + t.v; return season && THINGS[b + '_' + season] ? b + '_' + season : b; }
  var PLAIN = { tent: 'tent', logSeat: 'logSeat', woodpile: 'woodpile', cart: 'cart', fire: 'fire_base' };
  function load(K, things, done) {
    season = K.season || ''; blade = K.blade; tufts = {}; var want = {}, left = 1; things.forEach(function (t) { want[nameOf(t)] = 1; }); want.fire_base = want.fire_embers = want.fire_flames = 1;
    function one() { if (--left === 0) done(); }
    Object.keys(want).forEach(function (n) { if (!THINGS[n] || (img[n] && img[n].pic)) return; left++; img[n] = Sheets.picture('assets/things/' + n + '.webp', one, function () { Log.err('picture', new Error('no picture ' + n)); one(); }); }); one();
  }
  function size(t) { var m = THINGS[nameOf(t)]; return m ? { w: m[0] * m[4] * t.s, h: m[3] * m[4] * t.s } : { w: 0, h: 0 }; }
  function put(c, n, x, y, s, low) {          /* low: how much of the low sun is on it, + from the left, - from the right */
    var m = THINGS[n], im = img[n] && img[n].pic; if (!m || !im) return; var k = m[4] * s, a = c.globalAlpha; c.drawImage(im, x - m[2] * k, y - m[3] * k, m[0] * k, m[1] * k);
    if (low && Math.abs(low) > 0.02) { c.globalAlpha = a * Math.abs(low); c.drawImage(sided(n, im, low > 0), x - m[2] * k, y - m[3] * k, m[0] * k, m[1] * k); c.globalAlpha = a; }
  }
  function sided(n, im, left) {               /* the same picture with the sun at its side: gold where it looks that way, the sky's blue on the other. Made once, faded in over the plain one as the sun sinks */
    var key = n + (left ? '<' : '>'), cv = lit[key], g, w = im.width, h = im.height, r = Math.max(w, h), q; if (cv) return cv;
    cv = lit[key] = document.createElement('canvas'); cv.width = w; cv.height = h; g = cv.getContext('2d'); g.fillStyle = '#1e1814'; g.fillRect(0, 0, w, h); g.drawImage(im, 0, 0);      /* on the line's own dark, or the soft edge takes the white of the light */
    function lay(op, stops) { q = g.createRadialGradient(left ? w * 0.12 : w * 0.88, h * 0.26, 0, left ? w * 0.12 : w * 0.88, h * 0.26, r * 0.95); stops.forEach(function (p) { q.addColorStop(p[0], p[1]); }); g.globalCompositeOperation = op; g.fillStyle = q; g.fillRect(0, 0, w, h); }
    lay('multiply', [[0, 'rgb(255,236,190)'], [0.4, 'rgb(236,226,204)'], [0.72, 'rgb(142,166,214)'], [1, 'rgb(112,138,206)']]); lay('color-dodge', [[0, 'rgb(86,50,8)'], [0.45, 'rgb(40,20,0)'], [0.65, 'rgb(0,0,0)']]);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0); return cv;
  }
  function flat(g, t) { put(g, nameOf(t), t.x, t.y, t.s); }
  function gust(time, x, y) { return (Math.sin(time * 0.9 + x * 0.006) * 0.6 + Math.sin(time * 2.3 + x * 0.013 + y * 0.01) * 0.4 + 0.35) * (0.7 + 0.5 * Math.sin(time * 0.21 + x * 0.0016)); }
  function disc() { if (halo) return halo; halo = document.createElement('canvas'); halo.width = halo.height = 64; var g = halo.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(24,40,30,0.42)'); q.addColorStop(0.55, 'rgba(24,40,30,0.2)'); q.addColorStop(1, 'rgba(24,40,30,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return halo; }
  function under(c, x, y, w) { c.drawImage(disc(), x - w / 2, y - w * 0.21, w, w * 0.42); }
  function tuft(c, x, y, w, seed) {           /* the blades over a base: baked once a width, a few kinds each */
    var q = Math.round(w / 6) * 6, k = q + ':' + (seed % 3), f = tufts[k], i, j;
    if (!f) { f = tufts[k] = document.createElement('canvas'); f.width = (q + 10) * 4; f.height = 32; var g = f.getContext('2d'); g.scale(4, 4); g.translate(q / 2 + 5, 6.2); g.lineCap = 'round'; g.lineWidth = 0.7; for (i = 0; i < 4 + q * 0.34; i++) { var bx = (World.hash(i, q, seed % 3) - 0.5) * q, by = (World.hash(i, q, 9 + seed % 3) - 0.4) * 1.6; for (j = 0; j < 3; j++) { g.strokeStyle = blade[(i + j) % 3]; g.beginPath(); g.moveTo(bx + (j - 1) * 0.7, by); g.quadraticCurveTo(bx + (j - 1) * 0.9, by - 2, bx + (j - 1) * 1.7, by - 2.4 - 2.2 * World.hash(i, j, q)); g.stroke(); } } }
    c.drawImage(f, x - q / 2 - 5, y - 6.2, q + 10, 8);
  }
  function step(t, dt) { if (t.hit > 0) t.hit -= dt; if (t.fall != null) t.fall += dt; if (t.see != null || t.hide) { var to = t.hide ? 0.42 : 1; t.see = (t.see == null ? 1 : t.see) + (to - (t.see == null ? 1 : t.see)) * Math.min(1, dt * 9); } }
  function draw(c, t, time, low, onGrass) {
    var K = World.KIND[t.kind], s = size(t), sway = (K.sway || 0) * 0.012 * gust(time, t.x, t.y), a = t.see == null ? 1 : t.see, turn = 0;
    if (t.push) sway += t.push * 0.3;
    if (t.hit > 0) sway += Math.sin(t.hit * 46) * 0.05 * t.hit / 0.25 * (K.tall ? 0.7 : 0.4);
    if (t.fall != null) { var u = Math.min(1, t.fall / 0.75); turn = (t.side || 1) * u * u * 1.42; a *= 1 - World.smooth(0.8, 1.25, t.fall); sway = 0; }
    if (!K.flat) under(c, t.x, t.y, Math.max(10, Math.min(s.w * 0.62, (K.tall ? 34 : 60) * t.s)));
    c.save(); c.globalAlpha = a; if (turn) { c.translate(t.x, t.y); c.rotate(turn); c.translate(-t.x, -t.y); } else if (sway) c.transform(1, 0, -sway, 1, sway * t.y, 0);
    put(c, nameOf(t), t.x, t.y, t.s, K.light ? 0 : low); c.restore();
    if (t.kind === 'fire') fire(c, t, time);
    if (onGrass && !K.soft && !K.flat && !K.bare && !K.light && t.fall == null && blade) tuft(c, t.x, t.y + 0.8, K.tall ? 12 + t.r * 1.2 : Math.min(54, s.w * 0.7), t.id || 0);
  }
  function fire(c, t, time) { var im = img.fire_flames && img.fire_flames.pic, m = THINGS.fire_flames, k = m[4], f = Math.floor(time * 12) % 10; if (!im) return; put(c, 'fire_embers', t.x, t.y, 1); c.drawImage(im, f * m[0], 0, m[0], m[1], t.x - m[2] * k, t.y - m[3] * k, m[0] * k, m[1] * k); }
  return { load: load, draw: draw, flat: flat, step: step, size: size, nameOf: nameOf, gust: gust, under: under };
})();
if (typeof module !== 'undefined') module.exports = Props;
