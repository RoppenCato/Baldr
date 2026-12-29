/* Ground: the land painted, never square: kinds of ground meet along ragged curves, the sea goes from turquoise to deep, the grass is
   blotchy and has blades, flowers and pebbles in it. It is painted once, in pieces of 256 by 192 units, a few milliseconds a frame
   and before it comes into sight (a generator, so a piece can be left half done); a frame only lays the pieces out. Every mark is placed by
   the world's own position, so two pieces meet without a seam. From Skargard's bakeChunk and paintGroundInto.
     Ground.setup(w, look, points)    a new world: forget the old; points: picture points a unit      Ground.draw(c, cam, view, budget)
     Ground.water(c, cam, view, time) what moves on the sea, drawn each frame                         Ground.pieces(), Ground.spent */
var Ground = (function () {
  var CW = 256, CH = 192, w = null, K = null, px = 3, done = {}, queue = {}, used = 0, api = { spent: 0, painted: 0, most: 44 }, tile = null, eye = null;
  function setup(world, look, points) {
    w = world; done = {}; queue = {}; px = points || 3; K = {}; for (var k in w.K) K[k] = w.K[k];
    if (look && look.ground) { var g = rgb(look.ground); K.grass = K.grass.map(function (c) { return mix(c, g, 0.55); }); K.wood = mix(K.wood, g, 0.4); }
    if (!tile) { var R = World.rng(11), i; tile = new Float32Array(65536); for (i = 0; i < 65536; i++) tile[i] = R(); }
  }
  function rgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function soft(x, y) { var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = (j & 255) << 8, b = ((j + 1) & 255) << 8, p = i & 255, q = (i + 1) & 255; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (tile[a | p] * (1 - u) + tile[a | q] * u) * (1 - v) + (tile[b | p] * (1 - u) + tile[b | q] * u) * v; }
  function step(a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); }
  function canvas(a, b) { var cv = document.createElement('canvas'); cv.width = a; cv.height = b; return cv; }

  function* paint(cx, cy) {
    var X = cx * CW, Y = cy * CH, M = 1, pw = CW + M * 2, ph = CH + M * 2, low = canvas(pw, ph), lc = low.getContext('2d'), img = lc.createImageData(pw, ph), d = img.data, foam = null, fd = null, wet = false, x, y, i = 0, B = World.BEACH;
    var sand = K.sand, gr = K.grass, ea = K.earth, wo = K.worn, dk = K.wood, r, g, b, t;
    for (y = 0; y < ph; y++) {
      if (y % 6 === 5) yield;
      for (x = 0; x < pw; x++, i += 4) {
        var wx = X + x - M, wy = Y + y - M, n1 = soft(wx / 7, wy / 6), n2 = tile[((wy & 255) << 8) | (wx & 255)], n3 = soft(wx / 23 + 7, wy / 19 + 3), e = World.height(w, wx, wy) + (n3 - 0.5) * 0.03 + (n1 - 0.5) * 0.012, grain = (n2 - 0.5) * 9;
        if (e > 0) {
          t = soft(wx / 92, wy / 68) * 0.62 + n3 * 0.38; t = t < 0.5 ? step(0.18, 0.5, t) * 0.5 : 0.5 + step(0.5, 0.8, t) * 0.5;      /* the meadow: soft blotches, dark to light */
          var lo = t < 0.5 ? gr[0] : gr[1], hi = t < 0.5 ? gr[1] : gr[2], u = t < 0.5 ? t * 2 : t * 2 - 1; r = lo[0] + (hi[0] - lo[0]) * u; g = lo[1] + (hi[1] - lo[1]) * u; b = lo[2] + (hi[2] - lo[2]) * u;
          var wd = World.woods(w, wx, wy) * (0.35 + 0.45 * n1); r += (dk[0] - r) * wd; g += (dk[1] - g) * wd; b += (dk[2] - b) * wd;
          var fe = World.path(w, wx + (soft(wx / 31, wy / 31) - 0.5) * 26 + (n1 - 0.5) * 9, wy + (soft(wx / 31 + 40, wy / 31 + 9) - 0.5) * 22 + (n3 - 0.5) * 6) + (n1 - 0.5) * 0.5;   /* a path read through a slow wander of the ground itself: no straight edge, no square corner */
          if (fe > 0.22) {                    /* trampled grass first, then bare earth that thins out into it, paler where most feet go */
            t = step(0.22, 0.5, fe) * (n2 > 0.3 ? 0.62 : 0.3); r += (wo[0] - r) * t; g += (wo[1] - g) * t; b += (wo[2] - b) * t;
            if (fe > 0.46) { t = step(0.46, 0.72, fe) * (n2 > 0.72 ? 0.72 : 0.94); u = step(0.8, 1.15, fe) * 0.8 + n1 * 0.2; r += (ea[0][0] + (ea[1][0] - ea[0][0]) * u - r) * t; g += (ea[0][1] + (ea[1][1] - ea[0][1]) * u - g) * t; b += (ea[0][2] + (ea[1][2] - ea[0][2]) * u - b) * t; }
          }
          if (e < B + 0.03 && K.sea) {         /* the beach: a dark lip of turf, then warm sand, darker where the sea wets it */
            var q = e - B - (n1 - 0.5) * 0.012, m = 1 - step(-0.0035, 0.0035, q); t = 1 - step(0, 0.012, q); r *= 1 - 0.2 * t; g *= 1 - 0.17 * t; b *= 1 - 0.12 * t;
            if (m > 0) { t = step(0, 0.06, e) * 0.8 + n3 * 0.25; var sr = sand[0][0] + (sand[1][0] - sand[0][0]) * t, sg = sand[0][1] + (sand[1][1] - sand[0][1]) * t, sb = sand[0][2] + (sand[1][2] - sand[0][2]) * t; t = step(-0.016, 0, q) * 0.16; sr *= 1 - t; sg *= 1 - t; sb *= 1 - t; t = (1 - step(0.004, 0.024, e)) * 0.24; sr *= 1 - t; sg *= 1 - t * 0.9; sb *= 1 - t * 0.6; r += (sr - r) * m; g += (sg - g) * m; b += (sb - b) * m; }
          }
        } else {                              /* the sea by its depth, with slow darker drifts */
          t = step(0.0, 0.085, -e); u = step(0.09, 0.5, -e + (n3 - 0.5) * 0.06); var s1 = K.sea1, s2 = K.sea2, s3 = K.sea3; r = s1[0] + (s2[0] - s1[0]) * t; g = s1[1] + (s2[1] - s1[1]) * t; b = s1[2] + (s2[2] - s1[2]) * t; r += (s3[0] - r) * u; g += (s3[1] - g) * u; b += (s3[2] - b) * u;
          t = (soft(wx / 58, wy / 24) - 0.5) * 11; r += t * 0.5; g += t * 0.8; b += t; grain *= 0.4; wet = true;
        }
        d[i] = r + grain; d[i + 1] = g + grain; d[i + 2] = b + grain; d[i + 3] = 255;
        if (e < 0.02 && e > -0.09 && K.sea) {  /* two lines of foam, kept apart: the frame lets one swell while the other goes */
          if (!foam) { foam = lc.createImageData(pw, ph); fd = foam.data; }
          var f1 = 1 - Math.abs(e + 0.004) / 0.007, f2 = 1 - Math.abs(e + 0.036 + (n3 - 0.5) * 0.012) / 0.006; if (f1 > 0) { fd[i] = 255; fd[i + 3] = Math.min(1, f1 * 1.6) * 235; } else if (f2 > 0) { fd[i + 1] = 255; fd[i + 3] = Math.min(1, f2 * 1.5) * (n1 > 0.35 ? 180 : 60); }
        }
      }
    }
    lc.putImageData(img, 0, 0); yield;
    var cv = canvas(CW * px, CH * px), c = cv.getContext('2d'); c.imageSmoothingQuality = 'high'; c.setTransform(px, 0, 0, px, -X * px, -Y * px); c.drawImage(low, X - M, Y - M); yield;
    for (var row of pen(c, X, Y)) { settle(cv); yield row; } settle(cv);
    var o = { cv: cv, x: X, y: Y, wet: wet, foam: null };
    if (foam) { o.foam = [split(foam, pw, ph, 0), split(foam, pw, ph, 1)]; }
    return o;
  }
  /* a canvas only notes down what is drawn on it and does it when someone looks: a piece noted whole was done in one go, in the frame that first showed it (85 ms once). Looked at after every few rows it is done as it goes */
  function settle(cv) { eye = eye || canvas(1, 1).getContext('2d'); eye.drawImage(cv, 0, 0, 1, 1); }
  function split(id, a, b, ch) { var cv = canvas(a, b), c = cv.getContext('2d'), o = c.createImageData(a, b), i; for (i = 0; i < id.data.length; i += 4) if (id.data[i + ch]) { o.data[i] = o.data[i + 1] = o.data[i + 2] = 255; o.data[i + 3] = id.data[i + 3]; } c.putImageData(o, 0, 0); return cv; }

  function* pen(c, X, Y) {                    /* what is drawn with a pen over the paint: blades, flowers, clover, pebbles, leaves; a little past the edge, so what is cut there is whole from both sides */
    var S = 10, i, j, s = w.seed; c.lineCap = 'round';
    for (j = Math.floor(Y / S) - 1; j * S < Y + CH + S; j++) { if (j % 2) yield; for (i = Math.floor(X / S) - 1; i * S < X + CW + S; i++) {
      var h = World.hash(i, j, s + 80), x = (i + World.hash(i, j, s + 81)) * S, y = (j + World.hash(i, j, s + 82)) * S, e = World.height(w, x, y), p = World.path(w, x, y), h2 = World.hash(i, j, s + 83);
      if (e < 0) continue;
      if (e < World.BEACH && K.sea) { if (h < 0.07) pebble(c, x, y, 1 + h2 * 1.6, h2 > 0.6 ? '#b9a78e' : '#9c8f80'); else if (h > 0.985) { c.fillStyle = '#fff3e4'; c.beginPath(); c.ellipse(x, y, 1.5, 1, h2 * 3, 0, 7); c.fill(); } else if (h > 0.55) { c.fillStyle = h > 0.8 ? 'rgba(255,246,214,0.6)' : 'rgba(150,104,52,0.32)'; c.fillRect(x, y, 0.8, 0.6); } continue; }
      if (p > 0.55) { if (h < 0.22) pebble(c, x, y, 0.7 + h2 * 1.3, h2 > 0.5 ? 'rgba(205,190,164,0.75)' : 'rgba(92,72,52,0.6)'); continue; }
      if (e < World.BEACH + 0.012 && K.sea) continue;
      var patch = World.noise(x / 74, y / 60, s + 84), bloom = World.noise(x / 52, y / 44, s + 85);
      if (h < 0.17 + patch * 0.3) blades(c, x, y, 2.6 + h2 * 3.4, i, j, s);
      else if (h > 0.93 && patch > 0.4 && K.flowers > 0.5) { c.fillStyle = 'rgba(190,214,130,0.4)'; for (var k = 0; k < 4; k++) { c.beginPath(); c.ellipse(x + World.hash(k, i, j) * 7 - 3, y + World.hash(k, j, i) * 4 - 2, 1.5, 1.05, 0, 0, 7); c.fill(); } }
      if (bloom > 0.56 && h2 < K.flowers * 0.5) { var col = K.petals[Math.floor(World.noise(x / 130, y / 110, s + 86) * 3.99)]; for (var n = 0; n < 3; n++) { var fx = x + (World.hash(n, i, s + j) - 0.5) * 12, fy = y + (World.hash(n, j, s + i) - 0.5) * 9; c.fillStyle = 'rgba(40,66,30,0.35)'; c.fillRect(fx - 0.2, fy, 0.5, 2.2); c.fillStyle = col; c.beginPath(); c.arc(fx, fy, 0.75 + h2 * 0.5, 0, 7); c.fill(); } }
      if (K.life === 'leaves' && World.woods(w, x, y) > 0.15 && h2 > 0.45) { c.fillStyle = K.petals[Math.floor(h * 3.99)]; c.beginPath(); c.ellipse(x + 3, y + 2, 1.6, 0.9, h * 6, 0, 7); c.fill(); }
    } }
  }
  function blades(c, x, y, tall, i, j, s) { c.lineWidth = 0.75; for (var k = 0; k < 4; k++) { var h = World.hash(i * 4 + k, j, s + 87), ox = (k - 1.5) * 1.25; c.strokeStyle = K.blade[Math.floor(h * 2.99)]; c.beginPath(); c.moveTo(x + ox, y); c.quadraticCurveTo(x + ox * 1.3, y - tall * 0.6, x + ox * 1.8 + (h - 0.5) * 2.6, y - tall * (0.7 + h * 0.4)); c.stroke(); } }
  function pebble(c, x, y, r, col) { c.fillStyle = 'rgba(30,36,60,0.25)'; c.beginPath(); c.ellipse(x + r * 0.5, y + r * 0.4, r * 1.1, r * 0.7, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y, r, r * 0.72, 0, 0, 7); c.fill(); }

  function whole(k, cx, cy) { var g = queue[k] || paint(cx, cy), q; delete queue[k]; do q = g.next(); while (!q.done); return keep(k, q.value); }
  function keep(k, o) { api.painted++; done[k] = o; o.used = ++used; var all = Object.keys(done); if (all.length > api.most) { all.sort(function (a, b) { return done[a].used - done[b].used; }); delete done[all[0]]; } return o; }
  function box(cam, view, m, fn) { for (var y = Math.floor((cam.sy - view.h / 2 - m) / CH); y <= Math.floor((cam.sy + view.h / 2 + m) / CH); y++) for (var x = Math.floor((cam.sx - view.w / 2 - m) / CW); x <= Math.floor((cam.sx + view.w / 2 + m) / CW); x++) if (x >= 0 && y >= 0 && x * CW < w.w && y * CH < w.h) fn(x, y, x + ',' + y); }
  function draw(c, cam, view, budget) {
    var t0 = performance.now(), g;
    box(cam, view, 0, function (x, y, k) { var o = done[k] || whole(k, x, y); o.used = ++used; c.drawImage(o.cv, o.x, o.y, CW + 0.4, CH + 0.4); });      /* the 0.4: an eye between two points shows no hair of background where pieces meet */
    box(cam, view, 90, function (x, y, k) { if (!done[k] && !queue[k]) queue[k] = paint(x, y); });
    for (g in queue) { var q = null; while (performance.now() - t0 < budget && !(q = queue[g].next()).done); if (q && q.done) { delete queue[g]; keep(g, q.value); } if (performance.now() - t0 >= budget) break; }
    api.spent = performance.now() - t0;
  }
  function water(c, cam, view, time) {
    var swell = Math.sin(time * 0.9);         /* one swell for the whole sea: one for each piece showed where they meet */
    box(cam, view, 0, function (x, y, k) {
      var o = done[k], i, a; if (!o || !o.wet) return;
      if (o.foam) { a = swell; c.globalAlpha = 0.62 + 0.3 * a; c.drawImage(o.foam[0], 1, 1, CW, CH, o.x, o.y, CW, CH); c.globalAlpha = 0.3 - 0.24 * a; c.drawImage(o.foam[1], 1, 1, CW, CH, o.x, o.y + a * 1.2, CW, CH); }      /* without its margin: two pieces laid over each other made a white tick at every seam */
      c.lineWidth = 0.8; c.strokeStyle = '#d8f2f4'; for (i = 0; i < 26; i++) {
        var wx = o.x + World.hash(i, x, y) * CW, wy = o.y + World.hash(i, y, x + 7) * CH, life = (time * 0.22 + World.hash(i, x + y, 5)) % 1; wx += life * 9; if (World.height(w, wx, wy) > -0.1) continue;
        a = Math.sin(life * Math.PI); c.globalAlpha = a * 0.42; var l = 2.5 + 3.5 * World.hash(i, 3, x); c.beginPath(); c.moveTo(wx - l, wy); c.quadraticCurveTo(wx - l / 2, wy - 1.7, wx, wy); c.quadraticCurveTo(wx + l / 2, wy + 1.5, wx + l, wy - 0.2); c.stroke();
      }
    });
    c.globalAlpha = 1;
  }
  api.setup = setup; api.draw = draw; api.water = water; api.pieces = function () { return Object.keys(done).length; };
  return api;
})();
