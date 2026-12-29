/* Figure: draws the hero and every man he meets, on the skeleton of src/rig.js, in the colours of the idea. One line round the whole of
   each group of parts, not round each part; a lit rim on the side the light falls from; a cape that hangs on a chain and lags behind him.
   Figure.draw(c, P, who, v, dt): who { x, y, face, look, scale, flash, fig (its own memory) }; v is what Rig.pose reads.
   An Art Director's painted sheets take its place when there are any (src/sheets.js, src/game.js). In the page only. */
var Figure = (function () {
  const TAU = Math.PI * 2, mix = Look.mix, LONG = { sword: 40, axe: 38, spear: 88, staff: 74, whip: 12, bow: 0, gun: 15, none: 0 };
  let tone = (c) => c, P = null;

  function look(P0, o) {                     /* the wardrobe: from one tint the rest is chosen, so an idea needs to give no more than that */
    const t = o.tint || '#a8443a', l = P0.night * 0.18; const day = (c) => mix(c, P0.sky, l);
    return { tint: day(t), under: day(mix('#d9c9a8', t, 0.16)), legs: day(mix('#4d4450', t, 0.14)), boot: day('#5a4030'), belt: day('#6e4a2c'), skin: day(o.skin || '#f0c49c'), hair: day(o.hair || '#6a4026'), metal: day('#c9d2da'), wood: day('#8a6440'), wear: o.wear || 'hood', weapon: o.weapon || 'none', foe: !!o.foe, ink: P0.ink };
  }

  function smooth(c, pts, k) { const n = pts.length; k = k || 0.6; c.moveTo(pts[0][0], pts[0][1]); for (let i = 0; i < n; i++) { const a = pts[(i - 1 + n) % n], b = pts[i], d = pts[(i + 1) % n], e = pts[(i + 2) % n]; c.bezierCurveTo(b[0] + (d[0] - a[0]) * k / 3, b[1] + (d[1] - a[1]) * k / 3, d[0] - (e[0] - b[0]) * k / 3, d[1] - (e[1] - b[1]) * k / 3, d[0], d[1]); } c.closePath(); }
  function limb(a, m, b, wa, wm, wb) { const nr = (p, q) => { const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; }, n1 = nr(a, m), n2 = nr(m, b), nx = (n1[0] + n2[0]) / 2, ny = (n1[1] + n2[1]) / 2, u1 = [n1[1], -n1[0]], u2 = [n2[1], -n2[0]]; return (c) => smooth(c, [[a[0] - u1[0] * wa * 0.7, a[1] - u1[1] * wa * 0.7], [a[0] + n1[0] * wa, a[1] + n1[1] * wa], [m[0] + nx * wm, m[1] + ny * wm], [b[0] + n2[0] * wb, b[1] + n2[1] * wb], [b[0] + u2[0] * wb * 0.6, b[1] + u2[1] * wb * 0.6], [b[0] - n2[0] * wb, b[1] - n2[1] * wb], [m[0] - nx * wm, m[1] - ny * wm], [a[0] - n1[0] * wa, a[1] - n1[1] * wa]], 0.62); }
  const oval = (x, y, rx, ry, r) => (c) => { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, r || 0, 0, TAU); c.closePath(); };
  function turned(at, a, pts, k) { const s = Math.sin(a), q = Math.cos(a), p = pts.map(([x, y]) => [at[0] + x * q - y * s, at[1] + x * s + y * q]); return (c) => (k === 0 ? (p.forEach((z, i) => (i ? c.lineTo(z[0], z[1]) : c.moveTo(z[0], z[1]))), c.closePath()) : smooth(c, p, k)); }

  /* a group: first one dark line round them all, then each part flat with a lit rim */
  function group(c, L, parts, line) {
    c.lineJoin = c.lineCap = 'round'; c.strokeStyle = tone(L.ink); c.lineWidth = line || 5.2; c.beginPath(); for (const p of parts) p.path(c); c.stroke();
    for (const p of parts) {
      c.beginPath(); p.path(c); c.fillStyle = tone(p.far ? P.shade(p.col, 0.3) : p.col); c.fill();
      if (p.flat) continue; c.save(); c.clip(); c.fillStyle = tone(p.far ? P.shade(p.col, 0.16) : P.lit(p.col, 0.34)); c.beginPath(); c.rect(-140, -170, 280, 260); c.translate(-L.lit * (p.rim || 2.8), 2.4); p.path(c); c.fill('evenodd');
      c.fillStyle = tone(P.shade(p.col, p.far ? 0.42 : 0.24)); c.translate(L.lit * (p.rim || 2.8) * 2.2, -5.2); c.beginPath(); c.rect(-140, -170, 280, 260); p.path(c); c.fill('evenodd'); c.restore();
    }
  }

  function boot(f, a, col, far) { return { path: turned(f, a, [[-5, -7], [4, -7], [6, -2], [12, 1], [12.5, 6], [-6, 6.4], [-7, 0]], 0.5), col: col, far: far, rim: 2 }; }
  const glove = (h, col, far) => ({ path: oval(h[0], h[1], 4.9, 4.9), col: col, far: far, rim: 1.6 });

  function held(c, L, J, v) {                /* the thing in the near hand, turned with it; its length runs up from the grip */
    const w = L.weapon, h = J.hF, a = J.arm; if (w === 'none') return; const at = (pts, k) => turned(h, a, pts, k); let parts = [];
    if (w === 'sword') parts = [{ path: at([[-2.6, -8], [-2.6, -36], [0.4, -42], [2.8, -36], [2.8, -8]], 0), col: L.metal, rim: 2 }, { path: at([[-7, -8.4], [7, -8.4], [7, -5.4], [-7, -5.4]], 0), col: '#c79a44', flat: true }, { path: at([[-1.8, -6], [1.8, -6], [1.8, 6], [-1.8, 6]], 0), col: L.wood, flat: true }];
    if (w === 'axe') parts = [{ path: at([[-1.9, -36], [1.9, -36], [2, 10], [-2, 10]], 0), col: L.wood, rim: 1.4 }, { path: at([[-2, -36], [4, -38], [15, -42], [18, -31], [14, -20], [4, -25], [-2, -26]], 0.35), col: L.metal, rim: 2.6 }];
    if (w === 'spear') parts = [{ path: at([[-1.6, -54], [1.6, -54], [1.6, 36], [-1.6, 36]], 0), col: L.wood, rim: 1.2 }, { path: at([[-4.4, -54], [0, -74], [4.4, -54], [0, -49]], 0), col: L.metal, rim: 1.8 }];
    if (w === 'staff') parts = [{ path: at([[-1.9, -44], [1.9, -44], [1.7, 36], [-1.7, 36]], 0), col: L.wood, rim: 1.4 }, { path: at([[0, -61], [6, -51], [0, -42], [-6, -51]], 0), col: mix(P.light, '#8fe8ff', 0.6), rim: 2.2 }];
    if (w === 'gun') parts = [{ path: at([[-2.2, -17], [1.6, -17], [1.8, 1], [6, 5], [2, 9], [-2.6, 2]], 0), col: '#5c6068', rim: 1.4 }];
    if (w === 'whip') parts = [{ path: at([[-1.9, -8], [1.9, -8], [1.9, 5], [-1.9, 5]], 0), col: L.wood, flat: true }];
    if (parts.length) group(c, L, parts, 4.2);
    if (w === 'bow') { const q = v.swing < 0.05 || v.warn > 0 ? 1 : 0, tip = [[0, -27], [0, 27]].map((p) => [h[0] + p[0] * Math.cos(a) - p[1] * Math.sin(a) - 5, h[1] + p[0] * Math.sin(a) + p[1] * Math.cos(a)]); for (const [col, lw] of [[L.ink, 5.6], [L.wood, 3]]) { c.strokeStyle = tone(col); c.lineWidth = lw; c.beginPath(); c.moveTo(tip[0][0], tip[0][1]); c.quadraticCurveTo(h[0] + 8, h[1] - 12, h[0] + 1.5, h[1]); c.quadraticCurveTo(h[0] + 8, h[1] + 12, tip[1][0], tip[1][1]); c.stroke(); } c.strokeStyle = tone('#efe6cf'); c.lineWidth = 0.9; c.beginPath(); c.moveTo(tip[0][0], tip[0][1]); if (q) c.lineTo(J.hB[0], J.hB[1]); c.lineTo(tip[1][0], tip[1][1]); c.stroke(); }
    if (w === 'staff') { const s = Math.sin(a), q = Math.cos(a), x = h[0] + 51 * s, y = h[1] - 51 * q; c.save(); c.globalCompositeOperation = 'screen'; const k = v.swing < 0.25 ? 1 - v.swing / 0.25 : 0, r = 16 + 26 * k, g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(170,240,255,' + (0.5 + 0.5 * k) + ')'); g.addColorStop(1, 'rgba(120,210,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); }
  }
  function trail(c, L, v) {                  /* the blade's way through the air: the last hundredths of a second as one pale shape */
    const T = v.swing, w = L.weapon; if (T > 0.17 || !LONG[w] || w === 'gun' || w === 'staff') return; const n = 9, tips = [], ins = []; const fade = 1 - Math.max(0, T - 0.07) / 0.1;
    if (w === 'whip') { const k = Math.min(1, T / 0.09), b = Rig.blow('axe', v.blow % 2, Math.min(T, 0.1)), x = b.h[0], y = b.h[1]; for (const [col, lw] of [[L.ink, 3.6], [L.wood, 2]]) { c.strokeStyle = tone(col); c.lineWidth = lw; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + 24 * k, y - 34 * (1 - k), x + 52 * k, y + 14 * k, x + 92 * k, y - 8 + 8 * k); c.stroke(); } return; }
    for (let i = 0; i <= n; i++) { const t = Math.max(0, T - i * 0.0085), b = Rig.blow(w, v.blow, Math.min(t, 0.1)), s = Math.sin(b.a), q = Math.cos(b.a), l = LONG[w]; tips.push([b.h[0] + s * l, b.h[1] - q * l]); ins.push([b.h[0] + s * l * (0.42 + 0.05 * i), b.h[1] - q * l * (0.42 + 0.05 * i)]); }
    const a = tips[0], z = tips[n], g = c.createLinearGradient(a[0], a[1], z[0] + 0.01, z[1]); g.addColorStop(0, 'rgba(255,255,255,' + (0.85 * fade).toFixed(2) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); tips.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); ins.reverse().forEach((p) => c.lineTo(p[0], p[1])); c.closePath(); c.fill();
  }

  function head(c, L, J, v) {
    const h = J.head, w = L.wear, r = 15.5, x = h[0], y = h[1], skin = { path: oval(x, y, r, r + 0.5), col: L.skin, rim: 3 }, back = [], over = [];
    if (w === 'hood') back.push({ path: (c2) => smooth(c2, [[x - 13, y + 14], [x - 21, y + 1], [x - 17, y - 15], [x - 3, y - 22.5], [x + 11, y - 18], [x + 17, y - 6], [x + 14, y + 13], [x, y + 18]], 0.75), col: L.tint, rim: 3.4 });
    if (w !== 'hood') back.push({ path: (c2) => smooth(c2, [[x - 12, y + 12], [x - 18.5, y + 2], [x - 16.5, y - 11], [x - 6, y - 18.5], [x + 7, y - 17], [x + 13, y - 8], [x + 4, y + 2], [x - 6, y + 14]], 0.7), col: L.hair, rim: 3 });
    group(c, L, back.concat([skin]));
    if (J.climb) { group(c, L, [{ path: oval(x, y, r + 2, r + 2), col: w === 'hood' ? L.tint : w === 'helm' ? L.metal : L.hair, rim: 3.4 }]); }
    else {
      const e = J.face, gone = e === 'gone', shut = e === 'shut' || (Math.sin(v.t * 1.1 + 2) > 0.985 && e === 'ok'), dark = tone('#2a1d24'); c.fillStyle = tone(mix(L.skin, '#e0604a', 0.4)); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(x + 0.5, y + 6, 3.4, 2, 0, 0, TAU); c.fill(); c.globalAlpha = 1;
      for (const [ex, k] of [[x + 3.6, 1], [x + 11.4, 0.74]]) {
        if (gone || shut) { c.strokeStyle = dark; c.lineWidth = 1.7; c.beginPath(); if (gone) { c.moveTo(ex - 2 * k, y - 1.5); c.lineTo(ex + 2 * k, y + 2.5); c.moveTo(ex + 2 * k, y - 1.5); c.lineTo(ex - 2 * k, y + 2.5); } else { c.moveTo(ex - 2.6 * k, y + 0.6); c.quadraticCurveTo(ex, y + 2.4, ex + 2.6 * k, y + 0.4); } c.stroke(); }
        else { c.fillStyle = dark; c.beginPath(); c.ellipse(ex, y + 0.4, 2.35 * k, 3.7, 0, 0, TAU); c.fill(); c.fillStyle = tone('#ffffff'); c.beginPath(); c.arc(ex + 0.7 * k, y - 1.2, 1.0 * k, 0, TAU); c.fill(); }
        c.strokeStyle = tone(P.shade(L.hair, 0.2)); c.lineWidth = 1.9; c.beginPath(); const down = L.foe || v.swing < 0.2 ? 2 : 0; c.moveTo(ex - 3.2 * k, y - 5.6 - (shut ? 1 : 0)); c.quadraticCurveTo(ex, y - 7 + down * 0.5, ex + 3.2 * k, y - 5.8 + down); c.stroke();
      }
      c.strokeStyle = tone(P.shade(L.skin, 0.5)); c.lineWidth = 1.2; c.beginPath(); if (v.swing < 0.2 || e === 'shut') c.ellipse(x + 8, y + 7.6, 1.8, 2, 0, 0, TAU); else { c.moveTo(x + 5.4, y + 7); c.quadraticCurveTo(x + 8, y + 8.4, x + 10.4, y + 6.8); } c.stroke();
    }
    if (J.climb) return;
    if (w === 'hood') over.push({ path: (c2) => { smooth(c2, [[x - 14, y + 13], [x - 21, y + 1], [x - 17, y - 15], [x - 3, y - 22.5], [x + 12, y - 18.5], [x + 17.5, y - 8], [x + 14, y - 9.4], [x + 5, y - 11.5], [x - 4, y - 7], [x - 7, y + 3], [x - 4, y + 13], [x - 6, y + 17]], 0.62); }, col: L.tint, rim: 3.2 });
    if (w === 'hair') over.push({ path: (c2) => smooth(c2, [[x - 15.5, y + 4], [x - 17, y - 9], [x - 6, y - 19.5], [x + 8, y - 18], [x + 16.5, y - 8], [x + 12, y - 7.5], [x + 9, y - 11], [x + 5, y - 6], [x + 0, y - 10], [x - 5, y - 3], [x - 7, y + 5], [x - 11, y + 9]], 0.6), col: L.hair, rim: 3 });
    if (w === 'hat') over.push({ path: (c2) => smooth(c2, [[x - 23, y - 7], [x - 10, y - 11.5], [x + 10, y - 11.5], [x + 24, y - 6], [x + 10, y - 5.4], [x - 8, y - 5]], 0.7), col: L.tint, rim: 2 }, { path: (c2) => smooth(c2, [[x - 12, y - 9], [x - 11, y - 21], [x - 3, y - 25], [x + 5, y - 23], [x + 11, y - 24], [x + 13, y - 10], [x, y - 8]], 0.5), col: L.tint, rim: 3 });
    if (w === 'cap') over.push({ path: (c2) => smooth(c2, [[x - 16, y - 4], [x - 16, y - 14], [x - 4, y - 21], [x + 10, y - 18], [x + 16, y - 8], [x + 23, y - 6], [x + 14, y - 4.4], [x, y - 6.5]], 0.6), col: L.tint, rim: 3 });
    if (w === 'helm') over.push({ path: (c2) => { smooth(c2, [[x - 17, y + 3], [x - 17, y - 9], [x - 8, y - 19], [x + 2, y - 23], [x + 11, y - 17], [x + 17, y - 6], [x + 15.5, y - 3.6], [x - 2, y - 5.2], [x - 9, y + 4]], 0.6); }, col: L.metal, rim: 3 }, { path: (c2) => { c2.moveTo(x + 7, y - 6); c2.lineTo(x + 10.4, y - 6); c2.lineTo(x + 10, y + 4); c2.lineTo(x + 7.6, y + 4); c2.closePath(); }, col: L.metal, flat: true });
    if (over.length) group(c, L, over, 4.4);
  }

  function cape(c, L, who, dt) {             /* points on a chain in the world, each held at its length to the one above */
    const f = who.fig, s = Rig.S * who.scale, d = who.face, top = f.neck, n = 5, len = 7.4 * s; if (!f.cape) f.cape = Array.from({ length: n }, (_, i) => ({ x: top[0] - d * i * 0.6, y: top[1] + i * len, vx: 0, vy: 0 }));
    const k = f.cape; if (Math.abs(k[0].x - top[0]) + Math.abs(k[0].y - top[1]) > 40) k.forEach((p, i) => { p.x = top[0]; p.y = top[1] + i * len; p.vx = p.vy = 0; }); k[0].x = top[0]; k[0].y = top[1]; const q = Math.min(dt, 0.033), slow = Math.exp(-5.5 * q);
    for (let i = 1; i < n; i++) { const p = k[i], ox = p.x, oy = p.y; p.vx = p.vx * slow + (-d * 26 + Math.sin(f.t * 5.2 + i * 0.9 + who.x * 0.05) * (18 + Math.abs(who.vx || 0) * 0.9)) * q; p.vy = p.vy * slow + 330 * q; p.x += p.vx * q; p.y += p.vy * q; const a = k[i - 1], dx = p.x - a.x, dy = p.y - a.y, L2 = Math.hypot(dx, dy) || 1; p.x = a.x + dx / L2 * len; p.y = a.y + dy / L2 * len; const back = (p.x - (top[0] - d * (0.7 + i * 0.35))) * d; if (back > 0) p.x -= d * back; if (p.y > who.y - 1.2) p.y = who.y - 1.2; if (q > 0) { p.vx = (p.x - ox) / q; p.vy = (p.y - oy) / q; } }
    const pts = [], w = (i) => (5.4 + i * 1.5) * s; for (let i = 0; i < n; i++) { const a = k[Math.max(0, i - 1)], b = k[Math.min(n - 1, i + 1)], nx = -(b.y - a.y), ny = b.x - a.x, m = Math.hypot(nx, ny) || 1; pts.push([k[i].x + nx / m * w(i), k[i].y + ny / m * w(i)]); pts.unshift([k[i].x - nx / m * w(i), k[i].y - ny / m * w(i)]); }
    c.beginPath(); smooth(c, pts, 0.8); c.lineWidth = 5 * s; c.strokeStyle = tone(L.ink); c.lineJoin = 'round'; c.stroke(); c.fillStyle = tone(P.shade(L.tint, 0.2)); c.fill(); c.save(); c.clip(); c.strokeStyle = tone(P.shade(L.tint, 0.42)); c.lineWidth = 3 * s; for (const o of [-0.35, 0.4]) { c.beginPath(); k.forEach((p, i) => { const x = p.x + o * w(i); if (i) c.lineTo(x, p.y); else c.moveTo(x, p.y); }); c.stroke(); } c.restore();
  }

  function draw(c, P0, who, v, dt) {
    P = P0; const f = who.fig, L = who.look, s = Rig.S * who.scale; f.t = (f.t || 0) + dt; tone = who.flash > 0 ? (q) => mix(q, '#ffffff', who.flash) : (q) => q; L.lit = P.side * who.face;
    let J = Rig.pose(Object.assign({ arm: L.weapon }, v)); if (f.key !== J.key) { f.from = f.last; f.key = J.key; f.since = 0; } f.since += dt; const quick = J.key.includes('blow') ? 0.03 : 0.085; if (f.from && f.since < quick) { const key = J.key; J = Rig.lerp(f.from, J, Rig.soft(f.since / quick)); J.key = key; } f.last = J;
    const lean = J.tilt, spin = (p) => { const dx = p[0] - J.hip[0], dy = p[1] - J.hip[1]; return [J.hip[0] + dx * Math.cos(lean) - dy * Math.sin(lean), J.hip[1] + dx * Math.sin(lean) + dy * Math.cos(lean)]; };
    const K = Object.assign({}, J); for (const k of ['neck', 'shF', 'elF', 'hF', 'shB', 'elB', 'hB']) K[k] = spin(J[k]); const hd = spin(J.head); K.head = [hd[0] - lean * 5, hd[1]]; K.arm = J.arm + lean * 0.5;
    f.neck = J.lie ? null : [who.x + who.face * (K.neck[0] - 6) * s, who.y + (K.neck[1] + 3) * s]; if (f.neck && L.wear === 'hood' && !J.climb) cape(c, L, who, dt);
    c.save(); c.translate(who.x, who.y + (J.lie ? 1 : 0)); c.scale(who.face * s, s); if (J.lie) { c.translate(-6 * Math.sin(-J.lie), 0); c.rotate(J.lie); }
    const arm = (sh, el, h, far) => [{ path: limb(sh, el, h, 5.6, 4.9, 4.2), col: L.wear === 'helm' ? L.tint : L.under, far: far, rim: 2 }, glove(h, L.skin, far)], leg = (hp, kn, ft, far) => ({ path: limb(hp, kn, [ft[0], ft[1] - 1], 6.8, 5.6, 4.4), col: L.legs, far: far, rim: 2.2 });
    group(c, L, arm(K.shB, K.elB, K.hB, true).concat([boot(K.footB, K.toeB, L.boot, true), leg(K.hipB, K.kneeB, K.footB, true)]));
    group(c, L, [boot(K.footF, K.toeF, L.boot), leg(K.hipF, K.kneeF, K.footF)]);
    const n = K.neck, h = K.hip, sway = J.key === 'run' ? Math.sin(v.dist / Rig.STRIDE * TAU) * 2.4 : 0; group(c, L, [{ path: (q) => smooth(q, [[n[0] - 10, n[1] + 2], [n[0] + 1, n[1] - 3], [n[0] + 11, n[1] + 3], [h[0] + 11, h[1] - 7], [h[0] + 14 + sway, h[1] + 8], [h[0] + 1 + sway, h[1] + 10.5], [h[0] - 13 + sway, h[1] + 8], [h[0] - 10, h[1] - 8]], 0.62), col: L.tint, rim: 3.4 }]);
    c.fillStyle = tone(L.belt); c.beginPath(); turned([h[0], h[1] - 4], lean, [[-11, -2.4], [11.4, -2.2], [11.8, 2], [-11.2, 2.2]], 0)(c); c.fill(); c.fillStyle = tone('#d9b25a'); c.beginPath(); c.arc(h[0] + 6, h[1] - 4 + lean * 5, 2.3, 0, TAU); c.fill();
    trail(c, L, v); head(c, L, K, v); if (J.key !== 'climb') held(c, L, K, v); group(c, L, arm(K.shF, K.elF, K.hF, false)); c.restore(); tone = (q) => q;
  }
  return { look: look, draw: draw, smooth: smooth, limb: limb };
})();
