/* Ground: what he walks on, painted once in pieces of 256 units (one piece a picture at most, before he gets there) and the top edge that
   lives: blades that sway in the wind and bend from him, drawn anew each picture. Ledges, ladders, spikes, the things to take and the way
   out too. A place with a `build` paints its own (src/worlds.js): this file asks it. Ground.make(P, stage, unitPx), Ground.draw(c, G, cam, view),
   Ground.edge(c, G, ...), Ground.things(c, G, v, take), Ground.out(c, G, v); v is { p, cam, view, t, top, open }. In the page only. */
var Ground = (function () {
  const PIECE = 256, OVER = 24, TAU = Math.PI * 2, Q = Stage.SQUARE, mix = Look.mix, alpha = Look.alpha;

  function make(P, stage, px, seed) {
    const G = { P: P, st: stage, px: Math.min(px, 6), seed: seed || 1, pieces: [], n: Math.ceil(stage.w / PIECE), blades: [], bent: 0, set: [], build: BUILDS[P.build] || null }, R = Stage.rng(G.seed * 13 + 3);
    if (G.build && G.build.plan) G.plan = G.build.plan(stage, G.seed);
    if (GROW[P.grow]) for (const h of stage.holds) if (!h.ladder) blades(G, h, R);
    G.blades.sort((a, b) => a.x - b.x); if (!G.build) dress(G, R); return G;
  }

  /* ---- what grows on each top edge */
  const GROW = { grass: { every: 1.7, h: [2.2, 5.2], w: 1.0, tuft: 0.16 }, fern: { every: 2.1, h: [2, 5.6], w: 1.3, tuft: 0.2 }, dry: { every: 7, h: [1.6, 5], w: 0.7, tuft: 0.5 }, snow: { every: 9, h: [1.4, 3.6], w: 0.7, tuft: 0.4 } };
  function blades(G, h, R) {
    const P = G.P, K = GROW[P.grow], cols = P.grow === 'snow' ? [mix(P.bark, P.leaf, 0.4), mix(P.leaf, P.stone, 0.5)] : P.grow === 'dry' ? [P.lit(P.leaf, 0.2), mix(P.leaf, P.ground, 0.5), P.shade(P.leaf, 0.12)] : [P.lit(P.ground, 0.26), P.ground, P.shade(P.ground, 0.16), mix(P.ground, P.leaf, 0.6)];
    for (let x = h.x1 + 1; x < h.x2 - 1; x += K.every * (0.5 + R())) {
      const many = R() < K.tuft ? 3 + Math.floor(R() * 3) : 1; if (Stage.onSpikes(G.st, x, Stage.yAt(h, x), 4)) continue;
      for (let i = 0; i < many; i++) { const bx = Math.max(h.x1 + 0.6, Math.min(h.x2 - 0.6, x + (many > 1 ? (i - many / 2) * 0.9 : 0))); G.blades.push({ x: bx, y: Stage.yAt(h, bx) + 0.6, h: (K.h[0] + R() * (K.h[1] - K.h[0])) * (many > 1 ? 1.35 : 1) * (h.ledge ? 0.8 : 1), w: K.w * (0.7 + R() * 0.6), lean: (R() - 0.5) * 1.6, p: R() * TAU, c: cols[Math.floor(R() * cols.length)], front: R() < 0.36 }); const b = G.blades[G.blades.length - 1]; if (b.front) b.h *= 0.55; }
      if (P.flowers.length && R() < 0.035) { const f = G.blades[G.blades.length - 1]; f.h = 5.5 + R() * 3; f.front = false; f.flower = P.flowers[Math.floor(R() * P.flowers.length)]; f.w = 0.55; }
    }
  }
  function dress(G, R) {                     /* bushes, stones and ferns that stand on the ground behind him: a little paler than what he stands on */
    const P = G.P; for (const h of G.st.holds) { if (!h.floor) continue; for (let x = h.x1 + 14; x < h.x2 - 14; x += 34 + R() * 80) { const near = G.st.spikes.some((s) => Math.abs(s.x1 - x) < 30) || G.st.ladders.some((l) => Math.abs(l.x - x) < 20); if (!near) G.set.push({ x: x, y: h.y1, r: 5 + R() * 6, stone: R() < (P.near === 'rocks' ? 0.7 : 0.3), seed: R() * 1e6 }); } }
  }

  /* ---- one piece of the ground */
  function paint(G, i) {
    const cv = document.createElement('canvas'), k = G.px, w = PIECE + OVER * 2, st = G.st, P = G.P; cv.width = Math.ceil(w * k); cv.height = Math.ceil(st.h * k); const g = cv.getContext('2d'); g.setTransform(k, 0, 0, k, -(i * PIECE - OVER) * k, 0);
    const x0 = i * PIECE - OVER, x1 = x0 + w, c0 = Math.max(0, Math.floor(x0 / Q) - 1), c1 = Math.min(st.cols - 1, Math.ceil(x1 / Q) + 1), R = Stage.rng(G.seed * 7 + 90000), at = (r, c) => (r < 0 || c < 0 || c >= st.cols ? '.' : st.cells[Math.min(r, st.rows - 1)][c]);
    if (G.build) { G.build.paint(g, G, x0, x1); G.pieces[i] = cv; return cv; }
    for (const s of G.set) if (s.x > x0 - 30 && s.x < x1 + 30) { const S = Stage.rng(s.seed); if (s.stone) Strips.rock(g, s.x, s.y + 2, s.r, s.r * 0.9, Look.far(P, P.stone, 0.1), P, S); else Strips.bush(g, s.x, s.y + 2, s.r, P.grow === 'snow' ? mix(P.leaf, '#ffffff', 0.5) : Look.far(P, P.leaf, 0.12), P, S, 1); }
    for (const l of st.ladders) if (l.x > x0 - 20 && l.x < x1 + 20) ladder(g, P, l);

    /* the earth: one body, darker the deeper; its whole outline is filled at once so that no seam shows */
    const body = () => { g.beginPath(); for (let c = c0; c <= c1; c++) for (let r = 0; r < st.rows; r++) { const m = at(r, c); if (m === '#') g.rect(c * Q - 0.2, r * Q - 0.2, Q + 0.4, Q + 0.4); } for (const s of st.slopes) if (s.x2 > x0 && s.x1 < x1) { const low = Math.max(s.y1, s.y2) + 0.4; g.moveTo(s.x1 - 0.2, low); g.lineTo(s.x1 - 0.2, s.y1); g.lineTo(s.x2 + 0.2, s.y2); g.lineTo(s.x2 + 0.2, low); g.closePath(); } };
    const deep = P.shade(P.soil, 0.42); g.fillStyle = deep; body(); g.fill();
    const each = (f) => { for (let c = Math.max(0, c0 - 2); c <= Math.min(st.cols - 1, c1 + 2); c++) for (let r = 0; r < st.rows; r++) if (at(r, c) === '#') { const S = Stage.rng(G.seed + c * 131 + r * 7717); f(r, c, c * Q, r * Q, S); } };
    g.save(); body(); g.clip();
    const top = (x) => { let y = st.h; for (const h of st.holds) if (!h.ledge && !h.ladder && x >= h.x1 && x <= h.x2) y = Math.min(y, Stage.yAt(h, x)); return y; }, tops = []; for (let x = x0 - 40; x <= x1 + 40; x++) tops.push(top(x));
    for (let i2 = 40; i2 < tops.length - 40; i2++) {   /* strips of the picture, each lit from the ground's own surface down; that surface is evened out, so no seam shows where the land steps or slopes */
      const x = x0 - 40 + i2; let sum = 0, n = 0; for (let j = -36; j <= 36; j += 3) if (tops[i2 + j] < st.h) { sum += tops[i2 + j]; n++; } if (!n) continue; const y = sum / n, v = g.createLinearGradient(0, y, 0, y + 66); v.addColorStop(0, P.lit(P.soil, 0.12)); v.addColorStop(0.3, P.soil); v.addColorStop(1, deep); g.fillStyle = v; g.fillRect(x - 0.1, 0, 1.2, st.h);
    }
    each((r, c, x, y, S) => {                /* what lies in the earth: stones, pebbles, a layer here and there, roots under the turf */
      if (S() < 0.42) { const rr = 1.6 + S() * 3.6, cx = x + S() * Q, cy = y + 5 + S() * 10, col = mix(P.stone, P.soil, 0.35 + S() * 0.3); g.fillStyle = P.shade(P.soil, 0.4); lump(g, cx, cy + 0.6, rr * 1.25, rr, S()); g.fillStyle = P.shade(col, 0.16); lump(g, cx, cy, rr * 1.15, rr * 0.86, S()); g.fillStyle = P.lit(col, 0.12); lump(g, cx + P.side * rr * 0.2, cy - rr * 0.26, rr * 0.7, rr * 0.42, S()); }
      for (let n = 0; n < 5; n++) { g.fillStyle = alpha(S() < 0.5 ? P.lit(P.soil, 0.3) : P.shade(P.soil, 0.45), 0.5); g.beginPath(); g.ellipse(x + S() * Q, y + S() * Q, 0.4 + S() * 0.9, 0.3 + S() * 0.5, 0, 0, TAU); g.fill(); }
      if (S() < 0.3) { g.strokeStyle = alpha(P.shade(P.soil, 0.5), 0.35); g.lineWidth = 0.6; const yy = y + S() * Q; g.beginPath(); g.moveTo(x - 4, yy); g.quadraticCurveTo(x + 8, yy + (S() - 0.5) * 4, x + 22, yy + (S() - 0.5) * 3); g.stroke(); }
      if (at(r - 1, c) !== '#' && P.grow !== 'dry' && S() < 0.5) { g.strokeStyle = alpha(P.lit(P.bark, 0.25), 0.6); g.lineWidth = 0.7; const xx = x + S() * Q; g.beginPath(); g.moveTo(xx, y + 3); g.bezierCurveTo(xx + 2, y + 7, xx - 3, y + 9, xx + (S() - 0.5) * 7, y + 13 + S() * 5); g.stroke(); }
    });
    g.restore();
    each((r, c, x, y, S) => {                /* stones stick out of a cliff's side, lit from where the light falls */
      for (const d of [-1, 1]) if (at(r, c + d) !== '#' && at(r, c + d) !== '/' && at(r, c + d) !== '\\' && c + d >= 0 && c + d < st.cols) for (let n = 0; n < 3; n++) { const h = 5 + S() * 3, w2 = 3 + S() * 2.4, cx = (d < 0 ? x : x + Q) - d * (w2 - 0.6 - S() * 1.2), cy = y + 1.5 + n * 5.6 + S() * 2, col = mix(P.soil, P.stone, 0.3 + S() * 0.35); g.fillStyle = P.shade(col, 0.34); lump(g, cx, cy + 0.5, w2 + 0.5, h / 2 + 0.5, S()); g.fillStyle = d === P.side ? P.lit(col, 0.2) : P.shade(col, 0.12); lump(g, cx, cy, w2, h / 2 - 0.2, S()); }
    });
    for (const h of st.holds) if (!h.ladder && h.x2 > x0 - 30 && h.x1 < x1 + 30) { if (h.ledge) ledge(g, G, h, R); else turf(g, G, h, 5.2, h.x1, h.x2, st); }
    for (const s of st.spikes) if (s.x2 > x0 - 10 && s.x1 < x1 + 10) spikes(g, P, s);
    G.pieces[i] = cv; return cv;
  }
  function lump(g, x, y, rx, ry, a) { g.beginPath(); for (let i = 0; i < 7; i++) { const t = i / 7 * TAU + a, q = 0.86 + 0.22 * Math.abs(Math.sin(a * 40 + i * 2.7)), px = x + Math.cos(t) * rx * q, py = y + Math.sin(t) * ry * q; if (i) g.lineTo(px, py); else g.moveTo(px, py); } g.closePath(); g.fill(); }

  function turf(g, G, h, deep, xa, xb) {     /* the cap: turf, sand or snow over the edge, ragged below, bright along the top */
    const P = G.P, S = Stage.rng(G.seed + Math.round(h.x1 * 3 + h.y1)), y = (x) => Stage.yAt(h, x), snow = P.grow === 'snow', soft = snow ? 1.5 : 1, over = h.slope ? 0 : 1.6, n = [];
    for (let x = xa - over; x <= xb + over; x += 2.4) n.push([x, deep * soft * (0.5 + S() * 0.75)]);
    const cap = (col, k, lift) => { g.fillStyle = col; g.beginPath(); g.moveTo(xa - over, y(xa) + 1.4); g.quadraticCurveTo(xa - over, y(xa) - lift, xa + 1.5, y(xa) - lift); g.lineTo(xb - 1.5, y(xb) - lift); g.quadraticCurveTo(xb + over, y(xb) - lift, xb + over, y(xb) + 1.4); for (let i = n.length - 1; i >= 0; i--) { const q = n[i]; g.lineTo(q[0], y(q[0]) + q[1] * k * (i === 0 || i === n.length - 1 ? 0.7 : 1)); } g.closePath(); g.fill(); };
    cap(P.shade(P.ground, 0.34), 1.16, 0.2); cap(P.shade(P.ground, 0.1), 0.86, 0.3); cap(P.ground, 0.55, 0.4); g.strokeStyle = P.lit(P.ground, snow ? 0.5 : 0.34); g.lineWidth = snow ? 1.3 : 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(xa + 0.6, y(xa) + 0.2); g.lineTo(xb - 0.6, y(xb) + 0.2); g.stroke();
  }
  function ledge(g, G, h) {
    const P = G.P, S = Stage.rng(G.seed + Math.round(h.x1 * 5 + h.y1)), w = h.x2 - h.x1, x = h.x1, y = h.y1;
    if (P.ledge === 'wood') {                /* a fallen trunk, moss on its back */
      const c = P.bark; g.fillStyle = P.shade(c, 0.4); g.beginPath(); g.roundRect(x, y, w, 9.5, 4.5); g.fill(); g.fillStyle = c; g.beginPath(); g.roundRect(x + 0.6, y + 0.4, w - 1.2, 6.4, 3.2); g.fill(); g.strokeStyle = alpha(P.shade(c, 0.5), 0.6); g.lineWidth = 0.6; for (let i = 0; i < w / 9; i++) { const xx = x + 4 + S() * (w - 14), yy = y + 3 + S() * 4.5; g.beginPath(); g.moveTo(xx, yy); g.quadraticCurveTo(xx + 5, yy + (S() - 0.5) * 2, xx + 6 + S() * 9, yy + (S() - 0.5)); g.stroke(); }
      for (const s of [0, 1]) { const ex = s ? x + w - 1.6 : x + 1.6; g.fillStyle = P.lit(c, 0.4); g.beginPath(); g.ellipse(ex, y + 4.7, 2.3, 4.5, 0, 0, TAU); g.fill(); g.strokeStyle = alpha(P.shade(c, 0.3), 0.8); g.beginPath(); g.ellipse(ex, y + 4.7, 1.2, 2.5, 0, 0, TAU); g.stroke(); }
      for (let i = 0; i < w / 26; i++) { const xx = x + 8 + S() * (w - 16); g.fillStyle = mix(P.lit(P.bark, 0.5), '#e8b070', 0.4); g.beginPath(); g.ellipse(xx, y + 8, 3.2, 1.3, 0, 0, Math.PI); g.fill(); }
    } else if (P.ledge === 'stone' || P.ledge === 'ice') {   /* blocks laid beside each other, each its own size */
      const c = P.ledge === 'ice' ? mix(P.stone, '#cfe6f7', 0.45) : P.stone; let bx = x; while (bx < x + w - 1) { const bw = Math.min(x + w - bx, 12 + S() * 13), bh = 9 + S() * 3.4, last = x + w - bx - bw < 8 ? x + w - bx : bw; g.fillStyle = P.shade(c, 0.42); g.beginPath(); g.roundRect(bx, y, last, bh, [0.5, 0.5, 3, 3]); g.fill(); g.fillStyle = mix(c, P.shade(c, 0.3), S() * 0.4); g.beginPath(); g.roundRect(bx + 0.5, y, last - 1, bh - 1.8, [0.5, 0.5, 2.5, 2.5]); g.fill(); g.fillStyle = alpha(P.lit(c, 0.35), 0.5); g.fillRect(bx + 1.5, y + 4.6, last * (0.3 + S() * 0.4), 0.8); bx += last; }
      if (P.ledge === 'ice') for (let i = 0; i < w / 6; i++) { const xx = x + 2 + S() * (w - 4), l = 2 + S() * 6; g.fillStyle = alpha('#e9f6ff', 0.8); g.beginPath(); g.moveTo(xx - 0.9, y + 8.5); g.lineTo(xx + 0.9, y + 8.5); g.lineTo(xx, y + 9 + l); g.fill(); }
    } else {                                 /* a clod of earth with roots hanging out of it */
      const under = (k) => { g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); const T = Stage.rng(G.seed + h.x1 * 11), n = Math.round(w / 7); g.quadraticCurveTo(x + w + 1.5, y + 4 * k, x + w - 2, y + 7 * k); for (let i = n - 1; i > 0; i--) { const q = i / n, d = (8.5 + 5.5 * Math.sin(q * Math.PI) + T() * 4) * k; g.lineTo(x + w * q + 2, y + d); g.lineTo(x + w * q - 1.6, y + d * 0.86); } g.lineTo(x + 2, y + 7 * k); g.quadraticCurveTo(x - 1.5, y + 4 * k, x, y); g.closePath(); };
      g.strokeStyle = P.shade(P.bark, 0.1); for (let i = 0; i < w / 9; i++) { const xx = x + 4 + S() * (w - 8), l = 4 + S() * 8; g.lineWidth = 0.5 + S() * 0.6; g.beginPath(); g.moveTo(xx, y + 8); g.quadraticCurveTo(xx + (S() - 0.5) * 5, y + 11 + l * 0.5, xx + (S() - 0.5) * 6, y + 12 + l); g.stroke(); }
      g.fillStyle = P.shade(P.soil, 0.44); under(1); g.fill(); g.save(); under(1); g.clip(); g.fillStyle = P.soil; under(0.74); g.fill(); for (let i = 0; i < w / 7; i++) { const xx = x + S() * w, yy = y + 5 + S() * 6, r = 1 + S() * 1.8; g.fillStyle = mix(P.stone, P.soil, 0.4); lump(g, xx, yy, r * 1.3, r, S()); g.fillStyle = P.lit(P.stone, 0.1); lump(g, xx + P.side * 0.3, yy - 0.4, r * 0.8, r * 0.5, S()); } g.restore();
    }
    turf(g, G, h, P.ledge === 'earth' ? 4.4 : 2.6, h.x1 + (P.ledge === 'wood' ? 4 : 0), h.x2 - (P.ledge === 'wood' ? 4 : 0));
  }
  function ladder(g, P, l) { const c = P.lit(P.bark, 0.2), d = P.shade(P.bark, 0.35); for (const s of [-1, 1]) { g.fillStyle = d; g.fillRect(l.x + s * 5.4 - 1.2, l.y1 - 7, 2.6, l.y2 - l.y1 + 7); g.fillStyle = c; g.fillRect(l.x + s * 5.4 - 1 + (P.side > 0 ? 0.6 : 0), l.y1 - 7, 1.4, l.y2 - l.y1 + 7); } for (let y = l.y1 + 2; y < l.y2 - 1; y += 6.4) { g.fillStyle = d; g.fillRect(l.x - 6, y + 0.7, 12, 1.7); g.fillStyle = c; g.fillRect(l.x - 6, y, 12, 1.4); } }
  function spikes(g, P, s) { const c = P.ledge === 'ice' ? '#d8eefb' : mix(P.stone, P.bark, 0.35); for (let i = 0; i < 4; i++) { const x = s.x1 + 2 + i * 4, h = [8.5, 10.5, 9.4, 8][i]; g.fillStyle = P.shade(c, 0.45); g.beginPath(); g.moveTo(x - 2, s.y + 1); g.lineTo(x + 0.3, s.y - h); g.lineTo(x + 2.3, s.y + 1); g.fill(); g.fillStyle = P.lit(c, 0.35); g.beginPath(); g.moveTo(x + (P.side > 0 ? 0.3 : -1.5), s.y + 1); g.lineTo(x + 0.3, s.y - h); g.lineTo(x + (P.side > 0 ? 1.9 : 0.1), s.y + 1); g.fill(); } }

  function warm(G, cam, view) {              /* one piece a picture, the nearest first */
    const i = Math.floor(cam.x / PIECE), a = Math.floor((cam.x - view.w / 2 - OVER) / PIECE), b = Math.floor((cam.x + view.w / 2 + OVER) / PIECE); for (let k = 0; k <= b - a + 3; k++) for (const j of [i + k, i - k]) if (j >= 0 && j < G.n && !G.pieces[j] && j >= a - 1 && j <= b + 2) { paint(G, j); return true; }
    for (let j = 0; j < G.n; j++) if (G.pieces[j] && (j < a - 3 || j > b + 3)) G.pieces[j] = null;      /* far behind: let go, or a long level fills a phone */
    return false;
  }
  function draw(c, G, cam, view) { const a = Math.max(0, Math.floor((cam.x - view.w / 2 - OVER) / PIECE)), b = Math.min(G.n - 1, Math.floor((cam.x + view.w / 2 + OVER) / PIECE)); for (let i = a; i <= b; i++) { const cv = G.pieces[i] || paint(G, i), k = cv.width / (PIECE + OVER * 2); c.drawImage(cv, OVER * k, 0, PIECE * k, cv.height, i * PIECE, 0, PIECE + 0.25, G.st.h); } }

  function edge(c, G, cam, view, t, movers, front) {   /* movers: whoever walks through it. Drawn twice: the tall ones behind him, the low ones before his feet */
    const lo = cam.x - view.w / 2 - 6, hi = cam.x + view.w / 2 + 6; let i = 0, j = G.blades.length; while (i < j) { const m = (i + j) >> 1; if (G.blades[m].x < lo) i = m + 1; else j = m; }
    const by = {}; for (; i < G.blades.length && G.blades[i].x < hi; i++) { const b = G.blades[i]; if (b.front === front) (by[b.c] || (by[b.c] = [])).push(b); }
    for (const col in by) {
      c.fillStyle = col; c.beginPath(); for (const b of by[col]) {
        let bend = b.lean + Math.sin(t * 1.7 + b.x * 0.035 + b.p * 0.5) * 0.9 + Math.sin(t * 0.6 + b.x * 0.011) * 0.8;
        for (const m of movers) { const dx = b.x - m.x; if (dx > -10 && dx < 10 && Math.abs(b.y - m.y) < 8) bend += (dx >= 0 ? 1 : -1) * (1 - Math.abs(dx) / 10) * 3.4; }
        b.now = bend; c.moveTo(b.x - b.w * 0.6, b.y); c.quadraticCurveTo(b.x - b.w * 0.2 + bend * 0.25, b.y - b.h * 0.6, b.x + bend, b.y - b.h); c.quadraticCurveTo(b.x + b.w * 0.5 + bend * 0.25, b.y - b.h * 0.5, b.x + b.w * 0.6, b.y);
      } c.fill();
    }
    for (const col in by) for (const b of by[col]) if (b.flower) { c.fillStyle = b.flower; for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + b.p; c.beginPath(); c.arc(b.x + b.now + Math.cos(a) * 1.1, b.y - b.h + Math.sin(a) * 1.0, 0.85, 0, TAU); c.fill(); } c.fillStyle = '#fff2b8'; c.beginPath(); c.arc(b.x + b.now, b.y - b.h, 0.7, 0, TAU); c.fill(); }
  }

  /* ---- things to take, and the way out */
  const THINGS = {
    lamp: (c, col, t, lit) => { if (lit !== false) glow(c, 0, 0, 15, col, 0.5 + 0.08 * Math.sin(t * 5)); c.strokeStyle = '#3a2c28'; c.lineWidth = 0.9; c.beginPath(); c.arc(0, -5.4, 2, Math.PI, 0); c.stroke(); c.fillStyle = '#3a2c28'; c.beginPath(); c.roundRect(-3.2, -5.6, 6.4, 1.8, 0.8); c.roundRect(-3.4, 3.4, 6.8, 1.8, 0.8); c.fill(); c.fillStyle = mix(col, '#ffffff', 0.35); c.beginPath(); c.roundRect(-2.7, -4, 5.4, 7.6, 1.2); c.fill(); if (lit === false) return; c.fillStyle = '#fffbe8'; c.beginPath(); c.moveTo(0, -3); c.quadraticCurveTo(2.2, 0.8, 0, 2.6); c.quadraticCurveTo(-2.2, 0.8, 0, -3); c.fill(); },
    coin: (c, col, t) => { const k = Math.abs(Math.cos(t * 2.6)) * 0.85 + 0.15; c.scale(k, 1); c.fillStyle = Look.dark(col, 0.5); c.beginPath(); c.arc(0, 0, 4.9, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 4.1, 0, TAU); c.fill(); c.fillStyle = mix(col, '#ffffff', 0.5); c.beginPath(); c.arc(-0.7, -0.7, 2.5, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(0, 0, 2.2, 0, TAU); c.fill(); },
    fruit: (c, col) => { c.fillStyle = Look.dark(col, 0.5); c.beginPath(); c.arc(-1.4, 0.6, 4, 0, TAU); c.arc(1.6, 0.6, 4, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(-1.3, 0.3, 3.3, 0, TAU); c.arc(1.5, 0.3, 3.3, 0, TAU); c.fill(); c.fillStyle = mix(col, '#ffffff', 0.55); c.beginPath(); c.ellipse(-1.6, -1.2, 1.4, 0.9, -0.5, 0, TAU); c.fill(); c.strokeStyle = '#4a3020'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(0.1, -2.4); c.quadraticCurveTo(0.2, -4.6, 1.4, -5.6); c.stroke(); c.fillStyle = '#6da544'; c.beginPath(); c.ellipse(2.8, -4.6, 2.3, 1.1, -0.4, 0, TAU); c.fill(); },
    gem: (c, col, t, lit) => { if (lit !== false) glow(c, 0, 0, 10, col, 0.3); const p = (a, f) => { c.fillStyle = f; c.beginPath(); a.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.fill(); }; p([[0, -6], [4.4, -1.6], [0, 6], [-4.4, -1.6]], Look.dark(col, 0.35)); p([[0, -6], [0, 6], [-4.4, -1.6]], col); p([[0, -6], [1.6, -1.6], [-1.6, -1.6]], mix(col, '#ffffff', 0.65)); p([[-4.4, -1.6], [-1.6, -1.6], [0, 6]], mix(col, '#ffffff', 0.25)); },
    flower: (c, col, t) => { c.strokeStyle = '#4f7f3c'; c.lineWidth = 1; c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(1, 2, 0, -1); c.stroke(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + Math.sin(t) * 0.1; c.fillStyle = i % 2 ? col : mix(col, '#ffffff', 0.25); c.beginPath(); c.ellipse(Math.cos(a) * 3, -1.5 + Math.sin(a) * 3, 2.4, 1.7, a, 0, TAU); c.fill(); } c.fillStyle = '#ffe9a0'; c.beginPath(); c.arc(0, -1.5, 1.7, 0, TAU); c.fill(); },
    heart: (c, col) => { const h = (k, f) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, 4.6 * k); c.bezierCurveTo(-7.4 * k, -0.6 * k, -4.2 * k, -6.4 * k, 0, -2.4 * k); c.bezierCurveTo(4.2 * k, -6.4 * k, 7.4 * k, -0.6 * k, 0, 4.6 * k); c.fill(); }; h(1.2, '#5a1f2c'); h(1, col); c.fillStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.ellipse(-2, -1.9, 1.3, 0.9, -0.6, 0, TAU); c.fill(); }
  };
  const TINT = { lamp: '#ffc65a', coin: '#f2bf45', fruit: '#d8433c', gem: '#5cc4d8', flower: '#e88ab8', heart: '#e2514f' };
  function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, alpha(col, a)); g.addColorStop(0.3, alpha(col, a * 0.5)); g.addColorStop(0.65, alpha(col, a * 0.13)); g.addColorStop(1, alpha(col, 0)); c.save(); c.globalCompositeOperation = 'screen'; c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }
  function thing(c, kind, col, x, y, t) { c.save(); c.translate(x, y + Math.sin(t * 2.4 + x) * 1.2); THINGS[kind](c, col || TINT[kind], t + x * 0.01); c.restore(); }
  function things(c, G, v, take) {           /* `take.stays`: dark until he has touched it, then lit, and it stays */
    for (const q of v.p.things) {
      const heart = q.kind === 'heart', stays = take.stays && !heart, far = stays ? 125 : 20; if ((q.got && !stays) || Math.abs(q.x - v.cam.x) > v.view.w / 2 + far) continue;
      if (!stays) thing(c, heart ? 'heart' : take.body, heart ? null : take.tint, q.x, q.y, v.t); else if (posted(G, take, q)) post(c, G.P, q.x, q.y + 6, burns(v.p, q), v.t); else kept(c, G.P, take, q, burns(v.p, q), v.t);
    }
  }
  const POST = 33;                           /* a lamp's flame stands so high over the ground, higher than he is */
  const posted = (G, take, q) => take.body === 'lamp' && !!Stage.landing(G.st, q.x, q.y + 2, q.x, q.y + 10, 0);   /* a lamp that stays has a post under it, unless it hangs in the air */
  const flame = (G, take, q) => (posted(G, take, q) ? q.y + 6 - POST : q.y);
  const burns = (p, q) => { if (!q.got) return 0; const k = Math.max(0, Math.min(1, (p.t + p.over - q.at) / 0.7)); return 1 - (1 - k) * (1 - k); };
  function kept(c, P, take, q, k, t) { const col = take.tint || TINT[take.body], cold = mix(P.shade(P.stone, 0.35), col, 0.12); if (k > 0) glow(c, q.x, q.y, 34 * k, col, 0.5 * k); c.save(); c.globalAlpha = 0.72 + 0.28 * k; c.translate(q.x, q.y); c.scale(1 + 0.25 * k * (1 - k) * 4, 1 + 0.25 * k * (1 - k) * 4); THINGS[take.body](c, k > 0 ? mix(cold, col, k) : cold, k > 0 ? t + q.x * 0.01 : 0, k > 0); c.restore(); }
  function post(c, P, x, y, k, t) {          /* a lamp on its post: black and cold, or burning */
    const night = Math.max(P.night, 0.35), iron = P.tone('#3a3b4c'), rim = P.lit(P.tone('#7f88a8'), 0.4), f = y - POST;
    c.lineCap = 'round'; c.strokeStyle = '#1d1c30'; c.lineWidth = 3.8; c.beginPath(); c.moveTo(x, y - 2); c.lineTo(x, f + 6); c.stroke(); c.strokeStyle = iron; c.lineWidth = 2.2; c.stroke(); c.strokeStyle = rim; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x + P.side * 0.8, y - 3); c.lineTo(x + P.side * 0.8, f + 9); c.stroke();
    c.fillStyle = '#1d1c30'; c.beginPath(); c.roundRect(x - 4.6, y - 3, 9.2, 4, 1); c.roundRect(x - 3, y - 6, 6, 3.4, 1); c.fill(); c.strokeStyle = '#1d1c30'; c.lineWidth = 1.7; c.beginPath(); c.moveTo(x - 5.6, f + 10); c.lineTo(x + 5.6, f + 10); c.stroke();
    if (k > 0) { const w = 0.95 + 0.05 * Math.sin(t * 7 + x) * Math.sin(t * 3.1 + x * 2); glow(c, x, f, 120 * k * w, '#ff9d42', 0.42 * k * night); glow(c, x, f, 30 * k * w, '#ffe3a0', 0.75 * k * night); } else glow(c, x, f, 19, '#a9c4ff', (0.22 + 0.05 * Math.sin(t * 1.4 + x)) * P.night);
    const glass = () => { c.beginPath(); c.moveTo(x - 4, f + 6.4); c.lineTo(x - 5.6, f - 5.4); c.lineTo(x + 5.6, f - 5.4); c.lineTo(x + 4, f + 6.4); c.closePath(); }; c.strokeStyle = '#1d1c30'; c.lineWidth = 2.6; c.lineJoin = 'round'; glass(); c.stroke(); c.fillStyle = mix(mix(P.sky, '#8fa6dc', 0.35), '#ffd884', k); glass(); c.fill();
    if (k > 0) { const s = k * (1 + 0.12 * Math.sin(t * 11 + x)), d = Math.sin(t * 5 + x) * 0.6; c.fillStyle = '#ff9a3c'; c.beginPath(); c.moveTo(x + d, f - 5 * s); c.quadraticCurveTo(x + 3.4, f + 1, x, f + 4.4); c.quadraticCurveTo(x - 3.4, f + 1, x + d, f - 5 * s); c.fill(); c.fillStyle = '#fffbe0'; c.beginPath(); c.moveTo(x + d * 0.6, f - 2 * s); c.quadraticCurveTo(x + 2, f + 1.8, x, f + 4); c.quadraticCurveTo(x - 2, f + 1.8, x + d * 0.6, f - 2 * s); c.fill(); }
    else { c.fillStyle = 'rgba(232,240,255,0.5)'; c.beginPath(); c.moveTo(x + 1.6, f - 4.4); c.lineTo(x + 4, f - 4.4); c.lineTo(x + 2.4, f + 5); c.lineTo(x + 1, f + 5); c.fill(); const q = (t * 0.35 + x * 0.1) % 1; c.fillStyle = 'rgba(200,210,236,' + (0.3 * (1 - q)).toFixed(3) + ')'; c.beginPath(); c.arc(x + Math.sin(q * 6 + x) * 1.6, f - 12 - q * 13, 1 + q * 2.2, 0, TAU); c.fill(); }
    c.strokeStyle = '#1d1c30'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x, f - 5); c.lineTo(x, f + 6); c.stroke(); c.fillStyle = '#1d1c30'; c.beginPath(); c.moveTo(x - 7.4, f - 5); c.quadraticCurveTo(x - 2.6, f - 7.4, x - 1.6, f - 11.4); c.lineTo(x + 1.6, f - 11.4); c.quadraticCurveTo(x + 2.6, f - 7.4, x + 7.4, f - 5); c.closePath(); c.fill(); c.beginPath(); c.arc(x, f - 12.6, 1.6, 0, TAU); c.fill(); c.strokeStyle = rim; c.lineWidth = 0.7; c.beginPath(); c.moveTo(x + P.side * 6.4, f - 5.8); c.quadraticCurveTo(x + P.side * 2.6, f - 8, x + P.side * 1.4, f - 11); c.stroke();
  }

  function out(c, G, v) {                    /* a standing stone with a lamp's light in its rings once the way is open */
    if (G.build && G.build.out) { G.build.out(c, G, v); return; } const open = v.open, t = v.t, o = G.st.out, P = G.P; if (!o) return; const x = o.x, y = o.y + 1.5, k = open ? 0.85 + 0.15 * Math.sin(t * 2.2) : 0.12, col = P.stone, hot = '#ffcf6e'; if (open) glow(c, x, y - 20, 42, hot, 0.4 * k);
    c.save(); c.translate(x, y); const shape = () => { c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-10.5, -20, -8, -33); c.quadraticCurveTo(-5, -41, 1, -41.5); c.quadraticCurveTo(8, -40, 9.4, -31); c.quadraticCurveTo(11.4, -14, 10.4, 0); c.closePath(); }; c.fillStyle = P.shade(col, 0.42); c.save(); c.scale(1.07, 1.03); shape(); c.fill(); c.restore(); c.fillStyle = P.shade(col, 0.08); shape(); c.fill(); c.save(); shape(); c.clip(); c.fillStyle = P.lit(col, 0.24); c.beginPath(); c.moveTo(P.side * 3, -46); c.quadraticCurveTo(P.side * 1, -20, P.side * 5, 2); c.lineTo(P.side * 20, 2); c.lineTo(P.side * 20, -46); c.fill(); c.fillStyle = alpha(P.ground, 0.5); for (let i = 0; i < 6; i++) { c.beginPath(); c.ellipse(-9 + i * 3.6, -1 - (i % 3), 3.4, 2.4, 0, 0, TAU); c.fill(); } c.restore();
    c.strokeStyle = open ? mix(hot, '#ffffff', 0.35 * k) : P.shade(col, 0.4); c.lineWidth = 1.5; c.lineCap = 'round'; if (open) { c.shadowColor = hot; c.shadowBlur = 10 * k; } c.beginPath(); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU * 2.4, r = 1 + i * 0.1; const px = Math.cos(a) * r, py = -25 + Math.sin(a) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.stroke(); c.restore();
  }
  return { make: make, warm: warm, draw: draw, edge: edge, things: things, thing: thing, out: out, ladder: ladder, flame: flame, burns: burns, glow: glow, TINT: TINT };
})();
