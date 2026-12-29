/* Strips: the depth behind him and before him. Each strip is painted once, in the idea's colours, and goes round for ever; each moves
   with its own share of the eye's way: 0.04, 0.15, 0.35, 0.7, then the ground at 1, then 1.3 in front (Robin of these, 2026-11-04: "looks
   great"). Between them lies the mist: the further, the paler, and thickest at each strip's foot. Strips.make(P, seed, unitPx) paints;
   Strips.back(c, S, cam, view, t) and Strips.front(...) draw. A new shape is a new function in FAR, MID or NEAR, or in a place's own file (src/worlds.js). In the page only,
   but Strips.offset, the piece that must be right, is tested in Node. */
var Strips = (function () {
  function need(name, file, key) { if (typeof module !== 'undefined' && typeof require === 'function') { const m = require(file); return key ? m[key] : m; } return window[name]; }
  const Look = need('Look', './look.js'), Stage = need('Stage', './stage.js'), BUILDS = need('BUILDS', './worlds.js', 'BUILDS');
  const mix = Look.mix, alpha = Look.alpha, TAU = Math.PI * 2;

  function offset(camX, share, w) { let o = -((camX * share) % w); if (o > 0) o -= w; return o === 0 ? 0 : o; }   /* where the first copy begins, left of the screen: in (-w, 0] */

  function sheet(w, h, px) { const cv = document.createElement('canvas'); cv.width = Math.round(w * px); cv.height = Math.round(h * px); const g = cv.getContext('2d'); g.scale(cv.width / w, cv.height / h); return { cv: cv, g: g, w: w, h: h }; }
  function round(s, x, wide, draw) { draw(x); if (x - wide < 0) draw(x + s.w); if (x + wide > s.w) draw(x - s.w); }     /* what hangs over an end comes in again at the other, so nobody finds the join */

  /* A line of hills that joins itself: a few waves whose lengths go into the strip a whole number of times. */
  function ridge(R, w, waves) { const a = waves.map(([n, high]) => [n, high, R() * TAU]); return (x) => a.reduce((s, [n, high, p]) => s + Math.sin(x / w * TAU * n + p) * high, 0); }
  function land(s, base, f, fill) { const g = s.g; g.fillStyle = fill; g.beginPath(); g.moveTo(-2, s.h); for (let x = -2; x <= s.w + 2; x += 2) g.lineTo(x, base - f(x)); g.lineTo(s.w + 2, s.h); g.closePath(); g.fill(); }
  function haze(s, P, from, to, a) { const v = s.g.createLinearGradient(0, from, 0, to); v.addColorStop(0, alpha(P.mist, 0)); v.addColorStop(1, alpha(P.mist, a)); s.g.save(); s.g.globalCompositeOperation = 'source-atop'; s.g.fillStyle = v; s.g.fillRect(-2, from, s.w + 4, s.h - from); s.g.restore(); }

  /* ---- things that grow: a tree is a mass of leaves with a lit side, not a ball on a stick */
  function leaves(g, x, y, r, col, P, R, k) {
    const lobes = Math.round(9 + r / 3), blob = (cx, cy, rr, c) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i <= lobes; i++) { const a = i / lobes * TAU, q = rr * (0.86 + 0.2 * Math.abs(Math.sin(a * lobes / 2 + cx))); const px = cx + Math.cos(a) * q * 1.12, py = cy + Math.sin(a) * q * 0.88; if (i) { const am = (i - 0.5) / lobes * TAU, qm = rr * 1.1; g.quadraticCurveTo(cx + Math.cos(am) * qm * 1.12, cy + Math.sin(am) * qm * 0.88, px, py); } else g.moveTo(px, py); } g.closePath(); g.fill(); };
    blob(x, y, r, P.shade(col, 0.34 * k)); blob(x + P.side * r * 0.14, y - r * 0.16, r * 0.82, P.shade(col, 0.12 * k)); blob(x + P.side * r * 0.26, y - r * 0.32, r * 0.58, col);
    for (let i = 0; i < r * 1.3; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r * 0.92, dx = Math.cos(a) * q * 1.1, dy = Math.sin(a) * q * 0.86, up = (P.side * dx - dy) / r; g.fillStyle = up > 0.45 ? P.lit(col, 0.3 * k + 0.08) : up > -0.1 ? P.lit(col, 0.1 * k) : P.shade(col, 0.2 * k); const n = 0.7 + R() * r * 0.09; g.beginPath(); g.ellipse(x + dx, y + dy, n * 1.5, n * 0.8, -0.5 + R(), 0, TAU); g.fill(); }
  }
  function trunk(g, x, y, h, w, col, P, lean) {
    const tx = x + (lean || 0); g.fillStyle = col; g.beginPath(); g.moveTo(x - w * 1.5, y); g.quadraticCurveTo(x - w * 0.55, y - h * 0.16, tx - w * 0.42, y - h); g.lineTo(tx + w * 0.42, y - h); g.quadraticCurveTo(x + w * 0.55, y - h * 0.16, x + w * 1.5, y); g.closePath(); g.fill();
    g.fillStyle = P.lit(col, 0.24); g.beginPath(); const s = P.side; g.moveTo(x + s * w * 1.4, y); g.quadraticCurveTo(x + s * w * 0.5, y - h * 0.16, tx + s * w * 0.4, y - h); g.lineTo(tx + s * w * 0.12, y - h); g.quadraticCurveTo(x + s * w * 0.12, y - h * 0.2, x + s * w * 0.6, y); g.closePath(); g.fill();
  }
  const TREES = {
    round: function (g, x, y, h, P, R, k, leaf, bark) {
      const w = h * 0.045, lean = (R() - 0.5) * h * 0.12, r = h * (0.25 + R() * 0.05); trunk(g, x, y, h * 0.62, w, bark, P, lean);
      g.strokeStyle = bark; g.lineCap = 'round'; for (const s of [-1, 1]) { g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(x + lean * 0.6, y - h * 0.4); g.quadraticCurveTo(x + lean + s * h * 0.1, y - h * 0.48, x + lean + s * h * 0.17, y - h * 0.62); g.stroke(); }
      const at = [[-0.26, -0.56, 0.66], [0.27, -0.55, 0.64], [-0.12, -0.74, 0.8], [0.16, -0.76, 0.78], [0.0, -0.6, 0.86]]; for (const [ax, ay, ar] of at) leaves(g, x + lean + ax * h * (0.9 + R() * 0.2), y + ay * h, r * ar, mix(leaf, P.shade(leaf, 0.3), R() * 0.4), P, R, k);
    },
    spruce: function (g, x, y, h, P, R, k, leaf, bark, snow) {
      trunk(g, x, y, h * 0.3, h * 0.028, bark, P, 0); const n = Math.round(5 + h / 26);
      for (let i = 0; i < n; i++) {
        const q = i / (n - 1), ty = y - h * (0.12 + q * 0.74), w = h * 0.23 * (1 - q * 0.83) * (0.9 + R() * 0.2), th = h * 0.2 * (1 - q * 0.35), teeth = 5;
        const tier = (col, dx, sc) => { g.fillStyle = col; g.beginPath(); g.moveTo(x + dx * 0.3, ty - th); g.quadraticCurveTo(x - w * 0.35 * sc + dx, ty - th * 0.35, x - w * sc + dx, ty); for (let t = 1; t <= teeth; t++) { const xx = x - w * sc + 2 * w * sc * t / teeth + dx; g.lineTo(xx - w * sc / teeth, ty + th * (0.1 + (t % 2) * 0.09)); g.lineTo(xx, ty + (t === teeth ? 0 : th * 0.01)); } g.quadraticCurveTo(x + w * 0.35 * sc + dx, ty - th * 0.35, x + dx * 0.3, ty - th); g.closePath(); g.fill(); };
        tier(P.shade(leaf, 0.3 * k), 0, 1); tier(leaf, P.side * w * 0.14, 0.76); tier(P.lit(leaf, 0.16 * k), P.side * w * 0.34, 0.42);
        if (snow) { g.fillStyle = snow; g.beginPath(); g.moveTo(x, ty - th); g.quadraticCurveTo(x - w * 0.3, ty - th * 0.4, x - w * 0.86, ty - th * 0.03); g.quadraticCurveTo(x - w * 0.42, ty - th * 0.22, x - w * 0.1, ty - th * 0.16); g.quadraticCurveTo(x + w * 0.4, ty - th * 0.26, x + w * 0.9, ty - th * 0.02); g.quadraticCurveTo(x + w * 0.32, ty - th * 0.42, x, ty - th); g.fill(); }
      }
    },
    thorn: function (g, x, y, h, P, R, k, leaf, bark) {      /* a flat-topped thorn tree of dry land */
      const lean = (R() - 0.5) * h * 0.3; trunk(g, x, y, h * 0.6, h * 0.035, bark, P, lean); g.strokeStyle = bark; g.lineCap = 'round';
      for (const s of [-1, -0.4, 0.5, 1]) { g.lineWidth = h * 0.025; g.beginPath(); g.moveTo(x + lean * 0.8, y - h * 0.5); g.quadraticCurveTo(x + lean + s * h * 0.14, y - h * 0.62, x + lean + s * h * 0.3, y - h * 0.72); g.stroke(); }
      for (const [ax, ay, ar] of [[-0.3, -0.73, 0.13], [0.3, -0.72, 0.13], [-0.1, -0.79, 0.15], [0.13, -0.8, 0.14]]) { g.save(); g.translate(x + lean + ax * h, y + ay * h); g.scale(1.5, 0.62); leaves(g, 0, 0, ar * h, leaf, P, R, k); g.restore(); }
    }
  };
  function rock(g, x, y, w, h, col, P, R) {
    const n = 7, pts = []; for (let i = 0; i <= n; i++) { const a = Math.PI - i / n * Math.PI, q = 0.86 + R() * 0.2; pts.push([x + Math.cos(a) * w * q, y - Math.sin(a) * h * q]); }
    const path = () => { g.beginPath(); g.moveTo(x - w, y); pts.forEach((p) => g.lineTo(p[0], p[1])); g.lineTo(x + w, y); g.closePath(); }; g.fillStyle = P.shade(col, 0.22); path(); g.fill();
    g.save(); path(); g.clip(); g.fillStyle = col; g.beginPath(); g.moveTo(x - P.side * w * 0.35, y - h * 1.3); g.lineTo(x + P.side * w * 0.1, y - h * 0.55); g.lineTo(x - P.side * w * 0.12, y); g.lineTo(x + P.side * w * 1.4, y); g.lineTo(x + P.side * w * 1.4, y - h * 1.4); g.closePath(); g.fill();
    g.fillStyle = P.lit(col, 0.26); g.beginPath(); g.moveTo(x - P.side * w * 0.3, y - h * 1.3); g.lineTo(x + P.side * w * 0.12, y - h * 0.72); g.lineTo(x + P.side * w * 1.3, y - h * 0.62); g.lineTo(x + P.side * w * 1.3, y - h * 1.4); g.closePath(); g.fill(); g.restore();
  }
  function bush(g, x, y, r, col, P, R, k) { for (const [dx, q] of [[-0.8, 0.62], [0.85, 0.58], [0.05, 0.85]]) leaves(g, x + dx * r, y - q * r * 0.6, r * q, col, P, R, k); }

  /* ---- the farthest strip: 0.15 */
  const FAR = {
    hills: function (s, P, R, base) { for (let i = 0; i < 3; i++) { const f = ridge(R, s.w, [[2 + i, 13 - i * 2], [3 + i * 2, 7], [7 + i * 3, 2.4]]), c = Look.far(P, mix(P.leaf, P.sky, 0.42 - i * 0.1), 0.62 - i * 0.14); land(s, base - 52 + i * 21, f, c); const lit = P.lit(c, 0.1); s.g.save(); s.g.globalCompositeOperation = 'source-atop'; s.g.fillStyle = alpha(lit, 0.5); for (let k = 0; k < 26; k++) { const x = R() * s.w, y = base - 52 + i * 21 - f(x) + 4 + R() * 24; round(s, x, 60, (q) => { s.g.beginPath(); s.g.ellipse(q, y, 18 + R() * 34, 1.2 + R() * 3, -0.05, 0, TAU); s.g.fill(); }); } s.g.restore(); if (i) for (let x = 0; x < s.w; x += 3 + R() * 9) { const y = base - 52 + i * 21 - f(x), r = 1 + R() * 2.2; s.g.fillStyle = P.shade(c, 0.12); s.g.beginPath(); s.g.ellipse(x, y, r * 1.2, r * 1.5, 0, 0, TAU); s.g.fill(); } haze(s, P, base - 62 + i * 21, base + 6 + i * 18, 0.62); } },
    peaks: function (s, P, R, base) {
      for (let i = 0; i < 2; i++) {
        const n = 5 + i * 2, w = s.w / n, c = Look.far(P, mix(P.stone, P.sky, 0.35 - i * 0.12), 0.5 - i * 0.16), snow = Look.far(P, '#ffffff', 0.32 - i * 0.1), foot = base - 16 + i * 16;
        for (let k = 0; k < n; k++) { const x = (k + 0.25 + R() * 0.5) * w, h = (92 - i * 40) * (0.62 + R() * 0.5), half = w * (0.72 + R() * 0.22), j = Array.from({ length: 12 }, () => R() - 0.5); round(s, x, half, (q) => peak(s.g, q, foot, h, half, c, snow, P, j)); }
        land(s, foot, () => 0, c); haze(s, P, foot - 58 + i * 20, foot + 2, 0.94);
      }
    },
    mesas: function (s, P, R, base) {
      for (let i = 0; i < 2; i++) {
        const c = Look.far(P, mix(P.stone, P.sky, 0.22 - i * 0.1), 0.52 - i * 0.18), foot = base - 14 + i * 12, n = 5 - i;
        for (let k = 0; k < n; k++) { const x = (k + 0.2 + R() * 0.6) * s.w / n, w = 34 + R() * 60, h = (62 - i * 18) * (0.6 + R() * 0.6), a = R(), b = R(); round(s, x, w * 1.6, (q) => mesa(s.g, q, foot, w, h, c, P, a, b)); }
        land(s, foot, ridge(R, s.w, [[2, 4], [5, 2]]), c); haze(s, P, foot - 46, foot + 14, 0.66);
      }
    },
    trunks: function (s, P, R, base) { land(s, base, ridge(R, s.w, [[2, 6], [5, 3]]), Look.far(P, P.leaf, 0.66)); for (let i = 0; i < 2; i++) { const c = Look.far(P, P.bark, 0.76 - i * 0.12); for (let k = 0; k < 30 - i * 8; k++) { const x = R() * s.w, w = 1.8 + R() * 3.4 + i * 1.4, lean = (R() - 0.5) * 16; round(s, x, 20, (q) => trunk(s.g, q, base + 6 + i * 6, 260, w, c, P, lean)); } haze(s, P, base - 150, base + 10, 0.5); } }
  };
  function peak(g, x, y, h, w, c, snow, P, j) {
    const s = P.side; g.fillStyle = P.shade(c, 0.14); g.beginPath(); g.moveTo(x - w, y); for (let i = 0; i < 5; i++) g.lineTo(x - w * (1 - (i + 1) / 6) + j[i] * w * 0.1, y - h * ((i + 1) / 6 + j[i + 5] * 0.07)); g.lineTo(x, y - h); for (let i = 4; i >= 0; i--) g.lineTo(x + w * (1 - (i + 1) / 6) + j[i + 2] * w * 0.1, y - h * ((i + 1) / 6 + j[i] * 0.07)); g.lineTo(x + w, y); g.closePath(); g.fill();
    g.save(); g.clip(); g.fillStyle = P.lit(c, 0.18); g.beginPath(); g.moveTo(x, y - h * 1.02); g.lineTo(x - s * w * 0.1, y - h * 0.7); g.lineTo(x + s * w * 0.06, y - h * 0.5); g.lineTo(x - s * w * 0.12, y - h * 0.24); g.lineTo(x + s * w * 0.1, y); g.lineTo(x + s * w * 1.2, y); g.closePath(); g.fill();
    const cap = (col, a, b) => { g.fillStyle = col; g.beginPath(); g.moveTo(x, y - h * 1.05); g.lineTo(x + a * w * 0.52, y - h * 0.52); for (let i = 0; i < 5; i++) g.lineTo(x + a * w * (0.42 - i * 0.1), y - h * (0.5 + (i % 2 ? 0.16 : 0.02) + j[i] * 0.06)); g.lineTo(x + b, y - h * 0.66); g.closePath(); g.fill(); };
    cap(P.shade(snow, 0.16), -s, 0); cap(snow, s, 0); g.restore();
  }
  function mesa(g, x, y, w, h, c, P, a, b) {
    const s = P.side, top = y - h, out = () => { g.beginPath(); g.moveTo(x - w * 1.35, y); g.lineTo(x - w * 0.98, y - h * 0.4); g.lineTo(x - w * 0.86, y - h * 0.46); g.lineTo(x - w * 0.8, top + 3); g.lineTo(x - w * 0.7, top); g.lineTo(x + w * (0.3 + a * 0.3), top + b * 3); g.lineTo(x + w * 0.74, top + 2); g.lineTo(x + w * 0.84, y - h * 0.46); g.lineTo(x + w, y - h * 0.4); g.lineTo(x + w * 1.4, y); g.closePath(); };
    g.fillStyle = P.shade(c, 0.12); out(); g.fill(); g.save(); out(); g.clip(); g.fillStyle = P.lit(c, 0.16); g.fillRect(s > 0 ? x + w * 0.1 : x - w * 1.5, top - 2, w * 1.4, h + 4);
    for (let i = 0; i < 6; i++) { g.fillStyle = alpha(P.shade(c, 0.3), 0.3); g.fillRect(x - w * 1.5, top + h * (0.12 + i * 0.09) + a * 2, w * 3, h * (0.012 + (i % 3) * 0.008)); } for (let i = 0; i < 7; i++) { g.fillStyle = alpha(P.shade(c, 0.3), 0.32); g.fillRect(x - w * 0.8 + w * 1.6 * ((i * 0.37 + a) % 1), top + h * 0.04, w * 0.035, h * (0.28 + ((i * 0.61 + b) % 1) * 0.16)); } g.restore();
  }

  /* ---- between: 0.35 */
  const MID = {
    groves: function (s, P, R, base) {
      const f = ridge(R, s.w, [[2, 9], [3, 5], [5, 3]]), c = Look.far(P, P.ground, 0.38), leaf = Look.far(P, P.leaf, 0.42), bark = Look.far(P, P.bark, 0.42), snow = P.tree === 'spruce' ? Look.far(P, '#ffffff', 0.25) : null; const spots = [];
      for (let k = 0; k < 9; k++) { const x0 = (k + R() * 0.7) * s.w / 9, n = 2 + Math.floor(R() * 5); for (let i = 0; i < n; i++) spots.push({ x: (x0 + (i - n / 2) * 11 + R() * 7 + s.w) % s.w, h: 24 + R() * 22, up: R() * 5 }); }
      const paint = (sp) => { const y = base - 8 - f(sp.x) - sp.up + 4, seed = R() * 1e6; round(s, sp.x, 30, (q) => TREES[P.tree](s.g, q, y, sp.h, P, Stage.rng(seed), 0.7, leaf, bark, snow)); };
      spots.slice(0, spots.length >> 1).forEach(paint); land(s, base - 8, f, c); s.g.save(); s.g.globalCompositeOperation = 'source-atop'; for (let k = 0; k < 40; k++) { const x = R() * s.w, y = base - 6 - f(x) + R() * 24, w = 14 + R() * 30; s.g.fillStyle = alpha(R() < 0.5 ? P.lit(c, 0.2) : P.shade(c, 0.12), 0.35); round(s, x, 50, (q) => { s.g.beginPath(); s.g.ellipse(q, y, w, 1.4, -0.04, 0, TAU); s.g.fill(); }); } s.g.restore();
      spots.slice(spots.length >> 1).forEach((sp) => { sp.up = -6; paint(sp); }); haze(s, P, base - 34, base + 26, 0.6);
    },
    dunes: function (s, P, R, base) {
      for (let i = 0; i < 2; i++) {
        const c = Look.far(P, P.ground, 0.42 - i * 0.16), n = 5 + i, y0 = base - 4 + i * 11;
        for (let k = 0; k < n; k++) { const x = (k + R() * 0.6) * s.w / n, w = s.w / n * (0.8 + R() * 0.4), h = 24 + R() * 16; round(s, x, w, (q) => { const g = s.g, d = P.side; g.fillStyle = P.lit(c, 0.12); g.beginPath(); g.moveTo(q - w, y0 + 4); g.quadraticCurveTo(q - w * 0.4, y0 - h * 0.3, q, y0 - h); g.quadraticCurveTo(q + w * 0.36, y0 - h * 0.42, q + w, y0 + 4); g.closePath(); g.fill(); g.fillStyle = P.shade(c, 0.17); g.beginPath(); g.moveTo(q, y0 - h); g.quadraticCurveTo(q - d * w * 0.4, y0 - h * 0.35, q - d * w, y0 + 4); g.quadraticCurveTo(q - d * w * 0.3, y0 + 4, q + d * w * 0.1, y0 + 4); g.quadraticCurveTo(q - d * w * 0.16, y0 - h * 0.5, q, y0 - h); g.fill(); }); }
        land(s, y0 + 3, () => 0, c); if (!i) for (let k = 0; k < 5; k++) { const x = R() * s.w, h = 18 + R() * 12, sd = R() * 1e6; round(s, x, 20, (q) => TREES.thorn(s.g, q, y0 + 3, h, P, Stage.rng(sd), 0.6, Look.far(P, P.leaf, 0.4), Look.far(P, P.bark, 0.4))); } haze(s, P, y0 - 22, y0 + 30, 0.55);
      }
    },
    trunks: function (s, P, R, base) {
      const leaf = Look.far(P, P.leaf, 0.42), bark = Look.far(P, P.bark, 0.5); land(s, base - 2, ridge(R, s.w, [[3, 5], [7, 2]]), leaf);
      for (let k = 0; k < 15; k++) { const x = (k + R() * 0.8) * s.w / 15, w = 4 + R() * 5, lean = (R() - 0.5) * 18; round(s, x, 26, (q) => { trunk(s.g, q, base + 6, 270, w, bark, P, lean); }); if (R() < 0.6) { const y = base - 60 - R() * 90, d = R() < 0.5 ? -1 : 1; round(s, x, 40, (q) => { s.g.strokeStyle = bark; s.g.lineWidth = w * 0.4; s.g.lineCap = 'round'; s.g.beginPath(); s.g.moveTo(q, y); s.g.quadraticCurveTo(q + d * 14, y - 4, q + d * 26, y - 17); s.g.stroke(); }); } }
      for (let k = 0; k < 24; k++) { const x = R() * s.w, r = 5 + R() * 8, sd = R() * 1e6; round(s, x, 30, (q) => bush(s.g, q, base + 4, r, leaf, P, Stage.rng(sd), 0.6)); } canopy(s, P, R, leaf, 16, 26); haze(s, P, base - 90, base + 20, 0.62);
    }
  };
  function canopy(s, P, R, leaf, n, deep) { for (let k = 0; k < n; k++) { const x = (k + R() * 0.8) * s.w / n, r = 15 + R() * 16, y = -6 + R() * deep, sd = R() * 1e6; round(s, x, 50, (q) => leaves(s.g, q, y, r, leaf, P, Stage.rng(sd), 0.8)); } }

  /* ---- close behind him: 0.7 */
  const NEAR = {                              /* (what lies under its line is seen only through a gap in the ground: Strips.deep makes a depth of it) */
    trees: function (s, P, R, base) {
      const leaf = Look.far(P, P.leaf, 0.2), bark = Look.far(P, P.bark, 0.22), snow = P.tree === 'spruce' ? Look.far(P, '#ffffff', 0.12) : null, c = Look.far(P, P.ground, 0.24); let x = 20;
      const put = (h, at) => { const sd = R() * 1e6, y = base + 2; round(s, at, h * 0.5, (q) => TREES[P.tree](s.g, q, y, h, P, Stage.rng(sd), 1, leaf, bark, snow)); };
      while (x < s.w - 20) { if (R() < 0.72) { put(72 + R() * 58, x); if (R() < 0.5) put(48 + R() * 26, x + 24 + R() * 14); } x += 62 + R() * 96; }
      land(s, base + 2, ridge(R, s.w, [[4, 2], [9, 1.2]]), c); for (let k = 0; k < 18; k++) { const xx = R() * s.w, r = 5 + R() * 7, sd = R() * 1e6; round(s, xx, 26, (q) => (R() < 0.8 || snow ? bush(s.g, q, base + 5, r, snow ? mix(leaf, snow, 0.55) : leaf, P, Stage.rng(sd), 0.9) : rock(s.g, q, base + 4, r, r * 0.8, Look.far(P, P.stone, 0.22), P, Stage.rng(sd)))); } haze(s, P, base - 26, base + 24, 0.42);
    },
    rocks: function (s, P, R, base) {
      const c = Look.far(P, P.stone, 0.2); for (let k = 0; k < 7; k++) { const x = (k + R() * 0.7) * s.w / 7, sd = R() * 1e6, w = 12 + R() * 20, h = 12 + R() * 34; if (R() < 0.7) round(s, x, 60, (q) => { const Q = Stage.rng(sd); rock(s.g, q, base + 4, w, h, c, P, Q); rock(s.g, q + w * 0.9, base + 4, w * 0.6, h * 0.5, c, P, Q); }); else round(s, x, 50, (q) => TREES.thorn(s.g, q, base + 3, 62 + h, P, Stage.rng(sd), 0.9, Look.far(P, P.leaf, 0.2), Look.far(P, P.bark, 0.2))); }
      land(s, base + 2, ridge(R, s.w, [[3, 4], [7, 1.5]]), Look.far(P, P.ground, 0.2)); for (let k = 0; k < 16; k++) { const x = R() * s.w, r = 3 + R() * 5, sd = R() * 1e6; round(s, x, 20, (q) => bush(s.g, q, base + 5, r, Look.far(P, P.leaf, 0.24), P, Stage.rng(sd), 0.8)); } haze(s, P, base - 20, base + 26, 0.34);
    },
    trunks: function (s, P, R, base) {
      const leaf = Look.far(P, P.leaf, 0.2), bark = Look.far(P, P.bark, 0.24);
      for (let k = 0; k < 8; k++) { const x = (k + 0.1 + R() * 0.7) * s.w / 8, w = 8 + R() * 9, lean = (R() - 0.5) * 22, sd = R() * 1e6; round(s, x, 60, (q) => { const Q = Stage.rng(sd); trunk(s.g, q, base + 8, 280, w, bark, P, lean); s.g.strokeStyle = alpha(P.shade(bark, 0.4), 0.5); s.g.lineWidth = 0.7; for (let i = 0; i < 12; i++) { const yy = base - Q() * 200, xx = q + (Q() - 0.5) * w * 0.8 + lean * (base - yy) / 280; s.g.beginPath(); s.g.moveTo(xx, yy); s.g.quadraticCurveTo(xx + 1.5, yy - 8, xx + (Q() - 0.5) * 2, yy - 10 - Q() * 18); s.g.stroke(); } s.g.fillStyle = alpha(leaf, 0.85); for (let i = 0; i < 16; i++) { s.g.beginPath(); s.g.ellipse(q - P.side * w * (0.5 + Q() * 0.7) * (1 - i / 30), base + 4 - i * 3.4, 2.6 - i * 0.07, 2.2, 0, 0, TAU); s.g.fill(); } }); }
      land(s, base + 3, ridge(R, s.w, [[4, 2.5], [9, 1.4]]), Look.far(P, P.ground, 0.24)); for (let k = 0; k < 26; k++) { const x = R() * s.w, r = 4 + R() * 7, sd = R() * 1e6; round(s, x, 26, (q) => bush(s.g, q, base + 6, r, leaf, P, Stage.rng(sd), 0.9)); } canopy(s, P, R, leaf, 13, 12); haze(s, P, base - 50, base + 24, 0.4);
    }
  };

  function clouds(s, P, R) {                  /* each one whole on a sheet of its own first, so that its puffs melt into one body and no edge shows through another */
    const top = mix(P.light, '#ffffff', P.night ? 0.1 : 0.62), low = mix(P.sky, P.mist, 0.55), k2 = s.cv.width / s.w;
    for (let k = 0; k < 8; k++) {
      const x = (k + 0.2 + R() * 0.6) * s.w / 8, y = 26 + R() * 62, w = 20 + R() * R() * 40 + (y > 50 ? 0 : 8), n = 7, puffs = Array.from({ length: n }, (_, i) => { const q = i / (n - 1) * 2 - 1; return { dx: q * w * 0.95 + (R() - 0.5) * w * 0.16, r: w * (0.13 + 0.3 * (1 - q * q)) * (0.78 + R() * 0.4) }; });
      const one = document.createElement('canvas'), W = w * 3, H = w * 1.5; one.width = W * k2; one.height = H * k2; const o = one.getContext('2d'); o.scale(k2, k2); o.translate(W / 2, H * 0.72); const all = (g, f, lift, wide) => { g.fillStyle = f; g.beginPath(); for (const p of puffs) { g.moveTo(p.dx + p.r * wide, -p.r * 0.6 + lift); g.ellipse(p.dx, -p.r * 0.6 + lift, p.r * wide, p.r * 0.92 * wide, 0, 0, TAU); } g.fill(); };
      const v = o.createLinearGradient(0, -w * 0.62, 0, w * 0.06); v.addColorStop(0, mix(low, top, 0.55)); v.addColorStop(1, low); all(o, v, 0, 1); o.globalCompositeOperation = 'source-atop'; o.save(); o.translate(P.side * w * 0.05, 0); all(o, mix(low, top, 0.72), -w * 0.075, 0.95); all(o, top, -w * 0.16, 0.88); o.restore();
      const f = o.createLinearGradient(0, -w * 0.28, 0, w * 0.16); o.globalCompositeOperation = 'destination-out'; f.addColorStop(0, 'rgba(0,0,0,0)'); f.addColorStop(1, 'rgba(0,0,0,1)'); o.fillStyle = f; o.fillRect(-W, -w * 0.28, W * 2, w * 2);   /* its underside goes over into the air */
      round(s, x, w * 1.6, (q) => { s.g.globalAlpha = P.night ? 0.34 : 0.9; s.g.drawImage(one, q - W / 2, y - H * 0.72, W, H); s.g.globalAlpha = 1; });
    }
  }
  const FRONT = {                                                                                          /* before him: 1.3, soft and dark, low at the foot of the picture and out of his way */
    blades: function (g, x, y, h, col, R, bend) { g.fillStyle = col; for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 1.9 + (R() - 0.5) * 0.3, l = h * (0.55 + R() * 0.5), tx = x + Math.sin(a) * l * bend, ty = y - Math.cos(a) * l; g.beginPath(); g.moveTo(x + a * 3 - 1.3, y); g.quadraticCurveTo(x + a * 4, y - l * 0.6, tx, ty); g.quadraticCurveTo(x + a * 4 + 2, y - l * 0.5, x + a * 3 + 1.6, y); g.fill(); } },
    broad: function (g, x, y, h, col, R) { g.fillStyle = col; for (let i = 0; i < 6; i++) { const a = (i / 5 - 0.5) * 2.3, l = h * (0.6 + R() * 0.4); g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-l * 0.24, -l * 0.55, 0, -l); g.quadraticCurveTo(l * 0.24, -l * 0.55, 0, 0); g.fill(); g.restore(); } },
    twig: function (g, x, y, h, col, R) { g.strokeStyle = col; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const a = (R() - 0.5) * 1.3, l = h * (0.6 + R() * 0.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + a * l * 0.3, y - l * 0.5, x + a * l * 0.8, y - l); g.stroke(); for (let k = 1; k < 4; k++) { g.lineWidth = 0.9; const q = k / 4; g.beginPath(); g.moveTo(x + a * l * 0.8 * q * q, y - l * q); g.lineTo(x + a * l * 0.8 * q * q + (k % 2 ? 1 : -1) * l * 0.2, y - l * q - l * 0.16); g.stroke(); } } }
  };

  FRONT.grass = FRONT.dry = FRONT.blades; FRONT.leaves = FRONT.broad; FRONT.twigs = FRONT.twig;          /* the words of src/worlds.js */
  const word = (T, P, k) => { const B = BUILDS[P.build]; return (B && B.strips && B.strips[P[k]]) || T[P[k]] || null; }, paints = (T, P, k) => word(T, P, k) || Object.values(T)[0];   /* the painter of a row's word: the place's own, or one of these; for a word nobody knows the first (game.js says so in the log) */
  const knows = (P) => [[FAR, 'far'], [MID, 'mid'], [NEAR, 'near'], [FRONT, 'front']].filter(([T, k]) => !word(T, P, k)).map((q) => q[1]);

  function make(P, seed, px) {               /* px: points of the screen a unit takes now */
    const R = Stage.rng(seed * 101 + 5), W = 800, H = 300, B = 232, q = Math.min(px, 6), out = { P: P, base: B, h: H, list: [] };
    const one = (w, share, k, paint, more) => { const s = sheet(w, H, Math.max(0.8, q * k)); paint(s); delete s.g; out.list.push(Object.assign(s, { share: share }, more)); };
    if (P.far !== 'trunks') one(W, 0.04, 0.5, (s) => clouds(s, P, R), { drift: 2.2 });
    one(W, 0.15, 0.6, (s) => paints(FAR, P, 'far')(s, P, R, B - 18), {}); one(W + 160, 0.35, 0.8, (s) => paints(MID, P, 'mid')(s, P, R, B - 6), {}); one(W + 340, 0.7, 1, (s) => { paints(NEAR, P, 'near')(s, P, R, B); deep(s, P, B + 9); }, {});
    one(W + 90, 1.3, 0.5, (s) => { const col = alpha(mix(P.shade(P.front === 'dry' ? P.soil : P.leaf, 0.62), P.ink, 0.35), 0.92), paint1 = paints(FRONT, P, 'front'); for (let i = 0; i < 6; i++) { const x = (i + R() * 0.7) * s.w / 6, h = 22 + R() * 16, sd = R() * 1e6; if (R() < 0.75) round(s, x, 40, (z) => paint1(s.g, z, H - 4, h, col, Stage.rng(sd), P.front === 'dry' ? 1.4 : 1, P)); } }, { front: true });
    return out;
  }

  function deep(s, P, y) { const v = s.g.createLinearGradient(0, y, 0, y + 46), c = P.shade(mix(P.ground, P.soil, 0.5), 0.6); v.addColorStop(0, alpha(c, 0)); v.addColorStop(0.45, alpha(c, 0.75)); v.addColorStop(1, c); s.g.save(); s.g.globalCompositeOperation = 'source-atop'; s.g.fillStyle = v; s.g.fillRect(0, y, s.w, s.h - y); s.g.restore(); }

  function sky(c, S, view, t) {              /* the light itself: the sky, the sun or the moon, stars */
    const P = S.P, w = view.w, h = view.h, v = c.createLinearGradient(0, 0, 0, h * 0.86); v.addColorStop(0, P.sky); v.addColorStop(0.55, mix(P.sky, P.mist, 0.55)); v.addColorStop(1, P.mist); c.fillStyle = v; c.fillRect(0, 0, w, h);
    const x = w * P.sunX, y = h * P.sunY;
    if (P.night > 0.3) { const R = Stage.rng(11); for (let i = 0; i < 150; i++) { const sx = R() * w, sy = Math.pow(R(), 1.4) * h * 0.7, r = 0.25 + R() * R() * 0.7, tw = 0.55 + 0.45 * Math.sin(t * (0.6 + R() * 1.6) + i); c.fillStyle = alpha('#ffffff', (0.75 * tw * P.night * (1 - sy / h)).toFixed(3)); c.beginPath(); c.arc(sx, sy, r, 0, TAU); c.fill(); } }
    const g = c.createRadialGradient(x, y, 2, x, y, h * 0.95); g.addColorStop(0, alpha(P.light, 0.95)); g.addColorStop(0.07, alpha(P.light, P.night ? 0.34 : 0.62)); g.addColorStop(0.3, alpha(P.light, P.night ? 0.1 : 0.26)); g.addColorStop(1, alpha(P.light, 0)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const disc = P.night > 0.5 ? 13 : 11 + P.low * 5; c.fillStyle = mix(P.light, '#ffffff', 0.6); c.beginPath(); c.arc(x, y, disc, 0, TAU); c.fill();
    if (P.night > 0.5) { c.fillStyle = alpha(P.sky, 0.16); for (const [dx, dy, r] of [[-4, -3, 3], [3, 3, 2.4], [5, -5, 1.6], [-2, 6, 1.6]]) { c.beginPath(); c.arc(x + dx, y + dy, r, 0, TAU); c.fill(); } }
  }
  function strip(c, S, s, cam, view, t) {    /* cam.up: how many units the eye has gone up from the start's ground */
    const w = s.w, left = cam.x + (s.drift || 0) * t / s.share, y = view.floor - S.base + cam.up * s.share; let x = offset(left, s.share, w); for (; x < view.w; x += w) c.drawImage(s.cv, x, y, w + 0.3, s.h);
  }
  function back(c, S, cam, view, t) { sky(c, S, view, t); for (const s of S.list) if (!s.front) { strip(c, S, s, cam, view, t); if (s.share === 0.35) shafts(c, S.P, view, t, cam); } c.fillStyle = S.P.shade(mix(S.P.ground, S.P.soil, 0.5), 0.6); const y = view.floor - S.base + cam.up * 0.7 + S.h - 1; if (y < view.h) c.fillRect(0, y, view.w, view.h - y); }
  function front(c, S, cam, view, t) { for (const s of S.list) if (s.front) { const w = s.w; let x = offset(cam.x, s.share, w); const y = view.h - S.h + 4 + cam.up * 0.3; for (; x < view.w; x += w) c.drawImage(s.cv, x, y, w + 0.3, s.h); } }
  function shafts(c, P, view, t, cam) {      /* light that falls slantwise through the mist */
    const a = (P.far === 'trunks' ? 0.2 : 0.09) * (1 - P.night * 0.5); c.save(); c.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { const x = ((i * 137 - cam.x * 0.5) % (view.w + 200) + view.w + 200) % (view.w + 200) - 100, w = 16 + (i * 29) % 30, k = a * (0.6 + 0.4 * Math.sin(t * 0.3 + i * 2.1)), d = -P.side * 90; const g = c.createLinearGradient(0, 0, 0, view.h * 0.92); g.addColorStop(0, alpha(P.light, k.toFixed(3))); g.addColorStop(1, alpha(P.light, 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x, -4); c.lineTo(x + w, -4); c.lineTo(x + w * 1.7 + d, view.h); c.lineTo(x + d, view.h); c.closePath(); c.fill(); } c.restore();
  }
  return { make: make, knows: knows, kit: { round: round, land: land, haze: haze }, back: back, front: front, offset: offset, leaves: leaves, trunk: trunk, rock: rock, bush: bush };
})();
if (typeof module !== 'undefined') module.exports = Strips;
