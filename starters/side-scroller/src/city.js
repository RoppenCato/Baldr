/* City: a place built by people, and the example of a place of another sort (src/worlds.js says how one is made). Instead of turf and trees:
   houses with tiled roofs under his feet, chimneys that smoke, boards with washing over the alleys, windows, a tower with a great lamp where
   the way ends; and three strips of city behind him. Windows are lit at night, more of them near a lamp he has lit (`take.stays`).
   City.plan(stage, seed) reckons what stands where from the map alone and loads in Node (tests/city.js); the rest paints. The rules know
   nothing of it: a chimney is ground like any other. In a map a chimney is one or two # that stand above both neighbours, an alley a gap. */
var City = (function () {
  function need(name, file, key) { if (typeof module !== 'undefined' && typeof require === 'function') { const m = require(file); return key ? m[key] : m; } return window[name]; }
  const Stage = need('Stage', './stage.js'), Look = need('Look', './look.js'), Strips = need('Strips', './strips.js'), BUILDS = need('BUILDS', './worlds.js', 'BUILDS'), Q = Stage.SQUARE, TAU = Math.PI * 2, mix = Look.mix, alpha = Look.alpha;
  const TILES = ['#b85a41', '#6f86a3', '#a34c4c', '#5a8a80', '#bd7a48'], WALLS = ['#e2c08c', '#cf9f88', '#b4bcb4', '#d2bfa2', '#c4967c', '#9fb0c0'];   /* by day; the hour turns them (P.tone) */
  const WARM = '#ffc766', IRON = '#3a3b4c', DEEP = 27, WAKE = 130, FLAME = 27;   /* DEEP: how far down the tiles reach; WAKE: how far from a lit lamp people light their windows; FLAME: how high its light hangs over a thing's place */
  const dusky = (P) => P.night > 0.2 || P.low > 0.6;                    /* late enough for a light in the window */

  /* ---- what stands where, from the map alone */
  function plan(st, seed) {
    const R = Stage.rng((seed || 1) * 977 + 5), topOf = (c) => { for (let r = 0; r < st.rows; r++) if (st.cells[r][c] === '#') return r; return null; }, tops = Array.from({ length: st.cols }, (_, c) => topOf(c)), base = tops.slice(), chimneys = [], houses = [], runs = [], windows = [];
    for (let c = 0; c < st.cols; c++) {                                  /* one or two squares that stand higher than both neighbours: a chimney */
      if (tops[c] === null || (c && tops[c - 1] === tops[c])) continue; let e = c; while (e + 1 < st.cols && tops[e + 1] === tops[c]) e++;
      const l = c ? tops[c - 1] : null, r = e + 1 < st.cols ? tops[e + 1] : null; if (e - c > 1 || l === null || r === null || l <= tops[c] || r <= tops[c]) continue;
      chimneys.push({ x1: c * Q, x2: (e + 1) * Q, y: tops[c] * Q, foot: Math.min(l, r) * Q }); for (let i = c; i <= e; i++) base[i] = Math.min(l, r);
    }
    let last = -1, lastWall = -1;
    for (let c = 0; c < st.cols; c++) {                                  /* a house goes on until an alley, or a step of three squares */
      if (base[c] === null) continue; let e = c; while (e + 1 < st.cols && base[e + 1] !== null && Math.abs(base[e + 1] - base[e]) < 3) e++;
      let tile = Math.floor(R() * TILES.length), wall = Math.floor(R() * WALLS.length); if (tile === last) tile = (tile + 1) % TILES.length; if (wall === lastWall) wall = (wall + 1) % WALLS.length; last = tile; lastWall = wall;
      houses.push({ x1: c * Q, x2: (e + 1) * Q, top: Math.min(...base.slice(c, e + 1)) * Q, tile: tile, wall: wall, seed: Math.floor(R() * 1e6), tower: !!st.out && st.out.x > c * Q && st.out.x < (e + 1) * Q }); c = e;
    }
    const isChimney = (h) => chimneys.some((q) => h.x1 === q.x1 && h.x2 === q.x2 && h.y1 === q.y);
    for (const h of st.holds.filter((q) => (q.floor || q.slope) && !isChimney(q)).sort((a, b) => a.x1 - b.x1)) {   /* roofs that go on into each other are laid with tiles in one go */
      let p = runs[runs.length - 1]; const q = p && chimneys.find((c) => c.x1 === p.x2 && c.x2 === h.x1 && c.foot === h.y1 && p.pts[p.pts.length - 1][1] === h.y1); if (q) { p.pts.push([h.x1, h.y1]); p.x2 = h.x1; }   /* the tiles go on behind a chimney */
      if (p && p.x2 === h.x1 && Math.abs(p.pts[p.pts.length - 1][1] - h.y1) < 0.5) { p.pts.push([h.x2, h.y2]); p.x2 = h.x2; } else runs.push({ x1: h.x1, x2: h.x2, pts: [[h.x1, h.y1], [h.x2, h.y2]] });
    }
    const cell = (x, y) => { const c = Math.floor(x / Q), r = Math.floor(y / Q); return c < 0 || c >= st.cols || r < 0 ? '#' : st.cells[Math.min(r, st.rows - 1)][c]; };
    for (const p of runs) { const a = p.pts[0], b = p.pts[p.pts.length - 1]; p.left = !'#H'.includes(cell(a[0] - 2, a[1] + 2)); p.right = !'#H'.includes(cell(b[0] + 2, b[1] + 2)); p.house = houses.find((h) => p.x1 >= h.x1 && p.x2 <= h.x2) || houses[0]; }
    const lamps = st.things.filter((t) => t.kind === 'thing');
    for (const h of houses) {
      const n = Math.max(1, Math.floor((h.x2 - h.x1 - 10) / 31)), S = Stage.rng(h.seed); if (h.x2 - h.x1 < 30) continue;
      for (let i = 0; i < n; i++) for (let y = st.h - 30; y > h.top; y -= 44) {
        const x = h.x1 + (h.x2 - h.x1) * (i + 0.5) / n, sky = Math.max(...[-9, 0, 9].map((d) => surface(runs, x + d, st.h))); if (y - 11 < sky + DEEP + 8 || (h.tower && Math.hypot(x - (h.x1 + h.x2) / 2 + 8, y - h.top - 50) < 40)) continue;
        let by = -1, far = WAKE; lamps.forEach((l, k) => { const d = Math.hypot(l.x - x, (l.y - FLAME - y) * 0.8); if (d < far) { far = d; by = k; } });
        windows.push({ x: x, y: y, lit: S() < 0.36, by: by, wait: 0.15 + S() * 1.3, arch: h.wall % 2 === 0, shut: S() < 0.45, box: S() < 0.3, who: S() < 0.16 });
      }
    }
    return { houses: houses, chimneys: chimneys, runs: runs, windows: windows };
  }
  function surface(runs, x, or) { for (const p of runs) if (x >= p.x1 && x <= p.x2) return along(p, x); return or; }
  function along(p, x) { const a = p.pts; if (x <= a[0][0]) return a[0][1]; for (let i = 1; i < a.length; i++) if (x <= a[i][0]) { const k = (x - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return a[i - 1][1] + (a[i][1] - a[i - 1][1]) * k; } return a[a.length - 1][1]; }

  /* ---- one piece of the city */
  function paint(g, G, x0, x1) {
    const st = G.st, P = G.P, W = G.plan, late = dusky(P), near = (a, b) => b > x0 - 40 && a < x1 + 40;
    for (const q of dressing(G)) if (near(q.x - 20, q.x + 20)) DRESS[q.kind](g, P, q);
    for (const h of W.houses) if (near(h.x1, h.x2)) house(g, G, h);
    for (const w of W.windows) if (near(w.x, w.x)) windowAt(g, P, w, w.lit && late ? 1 : 0);
    for (const h of W.houses) if (h.tower && near(h.x1, h.x2)) clock(g, P, (h.x1 + h.x2) / 2 - 8, h.top + 50);
    for (const p of W.runs) if (near(p.x1, p.x2)) { if (p.house.tower) parapet(g, P, p); else tiles(g, P, p); }
    for (const q of W.chimneys) if (near(q.x1, q.x2)) chimney(g, P, q);
    for (const l of st.ladders) if (near(l.x, l.x)) Ground.ladder(g, P, l);
    for (const h of st.holds) if (h.ledge && !h.ladder && near(h.x1, h.x2)) boards(g, G, h);
    for (const s of st.spikes) if (near(s.x1, s.x2)) points(g, P, s);
  }

  function house(g, G, h) {                  /* the wall: plaster, lit from above by the moon and lost in the blue of the alley below; stones at its corners */
    const P = G.P, st = G.st, S = Stage.rng(h.seed + 1), col = P.tone(h.tower ? '#b9b4b0' : WALLS[h.wall]), v = g.createLinearGradient(0, h.top, 0, st.h), low = mix(P.shade(col, 0.55), P.sky, 0.45);
    v.addColorStop(0, P.shade(col, 0.06)); v.addColorStop(0.35, P.shade(col, 0.24)); v.addColorStop(1, low); g.save(); g.beginPath();
    for (const p of G.plan.runs) if (p.house === h) { g.moveTo(p.x1, st.h); p.pts.forEach((q) => g.lineTo(q[0], q[1] + 4)); g.lineTo(p.x2, st.h); g.closePath(); } for (const q of G.plan.chimneys) if (q.x1 >= h.x1 && q.x2 <= h.x2) g.rect(q.x1 - 0.3, q.foot + 4, q.x2 - q.x1 + 0.6, st.h); g.fillStyle = v; g.fill(); g.clip();
    for (let i = 0; i < (h.x2 - h.x1) / 5; i++) { const x = h.x1 + S() * (h.x2 - h.x1), y = h.top + 26 + S() * (st.h - h.top), w = 14 + S() * 34; g.fillStyle = alpha(S() < 0.5 ? P.shade(col, 0.5) : P.lit(col, 0.2), 0.1); g.beginPath(); g.ellipse(x, y, w, 3 + S() * 9, 0, 0, TAU); g.fill(); }   /* damp and old whitewash */
    for (let i = 0; i < (h.x2 - h.x1) / 34; i++) { const x = h.x1 + 10 + S() * (h.x2 - h.x1 - 26), y = h.top + 32 + S() * (st.h - h.top - 50); for (let r = 0; r < 3; r++) for (let k = 0; k < 2 + (r === 1 ? 1 : 0); k++) if (S() < 0.8) { g.fillStyle = alpha(mix(P.tone('#a4583f'), low, 0.35 + S() * 0.3), 0.75); g.fillRect(x + k * 6.6 - (r === 1 ? 3 : 0) + S(), y + r * 3.6, 5.8, 2.8); } }   /* where the plaster has fallen, bricks */
    for (let y = st.h - 54; y > h.top + 34; y -= 44) { g.fillStyle = alpha(P.shade(col, 0.6), 0.45); g.fillRect(h.x1, y + 5.4, h.x2 - h.x1, 1.4); g.fillStyle = alpha(P.lit(col, 0.2), 0.35); g.fillRect(h.x1, y + 3.6, h.x2 - h.x1, 1.8); }
    for (const d of [0, 1]) for (let y = h.top + 20, i = 0; y < st.h; y += 7.4, i++) { const w = i % 2 ? 9 : 6, x = d ? h.x2 - w : h.x1; g.fillStyle = P.shade(mix(col, P.stone, 0.55), 0.3 + 0.35 * Math.min(1, (y - h.top) / 170)); g.fillRect(x, y, w, 6.6); g.fillStyle = alpha(P.lit(col, 0.3), d === (P.side > 0 ? 1 : 0) ? 0.3 : 0.08); g.fillRect(x, y, w, 1); }
    g.restore();
  }

  function windowAt(g, P, w, k) {            /* k: 0 dark, 1 lit; drawn into the wall, and once more over it when somebody wakes */
    const x = w.x - 5.5, y = w.y - 9, out = (d) => { g.beginPath(); if (w.arch) { g.moveTo(x - d, y + 18 + d); g.lineTo(x - d, y + 5); g.quadraticCurveTo(x - d, y - 2 - d, x + 5.5, y - 2 - d); g.quadraticCurveTo(x + 11 + d, y - 2 - d, x + 11 + d, y + 5); g.lineTo(x + 11 + d, y + 18 + d); g.closePath(); } else g.rect(x - d, y - 1 - d, 11 + d * 2, 19 + d * 2); }, frame = P.shade(P.tone('#8b7a68'), 0.35);
    g.fillStyle = frame; out(1.7); g.fill();
    if (k) { const v = g.createLinearGradient(0, y - 2, 0, y + 18); v.addColorStop(0, '#ffe7a3'); v.addColorStop(1, '#f0a24b'); g.fillStyle = v; } else g.fillStyle = mix(P.sky, '#0d1230', 0.4); out(0); g.fill();
    if (!k) { g.fillStyle = alpha(P.mist, 0.35); g.beginPath(); g.moveTo(x + 1, y + 9); g.lineTo(x + 6, y); g.lineTo(x + 9, y); g.lineTo(x + 1, y + 14); g.fill(); }
    if (k && w.who) { g.fillStyle = 'rgba(92,48,40,0.8)'; g.beginPath(); g.arc(x + 5.4, y + 9, 2.4, 0, TAU); g.ellipse(x + 5.4, y + 16, 4.2, 5, 0, Math.PI, 0); g.fill(); }
    g.fillStyle = frame; g.fillRect(x + 5, y - 1, 1.1, 19); g.fillRect(x, y + 6.4, 11, 1.1);
    if (w.shut) for (const s of [-1, 1]) { const sx = s < 0 ? x - 7.4 : x + 12.6, c = P.shade(P.tone('#4f7d78'), 0.2); g.fillStyle = c; g.fillRect(sx, y - 0.5, 5.8, 18.6); g.fillStyle = alpha(P.shade(c, 0.5), 0.6); for (let i = 0; i < 6; i++) g.fillRect(sx + 0.8, y + 1 + i * 2.9, 4.2, 1); }
    g.fillStyle = P.shade(P.tone('#b5ab9c'), 0.25); g.fillRect(x - 2.6, y + 18.4, 16.2, 2.2);
    if (w.box) { g.fillStyle = P.tone('#7a4a34'); g.fillRect(x - 1.4, y + 15.6, 13.8, 3.6); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? P.tone('#d8574f') : P.tone('#5c9a58'); g.beginPath(); g.arc(x + i * 2.3 - 0.2, y + 15 - (i % 2), 1.5, 0, TAU); g.fill(); } }
    if (k) { g.save(); g.globalCompositeOperation = 'screen'; const v = g.createRadialGradient(w.x, w.y, 3, w.x, w.y, 30); v.addColorStop(0, alpha(WARM, 0.3)); v.addColorStop(1, alpha(WARM, 0)); g.fillStyle = v; g.fillRect(w.x - 30, w.y - 30, 60, 60); g.restore(); }
  }

  function tiles(g, P, p) {                  /* four courses, each over the one below; the upper edge is the lightest line there is: here one stands */
    const S = Stage.rng(p.house.seed + p.x1), col = P.tone(TILES[p.house.tile]), a = p.x1 - (p.left ? 3.4 : 0), b = p.x2 + (p.right ? 3.4 : 0), y = (x) => along(p, x), T = 7.4, H = 6.7;
    g.fillStyle = 'rgba(14,16,42,0.34)'; g.beginPath(); g.moveTo(p.x1, y(p.x1) + DEEP); p.pts.forEach((q) => g.lineTo(q[0], q[1] + DEEP)); for (let i = p.pts.length - 1; i >= 0; i--) g.lineTo(p.pts[i][0], p.pts[i][1] + DEEP + 9); g.fill();
    const band = (from, to) => { g.beginPath(); g.moveTo(a, y(a) + from); p.pts.forEach((q) => g.lineTo(q[0], q[1] + from)); g.lineTo(b, y(b) + from); g.lineTo(b, y(b) + to); for (let i = p.pts.length - 1; i >= 0; i--) g.lineTo(p.pts[i][0], p.pts[i][1] + to); g.lineTo(a, y(a) + to); g.closePath(); };
    g.fillStyle = P.shade(col, 0.62); band(0, DEEP + 0.6); g.fill(); g.save(); band(-1, DEEP + 2); g.clip();
    for (let k = 3; k >= 0; k--) for (let x = Math.floor(a / T) * T - (k % 2 ? T / 2 : 0); x < b + T; x += T) {
      const yy = y(Math.max(a, Math.min(b, x + T / 2))) + k * H, r = S(), c = r < 0.12 ? P.lit(col, 0.24) : r < 0.3 ? P.shade(col, 0.3) : mix(col, P.shade(col, 0.2), S() * 0.8 + k * 0.1), slip = r > 0.975 ? 1.8 : 0;
      const one = (d, f) => { g.fillStyle = f; g.beginPath(); g.moveTo(x + 0.3, yy - 1); g.lineTo(x + T - 0.3, yy - 1); g.lineTo(x + T - 0.3, yy + H * 0.62 + d + slip); g.quadraticCurveTo(x + T - 0.5, yy + H + 1.1 + d + slip, x + T / 2, yy + H + 1.3 + d + slip); g.quadraticCurveTo(x + 0.5, yy + H + 1.1 + d + slip, x + 0.3, yy + H * 0.62 + d + slip); g.closePath(); g.fill(); };
      one(1, P.shade(col, 0.66)); one(0, c); g.fillStyle = alpha(P.lit(c, 0.5), 0.3); g.fillRect(x + (P.side > 0 ? T - 2.1 : 0.9), yy + 1.4, 1.1, H * 0.55);
    }
    g.restore();
    g.lineCap = 'round'; const line = (d, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a + 0.6, y(a) + d); p.pts.forEach((q) => g.lineTo(q[0], q[1] + d)); g.lineTo(b - 0.6, y(b) + d); g.stroke(); };
    line(DEEP + 1.4, 3.4, P.shade(P.tone('#5c6478'), 0.6)); line(DEEP + 0.7, 1.2, P.lit(P.tone('#7c879c'), 0.2));   /* the gutter */
    line(1.5, 3.4, P.shade(col, 0.34)); line(1.1, 2.4, P.lit(col, 0.16)); line(0.4, 1.1, mix(P.lit(col, 0.6), '#ffffff', 0.25));
    for (let x = Math.ceil(a / 11) * 11; x < b; x += 11) { g.strokeStyle = alpha(P.shade(col, 0.6), 0.7); g.lineWidth = 0.7; g.beginPath(); g.moveTo(x, y(x) + 0.4); g.lineTo(x, y(x) + 3.4); g.stroke(); }
    for (const [free, x, d] of [[p.left, p.x1, 1], [p.right, p.x2, -1]]) if (free) { g.fillStyle = P.shade(P.tone('#5c6478'), 0.55); g.fillRect(x + (d > 0 ? 1.6 : -4.2), y(x) + DEEP + 2, 2.6, 400); }   /* the rain pipe */
  }
  function parapet(g, P, p) {                /* the tower: cut stone, a cornice on small brackets */
    const c = P.tone('#c9c2ba'), a = p.x1 - (p.left ? 5 : 0), b = p.x2 + (p.right ? 5 : 0), y = p.pts[0][1], S = Stage.rng(9); g.fillStyle = 'rgba(14,16,42,0.36)'; g.fillRect(p.x1, y + 15, p.x2 - p.x1, 9);
    for (let x = p.x1 + 4; x < p.x2 - 4; x += 13) { g.fillStyle = P.shade(c, 0.46); g.beginPath(); g.moveTo(x, y + 12); g.lineTo(x + 6, y + 12); g.lineTo(x + 6, y + 16); g.quadraticCurveTo(x + 5, y + 20, x + 1, y + 20); g.closePath(); g.fill(); }
    g.fillStyle = P.shade(c, 0.52); g.fillRect(a, y, b - a, 14); for (let x = a; x < b; x += 17) { const w = Math.min(16.2, b - x); g.fillStyle = P.shade(c, 0.1 + S() * 0.16); g.fillRect(x, y, w, 8); g.fillStyle = P.shade(c, 0.26 + S() * 0.1); g.fillRect(x, y + 8.8, w, 4.4); } g.fillStyle = mix(P.lit(c, 0.5), '#ffffff', 0.2); g.fillRect(a, y - 0.2, b - a, 1.3);
  }
  function clock(g, P, x, y) {               /* the tower's clock has stopped: it is seen from three roofs away */
    const c = P.tone('#d9d2c0'); g.fillStyle = P.shade(P.tone('#a39c94'), 0.5); g.beginPath(); g.arc(x, y, 25, 0, TAU); g.fill(); g.fillStyle = P.shade(P.tone('#b9a06a'), 0.1); g.beginPath(); g.arc(x, y, 23, 0, TAU); g.fill(); g.fillStyle = mix(c, '#fff3cf', 0.35); g.beginPath(); g.arc(x, y, 20.4, 0, TAU); g.fill();
    g.strokeStyle = '#3a3350'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = i % 3 ? 17 : 15.4; g.lineWidth = i % 3 ? 1 : 1.9; g.beginPath(); g.moveTo(x + Math.sin(a) * r, y - Math.cos(a) * r); g.lineTo(x + Math.sin(a) * 18.6, y - Math.cos(a) * 18.6); g.stroke(); }
    for (const [a, l, w] of [[-1.05, 10.5, 2.4], [0.25, 15, 1.6]]) { g.lineWidth = w; g.beginPath(); g.moveTo(x - Math.sin(a) * 3, y + Math.cos(a) * 3); g.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); g.stroke(); } g.fillStyle = '#3a3350'; g.beginPath(); g.arc(x, y, 2, 0, TAU); g.fill();
  }
  function chimney(g, P, q) {                /* bricks in courses, sooty towards the top, a stone slab to stand on */
    const S = Stage.rng(q.x1 + 3), c = P.tone('#b2654c'), w = q.x2 - q.x1, foot = q.foot + 9; g.fillStyle = P.shade(c, 0.6); g.fillRect(q.x1, q.y + 3, w, foot - q.y - 3);
    for (let y = q.y + 5.4, r = 0; y < foot - 1; y += 4, r++) for (let x = q.x1 - (r % 2 ? 4 : 0); x < q.x2; x += 8) { const a = Math.max(q.x1 + 0.5, x + 0.4), b = Math.min(q.x2 - 0.5, x + 7.6); if (b - a < 1) continue; const lit = (a - q.x1) / w, k = P.side > 0 ? 1 - lit : lit; g.fillStyle = P.shade(mix(c, P.tone('#8a4c40'), S() * 0.7), 0.06 + k * 0.32 + 0.22 * Math.max(0, 1 - (y - q.y) / 14)); g.fillRect(a, y, b - a, 3.4); }
    const s = P.tone('#b8b2ac'); g.fillStyle = P.shade(s, 0.55); g.fillRect(q.x1 - 2.4, q.y, w + 4.8, 6); g.fillStyle = P.shade(s, 0.16); g.fillRect(q.x1 - 2.4, q.y, w + 4.8, 4.2); g.fillStyle = mix(P.lit(s, 0.5), '#ffffff', 0.25); g.fillRect(q.x1 - 2.4, q.y - 0.2, w + 4.8, 1.2);
    g.fillStyle = '#1c1a2e'; g.fillRect(q.x1 + w * 0.26, q.y + 0.2, w * 0.48, 1.7);
    g.fillStyle = P.shade(P.tone('#7c879c'), 0.4); g.beginPath(); g.moveTo(q.x1 - 2.6, foot); g.lineTo(q.x1, foot - 4); g.lineTo(q.x2, foot - 4); g.lineTo(q.x2 + 2.6, foot); g.closePath(); g.fill();   /* lead round its foot: it stands in the roof, not on it */
  }
  const st = (G) => G.st.h;
  function boards(g, G, h) {                 /* two planks on brackets or ropes; washing hangs under those that span an alley */
    const P = G.P, S = Stage.rng(h.x1 + h.y1), c = P.tone('#a5794f'), w = h.x2 - h.x1, y = h.y1, under = Stage.landing(G.st, h.x1 + w / 2, y + 2, h.x1 + w / 2, G.st.h - 1, 0), free = !under;
    g.strokeStyle = P.shade(P.tone('#6b5a4c'), 0.5); g.lineWidth = 1; if (free) for (const s of [0, 1]) { const x = s ? h.x2 - 5 : h.x1 + 5, v = g.createLinearGradient(0, y, 0, y + 170); v.addColorStop(0, P.shade(c, 0.55)); v.addColorStop(1, mix(P.shade(c, 0.6), P.sky, 0.75)); g.fillStyle = v; g.fillRect(x - 1.8, y + 3, 3.6, st(G) - y); g.strokeStyle = v; g.lineWidth = 1.5; for (let q = y + 34, i = 0; q < st(G); q += 40, i++) if (s) { g.beginPath(); g.moveTo(h.x1 + 5, q + (i % 2 ? 30 : 0)); g.lineTo(h.x2 - 5, q + (i % 2 ? 0 : 30)); g.stroke(); } }   /* a scaffold that comes up out of the alley */
    else for (const s of [0, 1]) { const x = s ? h.x2 - 4 : h.x1 + 4, on = Stage.landing(G.st, x, y + 2, x, G.st.h - 1, 0) || under, foot = Stage.yAt(on, x);        /* each post stands on what is under itself */ g.fillStyle = P.shade(c, 0.62); g.fillRect(x - 1.3, y + 3, 2.6, foot - y - 2); g.fillStyle = alpha(P.lit(c, 0.3), 0.5); g.fillRect(x + (P.side > 0 ? 0.3 : -1.1), y + 3, 0.8, foot - y - 2); g.strokeStyle = P.shade(c, 0.55); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y + 13); g.lineTo(x + (s ? -9 : 9), y + 4); g.stroke(); }
    if (free) { const cols = ['#e9e0cc', '#c9564a', '#7f9fc4', '#e2b85c', '#e9e0cc']; let x = h.x1 + 5, i = Math.floor(S() * 5); while (x < h.x2 - 9) { const cw = 7 + S() * 6, ch = 11 + S() * 10, f = P.tone(cols[i++ % 5]); g.fillStyle = P.shade(f, 0.3); g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + cw, y + 6); g.quadraticCurveTo(x + cw - 1, y + 6 + ch * 0.6, x + cw + 1, y + 6 + ch); g.quadraticCurveTo(x + cw * 0.5, y + 4 + ch, x + 0.6, y + 7 + ch); g.closePath(); g.fill(); g.fillStyle = f; g.fillRect(x + (P.side > 0 ? cw * 0.45 : 0.6), y + 6, cw * 0.5, ch - 2); x += cw + 3 + S() * 4; } }
    g.fillStyle = P.shade(c, 0.66); g.fillRect(h.x1 - 1, y, w + 2, 6.4); for (let x = h.x1 - 1; x < h.x2 + 1;) { const l = Math.min(h.x2 + 1 - x, 18 + S() * 16); g.fillStyle = mix(P.shade(c, 0.12), P.shade(c, 0.3), S()); g.fillRect(x, y, l - 0.7, 4.6); g.fillStyle = alpha(P.shade(c, 0.6), 0.5); g.fillRect(x + 2, y + 2.6, l * 0.6, 0.6); g.fillStyle = '#23223a'; g.fillRect(x + 1.4, y + 1.6, 0.9, 0.9); x += l; } g.fillStyle = mix(P.lit(c, 0.55), '#ffffff', 0.2); g.fillRect(h.x1 - 1, y - 0.2, w + 2, 1.1);
  }
  function points(g, P, s) {                 /* iron points against thieves: what hurts is sharp, and rust red at the tip */
    const c = P.shade(P.tone('#565c70'), 0.3); g.fillStyle = c; g.fillRect(s.x1, s.y - 3.4, s.x2 - s.x1, 1.4); for (let i = 0; i < 4; i++) { const x = s.x1 + 2 + i * 4, h = [10.5, 12.5, 11.4, 10][i]; g.fillStyle = c; g.fillRect(x - 0.6, s.y - h + 3, 1.3, h - 2); g.fillStyle = P.lit('#c8503f', 0.1); g.beginPath(); g.moveTo(x - 1.9, s.y - h + 4.4); g.lineTo(x, s.y - h - 2); g.lineTo(x + 1.9, s.y - h + 4.4); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,235,220,0.55)'; g.fillRect(x + 0.1, s.y - h + 0.4, 0.6, 3.4); }
  }

  /* ---- small things that stand on the roofs behind him: thin, so that nobody takes them for something to climb */
  function dressing(G) {
    if (G.dressed) return G.dressed; const st = G.st, R = Stage.rng(G.seed * 31 + 77), out = [], busy = [st.start.x].concat(st.things.map((t) => t.x), st.ladders.map((l) => l.x), st.out ? [st.out.x] : [], st.spikes.map((s) => s.x1 + 8), G.plan.chimneys.map((q) => q.x1), G.plan.chimneys.map((q) => q.x2)), kinds = ['vane', 'cat', 'rod', 'birds', 'vane', 'birds', 'cat'];
    let k = Math.floor(R() * 7); for (const p of G.plan.runs) for (let x = p.x1 + 16; x < p.x2 - 14; x += 48 + R() * 60) if (!busy.some((b) => Math.abs(b - x) < 22) && along(p, x - 8) === along(p, x + 8)) out.push({ kind: kinds[k++ % 7], x: x, y: along(p, x), s: R() < 0.5 ? -1 : 1 });
    return (G.dressed = out);
  }
  const thin = (P) => Look.far(P, P.tone(IRON), 0.12);
  const DRESS = {
    vane: (g, P, q) => { const c = thin(P); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = 1.3; g.beginPath(); g.moveTo(q.x, q.y + 2); g.lineTo(q.x, q.y - 33); g.moveTo(q.x - 8, q.y - 22); g.lineTo(q.x + 8, q.y - 22); g.stroke(); g.beginPath(); g.arc(q.x, q.y - 22, 1.8, 0, TAU); g.fill(); g.save(); g.translate(q.x, q.y - 34); g.scale(q.s, 1); g.beginPath(); g.moveTo(-9, 1); g.quadraticCurveTo(-8, -7, -3.4, -3.4); g.quadraticCurveTo(0, -2.4, 2.4, -6.6); g.lineTo(4, -8.6); g.lineTo(5.2, -6.8); g.lineTo(7.4, -6); g.lineTo(5, -5); g.quadraticCurveTo(4.4, 1, -1, 1.6); g.closePath(); g.fill(); g.restore(); },
    rod: (g, P, q) => { const c = thin(P); g.strokeStyle = c; g.lineWidth = 1.1; g.beginPath(); g.moveTo(q.x, q.y + 2); g.lineTo(q.x, q.y - 24); g.moveTo(q.x - 9, q.y + 2); g.lineTo(q.x, q.y - 11); g.lineTo(q.x + 9, q.y + 2); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(q.x, q.y - 24.6, 1.5, 0, TAU); g.fill(); },
    birds: (g, P, q) => { const c = Look.far(P, P.tone('#7d88a4'), 0.1); for (const [d, s] of [[-6, 1], [0.5, 1], [9, -1]]) { g.save(); g.translate(q.x + d, q.y); g.scale(s * 0.9, 0.9); g.fillStyle = P.shade(c, 0.25); g.beginPath(); g.moveTo(-5.6, -1.4); g.quadraticCurveTo(-3, -5.8, 1, -5.6); g.quadraticCurveTo(1.6, -8.6, 3.6, -7.8); g.lineTo(5.2, -7); g.lineTo(3.8, -6.6); g.quadraticCurveTo(4, -2, 0, -0.8); g.closePath(); g.fill(); g.fillRect(-0.4, -1.4, 0.7, 1.6); g.restore(); } },
    cat: (g, P, q) => { const c = P.shade(P.tone('#4b4658'), 0.25); g.save(); g.translate(q.x, q.y); g.scale(q.s, 1); g.fillStyle = c; g.strokeStyle = c; g.lineWidth = 1.7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-3.6, -1); g.quadraticCurveTo(-9.4, -0.4, -9, -5.4); g.quadraticCurveTo(-8.8, -7.6, -10.4, -8.6); g.stroke(); g.beginPath(); g.moveTo(-4.4, 0.4); g.quadraticCurveTo(-5, -7.4, 0.4, -9.4); g.lineTo(0, -14.4); g.lineTo(1.8, -12.6); g.lineTo(3.6, -12.6); g.lineTo(5.2, -14.4); g.quadraticCurveTo(6.6, -10.6, 4.4, -8.6); g.quadraticCurveTo(4.8, -4, 4, 0.4); g.closePath(); g.fill(); g.fillStyle = '#ffd873'; for (const x of [1.9, 4.3]) { g.beginPath(); g.ellipse(x, -10.8, 0.55, 0.85, 0, 0, TAU); g.fill(); } g.restore(); }
  };

  /* ---- what lives: drawn anew each picture */
  const ease = (k) => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k); };
  function behind(c, G, v) {                 /* the smoke, the windows that wake, the night; before him */
    const P = G.P, W = G.plan, p = v.p, cam = v.cam, on = (x, m) => Math.abs(x - cam.x) < v.view.w / 2 + m, won = p.state === 'won' ? p.over : 0, lamps = p.things.filter((q) => q.kind === 'thing');
    if (dusky(P)) for (const w of W.windows) if (!w.lit && on(w.x, 34)) { const l = w.by >= 0 ? lamps[w.by] : null, k = Math.max(l && l.got ? (p.t + p.over - l.at - w.wait) / 0.35 : 0, won ? (won - w.wait * 0.6) / 0.3 : 0); if (k > 0) { c.globalAlpha = Math.min(1, k); windowAt(c, P, w, 1); c.globalAlpha = 1; } }
    const col = mix(P.mist, '#ffffff', 0.12); for (const q of W.chimneys) if (on(q.x1, 60)) for (let i = 0; i < 9; i++) { const k = (v.t * 0.1 + i / 9 + q.x1 * 0.013) % 1, x = (q.x1 + q.x2) / 2 + Math.sin(v.t * 0.7 + i * 1.9 + q.x1) * 4 * k + k * k * 34, y = q.y - k * 78, r = 2.6 + k * 13; c.fillStyle = alpha(col, (0.26 * (1 - k) * Math.min(1, k * 7)).toFixed(3)); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }
    if (P.night > 0.05) dusk(c, G, v, lamps, won);
  }
  let veil = null;
  function dusk(c, G, v, lamps, over) {      /* the night: a blue layer multiplied over it all, with soft holes where a flame burns (Baldr, craft/light.md). It thins with every lamp */
    const P = G.P, p = v.p, cam = v.cam, view = v.view, top = v.top, w = Math.ceil(view.w / 2), h = Math.ceil(view.h / 2); if (!veil) veil = document.createElement('canvas'); if (veil.width !== w || veil.height !== h) { veil.width = w; veil.height = h; }
    const g = veil.getContext('2d'), share = lamps.length ? lamps.filter((l) => l.got).length / lamps.length : 0, won = ease(over / 1.2), out = p.stage.out;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = alpha('#3c4a90', (0.46 - 0.26 * share) * (1 - won) * P.night); g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a) => { const X = (x - cam.x + view.w / 2) / 2, Y = (y - top) / 2, q = r / 2; if (X < -q || X > w + q || Y < -q || Y > h + q || a <= 0) return; const s = g.createRadialGradient(X, Y, 0, X, Y, q); s.addColorStop(0, 'rgba(0,0,0,' + a + ')'); s.addColorStop(0.45, 'rgba(0,0,0,' + a * 0.62 + ')'); s.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = s; g.beginPath(); g.arc(X, Y, q, 0, TAU); g.fill(); };
    const fires = p.idea.take.stays ? lamps.map((l) => [l.x, Ground.flame(G, p.idea.take, l), Ground.burns(p, l)]).filter((f) => f[2] > 0) : [];
    for (const [x, y, k] of fires) hole(x, y, 125 * k, 1); hole(p.hero.x, p.hero.y - 14, 60, 0.6); hole(cam.x + view.w * (P.sunX - 0.5), top + view.h * P.sunY, 74, 1); if (out && v.open) hole(out.x, out.y - 34, 80, 0.8);
    c.save(); c.globalCompositeOperation = 'multiply'; c.imageSmoothingEnabled = true; c.drawImage(veil, cam.x - view.w / 2, top, view.w, view.h);
    const warm = (x, y, r, a) => { if (a <= 0 || Math.abs(x - cam.x) > view.w / 2 + r) return; const s = c.createRadialGradient(x, y, 0, x, y, r); s.addColorStop(0, mix('#ffffff', '#ffb45c', a)); s.addColorStop(0.5, mix('#ffffff', '#ffc88a', a * 0.62)); s.addColorStop(1, '#ffffff'); c.fillStyle = s; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); };
    for (const [x, y, k] of fires) warm(x, y, 112, k * 0.9 * P.night); if (won && out) warm(out.x, out.y - 24, 60 + 240 * won, won * 0.7 * P.night); c.restore();
  }

  function out(c, G, v) {                    /* the great lamp: where the way ends */
    const p = v.p, o = p.stage.out, P = G.P, t = v.t; if (!o) return; const x = o.x, y = o.y, ready = v.open, won = p.state === 'won' ? ease(p.over / 0.6) : 0, s = P.tone('#c9c2ba'), f = y - 41;
    if (won) { Ground.glow(c, x, f, 60 + 330 * won, WARM, 0.62 * won); Ground.glow(c, x, f, 70 * won, '#fff0bd', 0.95 * won); } else if (ready) Ground.glow(c, x, f, 52 + 5 * Math.sin(t * 3), WARM, 0.36 + 0.1 * Math.sin(t * 3)); else Ground.glow(c, x, f, 34, '#a9c4ff', 0.2);
    c.fillStyle = '#26253a'; c.fillRect(x - 15, y - 5, 30, 6); c.fillStyle = P.shade(s, 0.2); c.fillRect(x - 14, y - 4.2, 28, 4.4); c.fillStyle = '#26253a'; c.fillRect(x - 10.6, y - 19, 21.2, 15); c.fillStyle = P.shade(s, 0.12); c.fillRect(x - 9.6, y - 18, 19.2, 13.4); c.fillStyle = alpha(P.lit(s, 0.5), 0.6); c.fillRect(x + (P.side > 0 ? 6.4 : -9.6), y - 18, 3.2, 13.4); c.fillStyle = '#26253a'; c.fillRect(x - 13, y - 22, 26, 3.4);
    const glass = () => { c.beginPath(); c.moveTo(x - 9.6, y - 22); c.lineTo(x - 12.6, f - 14); c.lineTo(x + 12.6, f - 14); c.lineTo(x + 9.6, y - 22); c.closePath(); }; c.lineJoin = 'round'; c.strokeStyle = '#1d1c30'; c.lineWidth = 3.4; glass(); c.stroke(); c.fillStyle = mix(mix(P.sky, '#8fa6dc', 0.32), '#ffdf94', Math.max(won, ready ? 0.22 : 0)); glass(); c.fill();
    const fire = won || (ready ? 0.3 : 0); if (fire) { const h = 30 * fire * (1 + 0.06 * Math.sin(t * 9)), d = Math.sin(t * 5) * 1.4 * fire, at = y - 23; for (const [q, col] of [[1, '#ff9a3c'], [0.62, '#fffbe0']]) { c.fillStyle = col; c.beginPath(); c.moveTo(x + d, at - h * q); c.quadraticCurveTo(x + 11 * fire * q, at - h * 0.24 * q, x, at); c.quadraticCurveTo(x - 11 * fire * q, at - h * 0.24 * q, x + d, at - h * q); c.fill(); } }
    if (!won) { c.fillStyle = 'rgba(232,240,255,0.32)'; c.beginPath(); c.moveTo(x + 4, f - 12); c.lineTo(x + 9.4, f - 12); c.lineTo(x + 6, y - 24); c.lineTo(x + 3, y - 24); c.fill(); }
    c.strokeStyle = '#1d1c30'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x - 4.2, f - 14); c.lineTo(x - 3.4, y - 22); c.moveTo(x + 4.2, f - 14); c.lineTo(x + 3.4, y - 22); c.moveTo(x - 11, y - 36); c.lineTo(x + 11, y - 36); c.stroke(); c.fillStyle = '#1d1c30'; c.beginPath(); c.moveTo(x - 16.5, f - 13); c.quadraticCurveTo(x - 6, f - 18, x - 3.6, f - 28); c.lineTo(x + 3.6, f - 28); c.quadraticCurveTo(x + 6, f - 18, x + 16.5, f - 13); c.closePath(); c.fill(); c.beginPath(); c.arc(x, f - 31, 3.2, 0, TAU); c.fill(); c.fillRect(x - 0.7, f - 41, 1.4, 9); c.strokeStyle = P.lit(P.tone('#7f88a8'), 0.4); c.lineWidth = 1; c.beginPath(); c.moveTo(x + P.side * 14.6, f - 14.4); c.quadraticCurveTo(x + P.side * 6, f - 18.6, x + P.side * 3.4, f - 27); c.stroke();
  }

  /* ---- the city behind: three strips, each paler than the next (src/strips.js paints them once and moves them) */
  const { round, land, haze } = Strips.kit;
  function block(g, x, y, w, h, kind, wall, roof, P, R, light, big) {   /* one house: x its middle, y its foot */
      const s = P.side, l = x - w / 2, r = x + w / 2; g.fillStyle = wall; g.fillRect(l, y - h, w, h + 40); g.fillStyle = alpha(P.shade(wall, 0.4), 0.4); g.fillRect(s > 0 ? l : r - w * 0.3, y - h, w * 0.3, h + 40);
      const up = kind === 'spire' ? w * 2.3 : kind === 'gable' ? w * 0.62 : kind === 'dome' ? w * 0.55 : w * 0.34, o = kind === 'dome' ? 0 : w * 0.07; g.fillStyle = roof;
      if (kind === 'chimneys' || kind === 'gable') for (const d of kind === 'gable' ? [0.26] : [-0.3, 0.24]) { const cw = big ? 7 : 3.6, cx = x + d * w * -s, top = y - h - up - (big ? 9 : 5); g.fillStyle = P.shade(wall, 0.3); g.fillRect(cx - cw / 2, top, cw, up + (big ? 9 : 5)); g.fillStyle = P.shade(roof, 0.3); g.fillRect(cx - cw / 2 - 1, top - 1, cw + 2, 2); for (const q of [-0.24, 0.24]) g.fillRect(cx + q * cw - cw * 0.14, top - cw * 0.55, cw * 0.28, cw * 0.55); }
      g.fillStyle = roof; g.beginPath(); if (kind === 'dome') { g.moveTo(l - 1, y - h); g.bezierCurveTo(l - 1, y - h - up * 0.9, x - w * 0.16, y - h - up, x, y - h - up * 1.5); g.bezierCurveTo(x + w * 0.16, y - h - up, r + 1, y - h - up * 0.9, r + 1, y - h); } else if (kind === 'chimneys') { g.moveTo(l - o, y - h); g.lineTo(l + w * 0.13, y - h - up); g.lineTo(r - w * 0.13, y - h - up); g.lineTo(r + o, y - h); } else { g.moveTo(l - o, y - h); g.lineTo(x, y - h - up); g.lineTo(r + o, y - h); } g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = alpha(P.lit(roof, 0.5), 0.45); if (kind === 'chimneys') g.fillRect(l, y - h - up, w, big ? 2.2 : 1.3); else g.fillRect(s > 0 ? x : l - o, y - h - up * 1.6, w * 0.6, up * 1.7); if (big) { g.fillStyle = alpha(P.shade(roof, 0.4), 0.4); for (let q = 1; q < 5; q++) g.fillRect(l - o, y - h - up * q / 5, w + o * 2, 0.9); } g.restore();
      if (kind === 'spire' || kind === 'dome') { g.strokeStyle = roof; g.lineWidth = big ? 1.4 : 0.9; const tip = y - h - up * (kind === 'dome' ? 1.5 : 1); g.beginPath(); g.moveTo(x, tip + 2); g.lineTo(x, tip - w * 0.28); g.moveTo(x - 2, tip - w * 0.16); g.lineTo(x + 2, tip - w * 0.16); g.stroke(); }
      const ww = big ? 6 : 2.4, many = dusky(P) ? light : 0, wh = big ? 9 : 3.8, nx = Math.max(1, Math.floor(w / (ww * 2.6))), ny = Math.floor((h + 20) / (wh * 2)); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const q = R(), wx = l + (i + 0.5) * w / nx - ww / 2, wy = y - h + wh * 0.7 + j * wh * 2; if (q < many) { g.fillStyle = alpha('#ffc873', big ? 0.62 : 0.72); g.fillRect(wx, wy, ww, wh); if (big) { g.fillStyle = wall; g.fillRect(wx + ww / 2 - 0.4, wy, 0.8, wh); } } else if (q < 0.85) { g.fillStyle = alpha(P.shade(wall, 0.6), 0.34); g.fillRect(wx, wy, ww, wh); } }
    }
  const strips = {
    skyline: function (s, P, R, base) {
      for (let i = 0; i < 3; i++) {
        const wall = Look.far(P, mix(P.tone('#8d93ac'), P.sky, 0.45), 0.6 - i * 0.17), roof = Look.far(P, mix(P.tone('#5a6388'), P.sky, 0.4), 0.52 - i * 0.18), foot = base - 30 + i * 18; land(s, foot + 4, () => 0, wall);
        for (let x = 0; x < s.w; x += 13 + R() * 15) { const k = R(), kind = k < 0.42 ? 'gable' : k < 0.8 ? 'chimneys' : k < 0.93 ? 'spire' : 'dome', w = kind === 'spire' ? 7 + R() * 5 : 14 + R() * 16, h = (kind === 'spire' ? 34 : 14) + R() * 26, sd = R() * 1e6; round(s, x, 40, (q) => block(s.g, q, foot + 5, w, h, kind, wall, roof, P, Stage.rng(sd), 0.16)); }
        if (i === 1) { const x = s.w * 0.36, sd = 5; round(s, x, 60, (q) => { block(s.g, q + 26, foot + 6, 52, 46, 'chimneys', wall, roof, P, Stage.rng(sd), 0.1); for (const d of [-9, 9]) block(s.g, q + d, foot + 6, 13, 78, 'spire', wall, roof, P, Stage.rng(sd + d + 20), 0.12); }); }   /* the cathedral: what one looks for to know where one is */
        haze(s, P, foot - 46, foot + 12, 0.7);
      }
    },
    houses: function (s, P, R, base) {
      for (let i = 0; i < 2; i++) { const foot = base - 4 + i * 16; let last = -1; for (let x = 0; x < s.w - 14; x += 32 + R() * 16) { let t = Math.floor(R() * 5); if (t === last) t = (t + 2) % 5; last = t; const far = 0.5 - i * 0.12, wall = Look.far(P, P.tone(WALLS[Math.floor(R() * 6)]), far), roof = Look.far(P, P.tone(TILES[t]), far), kind = R() < 0.5 ? 'gable' : 'chimneys', w = 34 + R() * 20, h = 34 + R() * 34 - i * 14, sd = R() * 1e6; round(s, x, 44, (q) => block(s.g, q, foot + 4, w, h, kind, P.shade(wall, 0.12), P.shade(roof, 0.1), P, Stage.rng(sd), 0.2)); } haze(s, P, foot - 44, foot + 20, 0.62); }
    },
    gables: function (s, P, R, base) {
      land(s, base + 12, () => 0, P.shade(Look.far(P, P.soil, 0.3), 0.3)); let x = 10, last = -1; while (x < s.w - 50) { let t = Math.floor(R() * 5); if (t === last) t = (t + 1) % 5; last = t; const wall = Look.far(P, P.tone(WALLS[Math.floor(R() * 6)]), 0.53), roof = Look.far(P, P.tone(TILES[t]), 0.53), w = 66 + R() * 42, h = 22 + R() * 34, sd = R() * 1e6, kind = R() < 0.55 ? 'chimneys' : 'gable'; round(s, x, 80, (q) => block(s.g, q, base + 14, w, h, kind, P.shade(wall, 0.14), P.shade(roof, 0.06), P, Stage.rng(sd), 0.22, true)); x += w * 0.9 + 10 + (R() < 0.35 ? 46 : 0); }
      haze(s, P, base - 56, base + 14, 0.72);
    },
    pots: function (g, x, y, h, col, R, bend, P) { g.fillStyle = alpha(mix(P.tone('#5b4c5e'), '#12142e', 0.25 + 0.5 * P.night), 0.96); const w = 15 + R() * 8; g.fillRect(x - w / 2, y - h * 0.62, w, h); g.fillRect(x - w / 2 - 2, y - h * 0.68, w + 4, h * 0.12); for (const d of [-0.25, 0.25]) { g.beginPath(); g.moveTo(x + d * w - 2.4, y - h * 0.66); g.lineTo(x + d * w - 1.8, y - h); g.lineTo(x + d * w + 1.8, y - h); g.lineTo(x + d * w + 2.4, y - h * 0.66); g.fill(); } }
  };

  BUILDS.city = { strips: strips, plan: plan, paint: paint, behind: behind, out: out, won: 'bell' };
  return { plan: plan, surface: surface, DEEP: DEEP, TILES: TILES };
})();
if (typeof module !== 'undefined') module.exports = City;
