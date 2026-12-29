/* Map: the island in watercolour on vellum, and the little round one in the corner. It is painted once a world from the same heights, woods
   and paths the ground is painted from; what he has not seen is bare vellum. From Skargard's src/worldmap.js, cut small.
     WorldMap.setup(w); WorldMap.see(x, y) as he goes; WorldMap.toggle(); WorldMap.draw(c, v, m) the whole sheet, WorldMap.round(c, x, y, r, m) the little one
     m: { hero, face, marks: [{ x, y, kind }], name }          WorldMap.keep() / .take(s) for the save */
var WorldMap = (function () {
  var CELL = 80, w = null, pic = null, fog = null, seen = null, nx = 0, ny = 0, open = false, K = 0, dirty = false, vellum = null, wood = null, W = 900;
  function setup(world) { w = world; nx = Math.ceil(w.w / CELL); ny = Math.ceil(w.h / CELL); seen = new Uint8Array(nx * ny); pic = null; dirty = true; open = false; K = W / w.w; if (!vellum) { vellum = new Image(); vellum.src = 'assets/ui/vellum.webp'; wood = new Image(); wood.src = 'assets/ui/wood.webp'; } }
  function see(x, y) { var r = 4, i = Math.floor(x / CELL), j = Math.floor(y / CELL), a, b; for (b = -r; b <= r; b++) for (a = -r - 1; a <= r + 1; a++) { var p = i + a, q = j + b; if (p < 0 || q < 0 || p >= nx || q >= ny || a * a * 0.7 + b * b > r * r || seen[q * nx + p]) continue; seen[q * nx + p] = 1; dirty = true; } }
  function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
  function paint() {                          /* one time: washes of colour, an inked coast, ripples off it, small trees, dotted paths */
    var H = Math.round(w.h * K), cv = document.createElement('canvas'), c, id, d, x, y, i = 0, C = w.K; cv.width = W; cv.height = H; c = cv.getContext('2d'); id = c.createImageData(W, H); d = id.data;
    var g0 = mix(C.grass[0], [214, 196, 140], 0.25), g1 = mix(C.grass[2], [226, 206, 150], 0.3), wd = mix(C.wood, [90, 110, 70], 0.2), sa = mix(C.sand[1], [240, 220, 170], 0.4), s1 = [178, 216, 206], s2 = [104, 168, 186];
    for (y = 0; y < H; y++) for (x = 0; x < W; x++, i += 4) {
      var X = x / K, Y = y / K, e = World.height(w, X, Y), n = World.noise(x / 36, y / 31, 5), m = World.noise(x / 3, y / 3, 6), p;
      if (e < 0) { p = mix(s1, s2, World.smooth(0, 0.3, -e) * 0.8 + n * 0.2); var rip = Math.abs(((-e * 9) % 1) - 0.5); if (e > -0.3 && rip < 0.09) p = mix(p, [250, 250, 236], 0.4 * (1 + e / 0.3)); }
      else if (e < World.BEACH) p = sa; else { p = mix(g0, g1, n * 0.7 + World.smooth(0.1, 0.8, e) * 0.3); p = mix(p, wd, World.woods(w, X, Y) * 0.55); if (World.path(w, X, Y) > 0.5) p = mix(p, [196, 160, 108], 0.75); }
      if (C.sea && Math.abs(e) < 0.06) { var gx = World.height(w, X + 6, Y) - e, gy = World.height(w, X, Y + 6) - e, off = Math.abs(e) / Math.max(0.002, Math.hypot(gx, gy)) * 6 * K; if (off < 1.5) p = mix(p, [62, 46, 34], 0.8 * Math.min(1, 1.6 - off)); }      /* the coast's ink is as wide where the shore is flat as where it is steep */
      d[i] = p[0] + (m - 0.5) * 14; d[i + 1] = p[1] + (m - 0.5) * 14; d[i + 2] = p[2] + (m - 0.5) * 12; d[i + 3] = 236;
    }
    c.putImageData(id, 0, 0); c.lineWidth = 1.2;
    w.things.forEach(function (t) { if (t.gone || !World.KIND[t.kind].tall || World.hash(t.id, 3, 1) > 0.5) return; var X = t.x * K, Y = t.y * K, h = 6.6; c.fillStyle = C.season === 'winter' ? '#8fa3b0' : C.season === 'autumn' ? '#a5743a' : t.kind === 'pine' ? '#4d7048' : '#6d9450'; c.strokeStyle = 'rgba(48,40,28,0.7)'; c.beginPath(); if (t.kind === 'pine') { c.moveTo(X, Y - h * 1.5); c.lineTo(X + h * 0.55, Y); c.lineTo(X - h * 0.55, Y); c.closePath(); } else c.arc(X, Y - h * 0.6, h * 0.55, 0, 7); c.fill(); c.stroke(); });
    return cv;
  }
  function known() {                          /* the picture through what has been seen, its edges soft */
    if (!pic) pic = paint(); if (!dirty && fog) return fog; dirty = false; var a = document.createElement('canvas'), i; a.width = nx; a.height = ny; var g = a.getContext('2d'); for (i = 0; i < seen.length; i++) if (seen[i]) g.fillRect(i % nx, Math.floor(i / nx), 1, 1);
    fog = fog && fog.height === pic.height ? fog : document.createElement('canvas'); fog.width = W; fog.height = pic.height; g = fog.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(a, 0, 0, nx, ny, 0, 0, nx * CELL * K, ny * CELL * K); g.globalCompositeOperation = 'source-in'; g.drawImage(pic, 0, 0); return fog;
  }
  function arrow(c, x, y, face, s) { c.save(); c.translate(x, y); c.rotate(face + Math.PI / 2); c.beginPath(); c.moveTo(0, -s); c.lineTo(s * 0.7, s * 0.8); c.lineTo(0, s * 0.4); c.lineTo(-s * 0.7, s * 0.8); c.closePath(); c.fillStyle = '#f7e7bd'; c.strokeStyle = '#3a2413'; c.lineWidth = s * 0.28; c.stroke(); c.fill(); c.restore(); }
  function mark(c, x, y, kind, s) { c.save(); c.translate(x, y); c.lineWidth = s * 0.25; c.strokeStyle = '#3a2413'; if (kind === 'goal') { c.fillStyle = '#e2a72e'; c.beginPath(); c.arc(0, 0, s * 0.75, 0, 7); c.fill(); c.stroke(); } else { c.fillStyle = '#c8502a'; c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s, 0, s * 0.5, s * 0.6); c.lineTo(-s * 0.5, s * 0.6); c.quadraticCurveTo(-s, 0, 0, -s); c.fill(); c.stroke(); } c.restore(); }
  function draw(c, v, m) {
    if (!open) return; var h = v.h - 34, r = w.w / w.h, mw = Math.min(v.w - 40, h * r), x = (v.w - mw) / 2, y = (v.h - mw / r) / 2, k = mw / w.w, mh = mw / r; c.save(); c.fillStyle = 'rgba(16,12,8,0.45)'; c.fillRect(0, 0, v.w, v.h);
    Hud.board(c, x - 9, y - 9, mw + 18, mh + 18, wood); c.save(); c.beginPath(); c.rect(x, y, mw, mh); c.clip(); c.fillStyle = '#e7d39d'; c.fillRect(x, y, mw, mh); if (vellum.complete && vellum.naturalWidth) { for (var a = 0; a < mw; a += 100) for (var b = 0; b < mh; b += 100) c.drawImage(vellum, x + a, y + b, 100, 100); }
    c.globalCompositeOperation = 'multiply'; c.drawImage(known(), x, y, mw, mh); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 0.5; c.drawImage(known(), x, y, mw, mh); c.globalAlpha = 1; c.restore();
    (m.marks || []).forEach(function (q) { mark(c, x + q.x * k, y + q.y * k, q.kind, 4); }); arrow(c, x + m.hero.x * k, y + m.hero.y * k, m.face, 5.5);
    var s = m.name || '', tw; c.font = '700 13px Alegreya, Georgia, serif'; tw = c.measureText(s).width + 20; c.fillStyle = '#ecd9a6'; c.strokeStyle = '#4a2f18'; c.lineWidth = 0.9; c.beginPath(); c.roundRect(x + mw - tw - 8, y + mh - 27, tw, 19, 3); c.fill(); c.stroke(); Hud.text(c, s, x + mw - 8 - tw / 2, y + mh - 13.5, 13, { align: 'center', bold: true, ink: '#3a2413', edge: null }); c.restore();
  }
  function round(c, x, y, r, m) {             /* the little one: 900 units across, north up */
    var s = r * 2 / 900, kn = known(); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#d9c48e'; c.fill(); c.save(); c.clip(); c.drawImage(kn, x - m.hero.x * s, y - m.hero.y * s, w.w * s, w.h * s);
    c.restore(); (m.marks || []).forEach(function (q) { var dx = (q.x - m.hero.x) * s, dy = (q.y - m.hero.y) * s, d = Math.hypot(dx, dy), l = Math.min(1, (r - 3.5) / Math.max(0.01, d)); if (l < 1 && q.kind !== 'goal') return; mark(c, x + dx * l, y + dy * l, q.kind, 2.6); });
    arrow(c, x, y, m.face, 3.4); c.lineWidth = 3; c.strokeStyle = '#4a2f18'; c.beginPath(); c.arc(x, y, r + 0.8, 0, 7); c.stroke(); c.lineWidth = 0.7; c.strokeStyle = '#c9a553'; c.beginPath(); c.arc(x, y, r + 0.2, 0, 7); c.stroke(); c.restore();
  }
  function keep() { var s = '', i; for (i = 0; i < seen.length; i++) s += seen[i]; return s; }
  function take(s) { if (!s || s.length !== seen.length) return; for (var i = 0; i < s.length; i++) seen[i] = s[i] === '1' ? 1 : 0; dirty = true; }
  return { setup: setup, see: see, draw: draw, round: round, keep: keep, take: take, known: known, all: function () { seen.fill(1); dirty = true; }, toggle: function () { open = !open; }, close: function () { open = false; }, isOpen: function () { return open; } };
})();
