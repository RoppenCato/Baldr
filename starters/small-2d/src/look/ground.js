// The ground seen from above: patches of two greens that run into one another, light and shade over them, grass and stones by the thousand. It is
// painted in squares of 160 units, each once, and kept; so nobody ever sees a square, only its paint.
import { TAU, fbm, noise } from '../base/ease.js';
import { spot } from '../base/rng.js';
import { mix, rgb, see } from './colour.js';
import { canvas, crisp, drawn, path, round, solid } from './ink.js';
const SIDE = 160, N = 27;
export class Ground {
  // over(ctx, x0, y0, side): what is laid on the bare ground before the grass (a road, a path); free(x, y): may something grow here
  constructor(L, seed, { over, free, keep = 90 } = {}) { this.L = L; this.seed = seed; this.over = over; this.free = free; this.keep = keep; this.tiles = new Map(); this.k = 0; this.wait = 0; }
  paint(cx, cy) {
    const L = this.L, s = this.seed, k = Math.min(3, crisp.k), c = canvas(SIDE * k, SIDE * k), g = c.getContext('2d'), small = canvas(N + 2, N + 2), q = small.getContext('2d'), im = q.createImageData(N + 2, N + 2), [a, b, h] = L.ground.map(rgb), sh = rgb(L.shadow), x0 = cx * SIDE, y0 = cy * SIDE, d = SIDE / N;
    for (let j = 0; j < N + 2; j++) for (let i = 0; i < N + 2; i++) {
      const X = x0 + (i - 0.5) * d, Y = y0 + (j - 0.5) * d, x = X * 0.84 - Y * 0.54, y = X * 0.54 + Y * 0.84, n = fbm(x * 0.011, y * 0.011, s), m = Math.min(1, Math.max(0, (n - 0.42) * 5)), l = Math.max(0, fbm(x * 0.006 + 9, y * 0.006, s + 3) - 0.5) * 1.5, u = Math.max(0, 0.42 - fbm(x * 0.008, y * 0.008, s + 5)) * 0.7, o = (j * (N + 2) + i) * 4;
      for (let e = 0; e < 3; e++) { let v = a[e] + (b[e] - a[e]) * m; v += (h[e] - v) * l; v += (sh[e] - v) * u; im.data[o + e] = v; }
      im.data[o + 3] = 255;
    }
    q.putImageData(im, 0, 0); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.scale(k, k);
    g.drawImage(small, 0.5, 0.5, N + 1, N + 1, d * 0, d * 0, SIDE + d, SIDE + d);
    g.save(); g.translate(-x0, -y0); g.lineCap = 'round';
    this.over?.(g, x0, y0, SIDE);
    // what grows: every square asks for its neighbours' too, so nothing is cut at an edge
    const step = 15, low = L.low;
    for (let y = Math.floor(y0 / step) - 2; y * step < y0 + SIDE + step * 2; y++) for (let x = Math.floor(x0 / step) - 2; x * step < x0 + SIDE + step * 2; x++) {
      const r = spot(x, y, s), px = x * step + spot(x, y, s + 1) * step, py = y * step + spot(x, y, s + 2) * step, thick = noise(px * 0.02, py * 0.02, s + 9);
      if (r > 0.22 + thick * 0.5 || (this.free && !this.free(px, py))) continue;
      DRAW[low[Math.floor(spot(x, y, s + 4) * low.length)]]?.(g, px, py, L, spot(x, y, s + 5));
    }
    g.restore();
    return c;
  }
  // Those in sight are painted at once, those round about one at a time while there is nothing else to paint
  draw(ctx, view, camX, camY) {
    if (this.k !== crisp.k) { this.tiles.clear(); this.k = crisp.k; }
    const a = Math.floor(camX / SIDE), b = Math.floor(camY / SIDE), c = Math.floor((camX + view.w) / SIDE), d = Math.floor((camY + view.h) / SIDE);
    ctx.fillStyle = this.L.ground[0]; ctx.fillRect(camX, camY, view.w, view.h);
    let left = this.wait > 0 ? 0 : 1; this.wait = left ? 4 : this.wait - 1;
    const need = (x, y, seen) => { const key = x + ',' + y; let t = this.tiles.get(key); if (!t && (seen || left > 0)) { t = this.paint(x, y); left = 0; } if (t) { this.tiles.delete(key); this.tiles.set(key, t); } return t; };
    for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) { const t = need(x, y, true); if (t) ctx.drawImage(t, x * SIDE, y * SIDE, SIDE + 0.4, SIDE + 0.4); }
    for (let y = b - 1; y <= d + 1 && left > 0; y++) for (let x = a - 1; x <= c + 1 && left > 0; x++) if (!this.tiles.has(x + ',' + y)) need(x, y, false);
    while (this.tiles.size > Math.max(this.keep, (c - a + 3) * (d - b + 3))) this.tiles.delete(this.tiles.keys().next().value);
  }
}
const stroke = (g, x, y, col, w, d) => { g.strokeStyle = col; g.lineWidth = w; g.translate(x, y); g.stroke(drawn(d)); g.translate(-x, -y); }; // d lies about 0, 0: the same few shapes everywhere
const some = (r) => Math.round(r * 8) / 8; // of nine sizes
const dot = (g, x, y, rx, ry, col, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, TAU); g.fill(); };
export const DRAW = { // the small things about the feet
  tuft: (g, x, y, L, r) => { const h = 4 + some(r) * 4.5; stroke(g, x, y, L.shade(L.ground[1], 0.34), 1.5, `M-2.4 0 Q-3 ${-h * 0.5} -4.4 ${-h * 0.8} M2.2 0 Q2.6 ${-h * 0.5} 4.2 ${-h * 0.75}`); stroke(g, x, y, L.glow(L.ground[2], 0.12), 1.4, `M0 0.4 Q0.2 ${-h * 0.6} 0.6 ${-h}`); },
  fern: (g, x, y, L, r) => { const c = L.shade(L.leaf[0], 0.1), h = 8 + some(r) * 4; for (const a of [-0.9, -0.3, 0.4, 1]) stroke(g, x, y, c, 1.9, `M0 0 Q${a * 4} ${-h * 0.8} ${a * 9} ${-h * 0.55}`); },
  flower: (g, x, y, L, r) => { const c = L.on([L.accent, '#fff6e2', '#f7cf55', '#e889b4'][Math.floor(r * 4)]); dot(g, x + 0.8, y + 1.2, 2.6, 1.6, see(L.shadow, 0.25)); for (let i = 0; i < 5; i++) dot(g, x + Math.cos(i * 1.257 + r) * 1.75, y + Math.sin(i * 1.257 + r) * 1.5, 1.35, 1.2, c); dot(g, x, y, 1.05, 0.95, L.on(r > 0.5 ? '#f3b53a' : '#fff0c0')); },
  pebble: (g, x, y, L, r) => { const w = 2 + r * 2.6; dot(g, x + 1, y + 1.2, w * 1.1, w * 0.7, see(L.shadow, 0.3)); dot(g, x, y, w, w * 0.68, L.shade(L.stone, 0.22)); dot(g, x - w * 0.2, y - w * 0.2, w * 0.7, w * 0.42, L.glow(L.stone, 0.3)); },
  dry: (g, x, y, L, r) => { const c = L.shade(L.earth[0], 0.2); for (const a of [-1, -0.4, 0.3, 0.9]) stroke(g, x, y, c, 1.1, `M0 0 L${a * 5} ${-6 - some(r) * 3 + Math.abs(a) * 2}`); },
  bone: (g, x, y, L, r) => { if (r > 0.3) return; const c = L.on('#efe6d0'); stroke(g, x, y, see(L.shadow, 0.3), 2.4, `M-3 1.4 L5 -0.6`); stroke(g, x, y, c, 2, `M-4 0 L4 -2`); dot(g, x - 4, y - 0.8, 1.5, 1.5, c); dot(g, x + 4, y - 1, 1.5, 1.5, c); },
  drift: (g, x, y, L, r) => { const w = 9 + r * 14; dot(g, x, y + 1.6, w, w * 0.26, see(L.shadow, 0.13)); dot(g, x, y, w * 0.94, w * 0.22, L.ground[2]); },
  shroom: (g, x, y, L, r) => { if (r > 0.5) return DRAW.tuft(g, x, y, L, r); dot(g, x, y, 0.9, 2, L.on('#f0e2c6')); dot(g, x, y - 1.8, 2.7, 1.8, L.on(L.accent)); dot(g, x - 0.8, y - 2.3, 0.6, 0.45, '#fff2dc'); },
  crack: (g, x, y, L, r) => { if (r > 0.6) return; const q = some(r); stroke(g, x, y, see(L.shadow, 0.35), 1.1, `M0 0 l${5 + q * 5} ${2 - q * 5} l3 ${4 * q + 2} l5 ${-2 * q}`); },
  leaf: (g, x, y, L, r) => { if (r > 0.4) return; dot(g, x, y, 2.6, 1.4, L.on(['#d98a3a', '#c9b24a', '#b85a3a'][Math.floor(r * 7)]), r * 9); },
  shaving: (g, x, y, L, r) => { if (r < 0.5) stroke(g, x, y, L.glow(L.ground[0], 0.45), 1.6, `M0 0 q3 -4 6 -1 q1 3 -2 3`); },
  nail: (g, x, y, L, r) => { if (r < 0.3) stroke(g, x, y, L.shade('#b9bfc8', 0.1), 1.2, `M0 0 l4 2 M-0.7 -0.9 l1 2`); },
  shell: (g, x, y, L, r) => { if (r > 0.4) return; dot(g, x + 0.8, y + 1, 3, 2, see(L.shadow, 0.25)); dot(g, x, y, 2.9, 2.2, L.on('#f7c9ae')); stroke(g, x, y, L.on('#d98f76'), 0.8, `M0 2 l-1.6 -3.4 M0 2 l0 -4 M0 2 l1.6 -3.4`); },
  weed: (g, x, y, L, r) => { const h = 8 + some(r) * 7; for (const a of [-1, 0, 1]) stroke(g, x, y, L.leaf[a ? 1 : 0], 2, `M${a * 2} 0 q${a * 4 - 3} ${-h * 0.5} ${a * 2} ${-h}`); },
  crater: (g, x, y, L, r) => { if (r > 0.35) return; const w = 7 + r * 26; dot(g, x, y, w, w * 0.6, see(L.shadow, 0.24)); dot(g, x + 1, y + w * 0.1, w * 0.82, w * 0.46, L.ground[1]); g.strokeStyle = see(L.lit, 0.4); g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, w, w * 0.6, 0, 0.3, 2.6); g.stroke(); },
};
// Shadows of clouds that go over the land, for a place under an open sky
export function cloudShade(ctx, view, camX, camY, L, t) {
  if (L.indoor || L.under || L.stars) return;
  for (let i = 0; i < 4; i++) { const w = view.w + 700, h = view.h + 500, x = ((spot(i, 31) * w + t * 13 - camX * 1) % w + w) % w - 350 + camX, y = ((spot(i, 32) * h + t * 4 - camY) % h + h) % h - 250 + camY, r = 150 + spot(i, 33) * 90, g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, see(L.shadow, 0.17)); g.addColorStop(0.55, see(L.shadow, 0.13)); g.addColorStop(1, see(L.shadow, 0)); ctx.save(); ctx.translate(0, y * 0.28); ctx.scale(1, 0.72); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
}
// Laid floors: boards, flagstones, setts. For `over` of a Ground: nothing happens where the place has grass or sand.
export function laid(g, x0, y0, side, L) {
  if (L.top === 'planks') { const h = 21; for (let y = Math.floor(y0 / h) - 1; y * h < y0 + side; y++) { let x = Math.floor(x0 / 150) * 150 - 150 - spot(y, 1, 5) * 90; while (x < x0 + side + 20) { const w = 70 + spot(x | 0, y, 6) * 95, k = spot(x | 0, y, 7); g.fillStyle = see(k > 0.5 ? L.shadow : L.lit, k > 0.5 ? (k - 0.5) * 0.36 : (0.5 - k) * 0.24); g.fillRect(x, y * h, w, h); g.fillStyle = see(L.shadow, 0.34); g.fillRect(x, y * h + h - 1.5, w, 1.5); g.fillRect(x + w - 1.3, y * h, 1.3, h); g.fillStyle = see(L.lit, 0.16); g.fillRect(x, y * h, w, 1.2); g.fillStyle = see(L.shadow, 0.4); for (const q of [3.5, w - 5]) { g.beginPath(); g.arc(x + q, y * h + h / 2, 0.9, 0, TAU); g.fill(); } g.strokeStyle = see(L.shadow, 0.1); g.lineWidth = 0.9; g.beginPath(); g.moveTo(x + 8, y * h + 7 + k * 5); g.quadraticCurveTo(x + w / 2, y * h + 4 + k * 10, x + w - 8, y * h + 8 + k * 4); g.stroke(); x += w; } } return; }
  const big = L.top === 'stone', w = big ? 40 : 21, h = big ? 34 : 14; if (!big && L.top !== 'paving') return;
  for (let y = Math.floor(y0 / h) - 1; y * h < y0 + side; y++) for (let x = Math.floor(x0 / w) - 2; x * w < x0 + side; x++) { const X = x * w + (y & 1 ? w / 2 : 0), Y = y * h, k = spot(x, y, 11), e = big ? 1.4 : 0.9; g.fillStyle = see(L.shadow, 0.3); g.beginPath(); g.roundRect(X + e, Y + e, w - e * 2 + 0.6, h - e * 2 + 0.9, big ? 4 : 3.4); g.fill(); g.fillStyle = k > 0.5 ? see(L.shadow, (k - 0.5) * 0.2) : see(L.lit, (0.5 - k) * 0.3); const c = L.ground[k > 0.72 ? 1 : 0]; g.save(); g.fillStyle = c; g.beginPath(); g.roundRect(X + e, Y + e, w - e * 2, h - e * 2, big ? 4 : 3.4); g.fill(); g.restore(); g.beginPath(); g.roundRect(X + e, Y + e, w - e * 2, h - e * 2, big ? 4 : 3.4); g.fill(); g.strokeStyle = see(L.lit, 0.22); g.lineWidth = 1; g.beginPath(); g.moveTo(X + 5, Y + e + 1); g.lineTo(X + w - 5, Y + e + 1); g.stroke(); }
}
// The land seen from the side: what lies on top of it from x0 to x1 at the height y, as the place has it (grass that hangs over the edge, snow, boards, slabs).
export const SOFT = { grass: 1, moss: 1, snow: 1, sand: 1 };
export function cap(g, L, x0, x1, y, s, top) { // what lies on the land: grass that hangs over the edge, snow, planks, slabs
  const c = L.ground[0], w = x1 - x0, deep = { grass: 10, moss: 10, snow: 13, sand: 9 }[top] ?? 9, a = x0 + 1.5, b = x1 - 1.5;
  if (SOFT[top]) {
    const p = path((q) => { q.moveTo(a, y + 4); q.quadraticCurveTo(a, y - 1.5, a + 6, y - 1.8); for (let x = a + 6; x < b - 6; x += 12) { const e = Math.min(x + 12, b - 6); q.quadraticCurveTo((x + e) / 2, y - 2.2 - spot(x | 0, y, s) * 1.8, e, y - 1.6); } q.quadraticCurveTo(b, y - 1.5, b, y + 4); let x = b; q.lineTo(b, y + deep); while (x > a + 2) { const n = 7 + spot(x | 0, y, s + 1) * 9, e = Math.max(a, x - n), d = deep + (spot(x | 0, y, s + 2) - 0.2) * (top === 'sand' ? 4 : 9); q.quadraticCurveTo(x - n * 0.15, y + d + 3, (x + e) / 2, y + d); q.quadraticCurveTo(e + n * 0.1, y + d - 1, e, y + deep - 3); x = e; } q.closePath(); });
    g.save(); g.translate(0, 3); g.fillStyle = see(L.shadow, 0.28); g.fill(p); g.restore(); g.fillStyle = L.shade(c, 0.2); g.fill(p); g.save(); g.clip(p); g.fillStyle = c; g.fillRect(x0, y - 6, w, deep + 2); g.fillStyle = L.glow(L.ground[2], 0.2); g.fillRect(x0, y - 6, w, 7.6); g.restore(); g.strokeStyle = L.ink; g.lineWidth = 1.9; g.lineJoin = 'round'; g.stroke(p);
  } else {
    const n = Math.max(1, Math.round(w / (top === 'planks' ? 26 : 34))), d = w / n; for (let i = 0; i < n; i++) solid(g, path((q) => round(q, x0 + i * d + 0.6, y - 1, d - 1.2, 11 + spot(i, y, s) * 1.6, top === 'planks' ? 1.6 : 3)), mix(c, L.ground[1], spot(i + x0, y, s) * 0.7), 10, L, { line: 1.7, depth: 0.22 });
  }
}
