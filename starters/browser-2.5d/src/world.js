/* World: an island from a seed: its heights, woods, paths and places, and everything that stands on it. The same seed gives the same
   island, so a save is only what has changed. World.make(rules) -> w: { w, h, kind, K (its row in KINDS), things, squares, places }.
     World.height(w, x, y)    below 0 water, above it land: 0 to BEACH is sand       World.free(w, x, y)  can one stand there (wading counts)
     World.collide(w, x, y, r)  out of every solid thing and out of the deep         World.near(w, x, y, d, ok)  the nearest thing
     World.path(w, x, y)      0 to 1, how much a path        World.woods(w, x, y)  0 to 1, how deep in the woods
   A new kind of land is a row in KINDS. The painting of it is src/ground.js. Loads in Node. */
var World = (function () {
  function need(name, file) { return typeof require === 'function' ? require(file) : window[name]; }
  var Squares = need('Squares', './squares.js');
  var BEACH = 0.1, DEEP = -0.07, STEP = 16, CELL = 8, SPREAD = 44;
  /* colours are lists of red, green, blue: from dark to light. trees: how many, and of what (share of each); plants the same; season: which look the pictures take */
  var MEADOW = { sea: 1, trees: 1, of: { pine: 5, birch: 4, oak: 2 }, plants: { tallGrass: 2, bush: 3, fern: 3, heather: 2, wildHerbs: 2, juniper: 1, mushrooms: 1 }, rocks: 1, flowers: 1, season: '', life: 'butterflies', step: 'grass',
    grass: [[78, 116, 52], [104, 145, 62], [136, 170, 76]], wood: [62, 92, 50], sand: [[222, 184, 122], [240, 208, 146]], earth: [[118, 88, 56], [150, 116, 76]], worn: [150, 154, 88],
    sea1: [112, 208, 196], sea2: [40, 128, 172], sea3: [28, 88, 146], blade: ['#4c7a34', '#6f9c46', '#a4c465'], petals: ['#fff8ea', '#ffe27a', '#f3b6cf', '#fffdf4'] };
  function row(more) { var o = {}, k; for (k in MEADOW) o[k] = MEADOW[k]; for (k in more) o[k] = more[k]; return o; }
  var KINDS = {
    meadow: MEADOW,
    autumn: row({ season: 'autumn', plants: { bush: 3, fern: 3, heather: 2, wildHerbs: 1, juniper: 1, mushrooms: 2 }, flowers: 0.15, life: 'leaves', grass: [[112, 104, 50], [140, 130, 62], [172, 156, 82]], wood: [104, 82, 44], worn: [164, 148, 92], blade: ['#7a7034', '#a08e48', '#c8b468'], petals: ['#c8682c', '#d99a3a', '#a8442a', '#e0b04c'] }),
    forest: row({ trees: 1.6, of: { pine: 7, birch: 4, oak: 2 }, plants: { fern: 5, bush: 3, mushrooms: 2, wildHerbs: 1, juniper: 1 }, flowers: 0.5 }),
    dark_forest: row({ trees: 1.9, of: { pine: 12, birch: 1 }, plants: { fern: 8, mushrooms: 3, juniper: 2, tallGrass: 1 }, flowers: 0.1, life: 'fireflies', mist: '#96b0aa', grass: [[52, 82, 48], [70, 104, 56], [92, 126, 66]], wood: [42, 60, 42], worn: [110, 112, 74], blade: ['#355a30', '#4c7540', '#74965a'] }),
    snow: row({ season: 'winter', sun: 0.45, trees: 0.9, of: { pine: 8, birch: 3 }, plants: { tallGrass: 2, juniper: 3, bush: 2, snowDrift: 6, deadGrass: 2 }, flowers: 0, life: 'snow', step: 'snow', grass: [[204, 216, 232], [224, 233, 243], [242, 246, 250]], wood: [190, 203, 224], sand: [[206, 212, 218], [226, 230, 236]],
      earth: [[176, 184, 198], [198, 205, 217]], worn: [212, 219, 230], sea1: [168, 202, 214], sea2: [74, 118, 148], sea3: [46, 80, 116], blade: ['#a08c5c', '#b8a878', '#d8ccaa'], petals: ['#ffffff'] }),
    desert: row({ sun: 0.6, sea: 0, trees: 0, plants: { juniper: 1 }, rocks: 2.4, flowers: 0, season: 'autumn', life: '', step: 'sand', grass: [[206, 160, 100], [224, 182, 120], [240, 206, 148]], wood: [196, 148, 92], earth: [[176, 130, 82], [200, 154, 102]], worn: [214, 172, 112], blade: ['#a08048', '#bc9a5a', '#d8bc80'] }),
    flat: row({ sea: 0, trees: 0, plants: {}, rocks: 0, bare: true })
  };
  /* what can be taken, and what it gives; r: how wide it is at the foot (nothing: one walks through it) */
  var KIND = {
    pine: { r: 7, hp: 3, name: 'the pine', verb: 'Chop', gives: 'wood', tall: 1, sway: 1 }, birch: { r: 5, hp: 2, name: 'the birch', verb: 'Chop', gives: 'wood', tall: 1, sway: 1.2 }, oak: { r: 9, hp: 4, name: 'the oak', verb: 'Chop', gives: 'wood', tall: 1, sway: 0.6 },
    rock: { r: 10, hp: 3, name: 'the rock', verb: 'Break', gives: 'stone' }, boulder: { r: 22, hp: 7, name: 'the boulder', verb: 'Break', gives: 'stone' }, bush: { r: 0, sway: 1.6 }, juniper: { r: 6, sway: 0.6 }, fern: { sway: 3, soft: 1 }, heather: { sway: 1, soft: 1 },
    tallGrass: { sway: 5, soft: 1 }, reeds: { sway: 4, soft: 1 }, wildHerbs: { sway: 2, soft: 1, hp: 1, name: 'the herbs', verb: 'Pick', gives: 'herbs' }, mushrooms: { hp: 1, name: 'the mushrooms', verb: 'Pick', gives: 'mushrooms' }, snowDrift: { flat: 1 }, deadGrass: { sway: 4, soft: 1 },
    tent: { r: 20, bare: 1 }, logSeat: { r: 6, bare: 1 }, woodpile: { r: 11, bare: 1 }, cart: { r: 14, bare: 1 }, fallenTree: { r: 0, flat: 1 }, fire: { r: 9, light: 175 }
  };
  var LOOKS = { pine: 3, birch: 3, oak: 1, rock: 4, boulder: [1, 3], bush: 2, juniper: 2, fern: 2, heather: 2, tallGrass: 3, reeds: 2, wildHerbs: 2, mushrooms: 1, snowDrift: 2, deadGrass: 2, fallenTree: 1 };

  function rng(seed) { var a = seed >>> 0; return function () { a += 0x6D2B79F5; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function hash(x, y, s) { var h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h = Math.imul(h ^ (h >>> 15), 2246822519); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function noise(x, y, s) { var i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); var a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  function make(rules) {
    var K = KINDS[rules.kind] || KINDS.meadow, s = rules.seed, w = { w: rules.w, h: rules.h, seed: s, kind: KINDS[rules.kind] ? rules.kind : 'meadow', K: K, things: [], squares: Squares.make(96), places: {} };
    var nx = Math.ceil(w.w / STEP) + 2, ny = Math.ceil(w.h / STEP) + 2, i, j; w.nx = nx; w.land = new Float32Array(nx * ny); w.wood = new Float32Array(nx * ny); w.ex = Math.ceil(w.w / CELL) + 1; w.earth = new Uint8Array(w.ex * (Math.ceil(w.h / CELL) + 1));
    var pond = w.places.pond = { x: w.w * (0.3 + 0.1 * hash(1, 1, s)), y: w.h * (0.62 + 0.08 * hash(2, 1, s)) };
    for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) {
      var x = i * STEP, y = j * STEP, e = 1, r, a = Math.abs(x / w.w * 2 - 1), b = Math.abs(y / w.h * 2 - 1);
      if (K.sea) { r = Math.hypot(a, b); e = (0.8 - r) * 1.7 + (noise(x / 430, y / 430, s) - 0.5) * 0.75 + (noise(x / 140, y / 140, s + 1) - 0.5) * 0.2; e -= 1.6 * smooth(0.84, 1.02, r); e -= 1.5 * Math.exp(-(Math.pow((x - pond.x) / 120, 2) + Math.pow((y - pond.y) / 78, 2))) * smooth(0, 0.4, e); }
      w.land[j * nx + i] = e; w.wood[j * nx + i] = K.trees ? smooth(0.48, 0.7, noise(x / 330, y / 270, s + 5) * 0.75 + noise(x / 110, y / 100, s + 6) * 0.25 + (K.trees > 1 ? 0.14 : 0)) : 0;
    }
    var glade = w.w * 0.5 + 40, gy = w.h * 0.5 + 10; for (j = 0; j < ny; j++) for (i = 0; i < nx; i++) w.wood[j * nx + i] *= smooth(170, 380, Math.hypot(i * STEP - glade, (j * STEP - gy) * 1.35));      /* he begins in the open, with the woods about him */
    w.places.start = dry(w, w.w * 0.5, w.h * 0.5); w.places.camp = dry(w, w.places.start.x + 95, w.places.start.y - 62);
    w.places.far = dry(w, w.w * (hash(3, 1, s) < 0.5 ? 0.16 : 0.84), w.h * (0.24 + 0.2 * hash(4, 1, s))); w.places.shore = dry(w, w.w * 0.55, w.h * 0.95);
    if (!K.bare) { lay(w, w.places.camp, w.places.far, 1); lay(w, w.places.start, w.places.shore, 2); lay(w, w.places.start, { x: pond.x + 130, y: pond.y }, 3); trod(w, w.places.camp.x, w.places.camp.y + 8, 30, 17); furnish(w); grow(w); }
    w.things.forEach(function (t, n) { t.id = n; Squares.add(w.squares, t); });
    return w;
  }
  function dry(w, x, y) {                   /* the nearest good ground on the way to the middle */
    for (var k = 0; k <= 1; k += 0.02) { var X = x + (w.w / 2 - x) * k, Y = y + (w.h / 2 - y) * k; if (height(w, X, Y) > BEACH + 0.05) return { x: X, y: Y }; } return { x: w.w / 2, y: w.h / 2 };
  }
  function trod(w, x, y, rx, ry) { for (var j = Math.floor((y - ry) / CELL); j <= (y + ry) / CELL; j++) for (var i = Math.floor((x - rx) / CELL); i <= (x + rx) / CELL; i++) if (Math.pow(((i + 0.5) * CELL - x) / rx, 2) + Math.pow(((j + 0.5) * CELL - y) / ry, 2) <= 1 && i >= 0 && j >= 0 && i < w.ex) w.earth[j * w.ex + i] = 1; }
  function lay(w, a, b, n) {                /* a path that winds: nobody walks a straight line */
    var L = Math.hypot(b.x - a.x, b.y - a.y) || 1, ux = (b.x - a.x) / L, uy = (b.y - a.y) / L; w.paths = w.paths || []; var pts = [];
    for (var d = 0; d <= L; d += 5) { var off = ((noise(d / 170, n * 9.1, w.seed + 8) - 0.5) * 150 + (noise(d / 60, n * 5.3, w.seed + 9) - 0.5) * 34) * Math.sin(Math.PI * d / L), x = a.x + ux * d - uy * off, y = a.y + uy * d + ux * off; if (height(w, x, y) < 0.02) break; trod(w, x, y, 9, 8); if (d % 25 === 0) pts.push([x, y]); }
    w.paths.push(pts);
  }
  function put(w, kind, x, y, v, more) {
    var K = KIND[kind], q = { kind: kind, x: x, y: y, r: K.r || 0, hp: K.hp || 0, v: v || 1, s: 1 }; if (more) for (var k in more) q[k] = more[k]; w.things.push(q); return q;
  }
  function furnish(w) { var c = w.places.camp; put(w, 'tent', c.x - 48, c.y - 22); put(w, 'fire', c.x, c.y); put(w, 'logSeat', c.x + 34, c.y + 4); put(w, 'logSeat', c.x + 2, c.y + 27); put(w, 'woodpile', c.x + 50, c.y - 26); put(w, 'cart', c.x - 84, c.y + 26); }
  function pick(shares, h) { var all = 0, k; for (k in shares) all += shares[k]; h *= all; for (k in shares) { h -= shares[k]; if (h < 0) return k; } return k; }
  function grow(w) {                        /* one try in every square of a loose net: groves with clear ground between, undergrowth where the trees are */
    var s = w.seed, K = w.K, i, j, c = w.places.camp, st = w.places.start;
    for (j = 0; j * SPREAD * 0.8 < w.h; j++) for (i = 0; i * SPREAD < w.w; i++) for (var n = 0; n < 2; n++) {
      var x = (i + 0.1 + 0.8 * hash(i, j, s + 20 + n)) * SPREAD, y = (j + 0.1 + 0.8 * hash(i, j, s + 30 + n)) * SPREAD * 0.8, e = height(w, x, y), h = hash(i, j, s + 40 + n), wd = woods(w, x, y), on = path(w, x, y), what = null;
      if (Math.hypot(x - c.x, (y - c.y) * 1.3) < 105 || Math.hypot(x - st.x, (y - st.y - 40) * 1.1) < 110) { if (n && h < 0.1 && e > BEACH && on < 0.1) what = 'tallGrass'; if (what && K.plants[what]) put(w, what, x, y, look(what, i, j, s)); continue; }
      if (e < BEACH + 0.03) { if (n && K.sea && e > -0.02 && e < 0.03 && h < 0.5 && Math.hypot(x - w.places.pond.x, y - w.places.pond.y) < 260) put(w, 'reeds', x, y, look('reeds', i, j, s)); else if (!n && e > 0.02 && h < 0.025) put(w, 'rock', x, y, look('rock', i, j, s)); continue; }
      if (on > 0.05) continue;
      if (!n) { if (h < K.trees * (0.035 + 0.62 * wd)) { what = pick(K.of, hash(i, j, s + 50)); if (wd < 0.25 && what === 'pine' && K.of.oak && hash(i, j, s + 51) < 0.5) what = 'oak'; } else if (h > 1 - 0.02 * K.rocks) what = hash(i, j, s + 52) < 0.25 ? 'boulder' : 'rock'; else if (h > 0.975 - 0.012 * wd && wd > 0.2) what = 'fallenTree'; }
      else if (h < 0.22 + 0.4 * wd) what = pick(K.plants, hash(i, j, s + 53));
      if (what && KIND[what]) put(w, what, x, y, look(what, i, j, s), { s: 0.88 + 0.24 * hash(i, j, s + 54) });
    }
  }
  function look(kind, i, j, s) { var n = LOOKS[kind], h = hash(i, j, s + 60); return Array.isArray(n) ? n[Math.floor(h * n.length)] : 1 + Math.floor(h * n); }

  function read(w, f, x, y) { var u = Math.max(0, Math.min(w.nx - 1.001, x / STEP)), v = Math.max(0, Math.min(f.length / w.nx - 1.001, y / STEP)), i = u | 0, j = v | 0, o = j * w.nx + i; u -= i; v -= j; return (f[o] * (1 - u) + f[o + 1] * u) * (1 - v) + (f[o + w.nx] * (1 - u) + f[o + w.nx + 1] * u) * v; }
  function height(w, x, y) { return read(w, w.land, x, y); }
  function woods(w, x, y) { return read(w, w.wood, x, y); }
  function path(w, x, y) { var u = x / CELL - 0.5, v = y / CELL - 0.5, i = Math.floor(u), j = Math.floor(v), E = w.earth, o = j * w.ex + i; u -= i; v -= j; return ((E[o] || 0) * (1 - u) + (E[o + 1] || 0) * u) * (1 - v) + ((E[o + w.ex] || 0) * (1 - u) + (E[o + w.ex + 1] || 0) * u) * v; }
  function free(w, x, y) { return x > 0 && y > 0 && x < w.w && y < w.h && height(w, x, y) > DEEP; }
  function underfoot(w, x, y) { var e = height(w, x, y); return e < 0 ? 'water' : e < BEACH ? 'sand' : w.K.step; }
  function collide(w, x, y, r, fromX, fromY) {   /* the new place: out of what is solid; along the shore, not into the deep */
    Squares.each(w.squares, x - 30 - r, y - 30 - r, x + 30 + r, y + 30 + r, function (t) { if (!t.r) return; var dx = x - t.x, dy = y - t.y, d = Math.hypot(dx, dy), m = t.r + r; if (d < m) { if (d < 0.001) { dx = 1; d = 1; } x = t.x + dx / d * m; y = t.y + dy / d * m; } });
    x = Math.max(r, Math.min(w.w - r, x)); y = Math.max(r, Math.min(w.h - r, y));
    if (fromX != null && !free(w, x, y)) { if (free(w, x, fromY)) y = fromY; else if (free(w, fromX, y)) x = fromX; else { x = fromX; y = fromY; } }
    return { x: x, y: y };
  }
  function near(w, x, y, d, ok) { var best = null, bd = d; Squares.each(w.squares, x - d - 30, y - d - 30, x + d + 30, y + d + 30, function (t) { if (ok && !ok(t)) return; var q = Math.hypot(t.x - x, t.y - y) - t.r; if (q < bd) { bd = q; best = t; } }); return best; }
  function add(w, kind, x, y) { var t = put(w, kind, x, y, 1); t.id = w.things.length - 1; return Squares.add(w.squares, t); }
  function remove(w, t) { t.gone = true; Squares.remove(w.squares, t); }
  function layoutKey(rules) { return 'island 2:' + rules.kind + ':' + rules.w + 'x' + rules.h + ':' + rules.seed; }   /* raise the number when make() lays things otherwise: an old save then belongs to another island */
  return { KINDS: KINDS, KIND: KIND, BEACH: BEACH, rng: rng, hash: hash, noise: noise, smooth: smooth, make: make, height: height, woods: woods, path: path, free: free, underfoot: underfoot, collide: collide, near: near, add: add, remove: remove, layoutKey: layoutKey };
})();
if (typeof module !== 'undefined') module.exports = World;
