// What stands about: trees, rocks, crates. Each is drawn once in a few variants and kept; crowns sway a little in the wind. The foot of a prop is at
// x, y. prop(ctx, name, x, y, k, L, { t, v, cast }): k its size (1: a tree is about 84 units high), v which variant, cast: with its shadow.
// To add one: a row in MAKE. tall and wide: the room it needs; foot: how wide its shadow is; sway: its crown moves (drawn as a second picture).
import { TAU } from '../base/ease.js';
import { spot } from '../base/rng.js';
import { heap, kept, path, put, round, shadow, solid } from './ink.js';
import { mix, see } from './colour.js';

const poly = (...n) => path((p) => { p.moveTo(n[0], n[1]); for (let i = 2; i < n.length; i += 2) p.lineTo(n[i], n[i + 1]); p.closePath(); });
const line = (c, d, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(new Path2D(d)); };
function trunk(c, L, h, w, v) { solid(c, new Path2D(`M${-w} 0 Q${-w * 0.5} ${-h * 0.4} ${-w * 0.6} ${-h} L${w * 0.6} ${-h} Q${w * 0.55} ${-h * 0.4} ${w * 1.1} 0 Q0 ${w * 0.7} ${-w} 0Z`), L.trunk, w * 1.5, L, { line: 1.8 }); line(c, `M${-w * 0.15} ${-h * 0.8} Q${w * 0.1} ${-h * 0.5} ${-w * 0.1} ${-h * 0.2}`, L.shade(L.trunk, 0.45), 1.1); }
function flecks(c, n, w, h, y, col, s) { c.fillStyle = col; for (let i = 0; i < n; i++) { const a = spot(i, 3, s) * TAU, d = Math.sqrt(spot(i, 5, s)); c.beginPath(); c.ellipse(Math.cos(a) * d * w, y + Math.sin(a) * d * h, 2.6, 1.5, a, 0, TAU); c.fill(); } }
function pine(c, L, v, snow) {
  const n = 4, col = L.leaf[v % 2];
  for (let i = 0; i < n; i++) {
    const y = -14 - i * 16, w = 25 - i * 5.4, h = 27 - i * 1.5, j = (spot(i, v, 4) - 0.5) * 3;
    const p = path((q) => { q.moveTo(j, y - h); q.quadraticCurveTo(w * 0.35, y - h * 0.4, w, y); for (let k = 1; k <= 6; k++) { const x = w - (k * w * 2) / 6; q.quadraticCurveTo(x + w / 6, y + (k % 2 ? 7 : 4), x, y + (k % 2 ? 1 : 0)); } q.quadraticCurveTo(-w * 0.35, y - h * 0.4, j, y - h); });
    solid(c, p, mix(col, L.lit, i * 0.06), 20, L, { line: 1.8, depth: 0.3 });
    if (snow) { c.save(); c.clip(p); const s = path((q) => { q.moveTo(j, y - h - 4); q.quadraticCurveTo(w * 0.4, y - h * 0.4, w * 1.05, y - 3); q.quadraticCurveTo(w * 0.55, y - h * 0.16, w * 0.3, y - h * 0.24); q.quadraticCurveTo(0, y - h * 0.05, -w * 0.32, y - h * 0.26); q.quadraticCurveTo(-w * 0.6, y - h * 0.12, -w * 1.05, y - 3); q.quadraticCurveTo(-w * 0.4, y - h * 0.4, j, y - h - 4); }); const white = mix(L.ground[2], '#ffffff', 0.3 * L.clear); c.fillStyle = white; c.fill(s); c.fillStyle = mix(white, L.shadow, 0.2); c.beginPath(); c.moveTo(j + w * 0.1, y - h - 4); c.quadraticCurveTo(w * 0.1, y - h * 0.5, w * 0.34, y + 4); c.lineTo(w * 1.2, y + 4); c.lineTo(w * 1.2, y - h - 4); c.save(); c.clip(s); c.fill(); c.restore(); c.restore(); line(c, `M${j} ${y - h} Q${w * 0.35} ${y - h * 0.4} ${w} ${y}`, L.ink, 1.8); line(c, `M${j} ${y - h} Q${-w * 0.35} ${y - h * 0.4} ${-w} ${y}`, L.ink, 1.8); }
  }
}
const rockPath = (v) => poly(-20, 0, -23, -11 - v * 2, -12, -23 - (v % 2) * 5, 3, -27 + v * 2, 17, -19, 23, -6, 19, 1);
function rock(c, L, v, col = L.stone) { solid(c, rockPath(v), col, 22, L, { line: 1.9, depth: 0.3 }); line(c, `M-12 ${-23 - (v % 2) * 5} L-5 -12 L3 -27 M-5 -12 L-9 0 M17 -19 L9 -8`, L.shade(col, 0.34), 1.2); }
function box(c, L, w, h, d, col) { // a box seen a little from above: its front and its top
  solid(c, path((p) => round(p, -w / 2, -h, w, h, 2)), col, w / 2, L, { line: 1.8, depth: 0.12 }); solid(c, path((p) => { p.moveTo(-w / 2, -h); p.lineTo(-w / 2 + 3, -h - d); p.lineTo(w / 2 - 3, -h - d); p.lineTo(w / 2, -h); p.closePath(); }), L.glow(col, 0.35), w / 2, L, { line: 1.8, depth: 0.05 });
}
const MAKE = {
  tree: { tall: 92, wide: 80, foot: 25, sway: 1, base: (c, L, v) => trunk(c, L, 34, 6.5, v), crown: (c, L, v) => { const f = L.leaf[v % 2], b = [[0, -46, 19], [-19, -40, 14], [19, -41, 15], [-12, -58, 15], [13, -59, 14], [0, -68, 13], [-25, -51, 9 + v], [26, -53, 9]]; heap(c, b.map(([x, y, r], i) => [x + (spot(i, v) - 0.5) * 6, y + (spot(i, v, 2) - 0.5) * 5, r]), f, L, { line: 1.9, lit: 0.15 }); flecks(c, 12, 24, 17, -56, see(L.lit, 0.3), v + 1); } },
  pine: { tall: 100, wide: 60, foot: 20, sway: 0.6, base: (c, L, v) => trunk(c, L, 20, 4.5, v), crown: (c, L, v) => pine(c, L, v) },
  snowpine: { tall: 100, wide: 60, foot: 20, sway: 0.4, base: (c, L, v) => trunk(c, L, 20, 4.5, v), crown: (c, L, v) => pine(c, L, v, true) },
  bush: { tall: 40, wide: 56, foot: 22, sway: 0.5, crown: (c, L, v) => { heap(c, [[-12, -10, 11], [11, -10, 12], [0, -16, 13], [-19, -6, 7], [20, -6, 7]], L.leaf[(v + 1) % 2], L, { line: 1.8 }); if (v % 2) for (let i = 0; i < 7; i++) { c.fillStyle = L.on(L.accent); c.beginPath(); c.arc((spot(i, v) - 0.5) * 34, -6 - spot(i, v, 3) * 16, 2.1, 0, TAU); c.fill(); } } },
  rock: { tall: 40, wide: 56, foot: 24, base: (c, L, v) => { rock(c, L, v); if (v % 2) heap(c, [[-14, -1, 4], [-9, 0, 4]], L.leaf[0], L, { line: 1.2 }); } },
  snowrock: { tall: 40, wide: 56, foot: 24, base: (c, L, v) => { rock(c, L, v); c.save(); c.clip(rockPath(v)); c.fillStyle = L.ground[0]; c.fill(new Path2D('M-26 -14 Q-14 -10 -8 -16 Q0 -10 8 -17 Q16 -10 26 -15 L26 -40 L-26 -40Z')); c.restore(); c.strokeStyle = L.ink; c.lineWidth = 1.9; c.stroke(rockPath(v)); } },
  stump: { tall: 26, wide: 40, foot: 14, base: (c, L) => { trunk(c, L, 15, 11); solid(c, path((p) => p.ellipse(0, -15, 8, 3.6, 0, 0, TAU)), L.glow(L.trunk, 0.55), 8, L, { line: 1.6 }); c.strokeStyle = L.shade(L.trunk, 0.2); c.lineWidth = 0.9; c.beginPath(); c.ellipse(0, -15, 4, 1.8, 0, 0, TAU); c.stroke(); } },
  cactus: { tall: 72, wide: 50, foot: 15, base: (c, L, v) => { const f = L.leaf[0], arm = (d) => { c.lineCap = c.lineJoin = 'round'; for (const [col, w] of [[L.ink, 13.6], [f, 10]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(new Path2D(d)); } }; arm('M0 -26 L-15 -26 L-15 -42'); arm(`M0 -${18 + v * 3} L15 -${18 + v * 3} L15 -36`); solid(c, path((p) => round(p, -8, -58, 16, 59, 8)), f, 12, L, { line: 1.9 }); line(c, 'M-3 -50 L-3 -4 M3 -50 L3 -4', L.shade(f, 0.35), 1.1); if (v % 2) heap(c, [[0, -59, 4]], L.on('#ef6d8a'), L, { line: 1.4 }); } },
  palm: { tall: 92, wide: 80, foot: 18, sway: 0.8, base: (c, L) => { solid(c, new Path2D('M-6 0 Q-7 -34 2 -62 L8 -61 Q2 -32 6 0Z'), L.trunk, 9, L, { line: 1.8 }); line(c, 'M-4 -12 L4 -14 M-4 -24 L3 -27 M-2 -38 L4 -41', L.shade(L.trunk, 0.42), 1.2); }, crown: (c, L) => { for (const [a, l] of [[0.25, 34], [2.9, 34], [-0.35, 30], [3.5, 30], [-1.1, 24], [4.25, 24], [0.9, 26], [2.3, 26]]) { const x = 5 + Math.cos(a) * l, y = -62 + Math.sin(a) * l * 0.8 + 6, mx = 5 + Math.cos(a) * l * 0.55, my = -72 + Math.sin(a) * l * 0.4; solid(c, new Path2D(`M5 -64 Q${mx} ${my - 5} ${x} ${y} Q${mx} ${my + 9} 5 -58Z`), L.leaf[a > 1.5 ? 1 : 0], 11, L, { line: 1.7 }); } heap(c, [[2, -58, 4], [9, -57, 4]], L.shade(L.trunk, 0.2), L, { line: 1.4 }); } },
  crystal: { tall: 60, wide: 54, foot: 20, base: (c, L, v) => { const f = L.leaf[v % 2]; for (const [x, w, h, k] of [[-13, 7, 26, -5], [13, 6, 22, 5], [0, 9, 46, 1]]) { solid(c, poly(x - w, 0, x - w + k, -h + 8, x + k, -h, x + w + k, -h + 9, x + w, 0), f, 13, L, { line: 1.8 }); c.fillStyle = L.glow(f, 0.55); c.fill(poly(x - w + 1.5, -1, x - w + k + 1.5, -h + 9, x + k, -h + 2, x, -2)); } } },
  crate: { tall: 48, wide: 48, foot: 20, base: (c, L) => { const w = L.glow(L.trunk, 0.3); box(c, L, 34, 27, 9, w); line(c, 'M-14 -4 L14 -23 M-14 -23 L14 -4', L.shade(w, 0.34), 3); line(c, 'M-14 -4 L14 -4 M-14 -23.5 L14 -23.5', L.shade(w, 0.22), 2.4); } },
  barrel: { tall: 44, wide: 38, foot: 15, base: (c, L) => { const w = L.glow(L.trunk, 0.15); solid(c, new Path2D('M-12 -2 Q-17 -16 -12 -30 L12 -30 Q17 -16 12 -2 Q0 3 -12 -2Z'), w, 15, L, { line: 1.8 }); line(c, 'M-14 -9 Q0 -5 14 -9 M-14 -23 Q0 -19 14 -23', L.shade('#8d95a0', 0.25), 2.6); solid(c, path((p) => p.ellipse(0, -30, 12, 4.4, 0, 0, TAU)), L.glow(w, 0.4), 10, L, { line: 1.7 }); } },
  shelf: { tall: 70, wide: 60, foot: 25, base: (c, L, v) => { const w = L.trunk; box(c, L, 46, 50, 7, w); for (const y of [-46, -31, -16]) { c.fillStyle = L.shade(w, 0.6); c.fillRect(-20, y, 40, 11.5); for (let i = 0; i < 5; i++) { const h = 5 + spot(i, y, v) * 5; c.fillStyle = L.on(['#d9583f', '#e9b64a', '#5f9ea8', '#7aa35a', '#b98ac0'][Math.floor(spot(i, y, v + 4) * 5)]); c.fillRect(-18 + i * 7.6, y + 11.5 - h, 5.4, h); } } } },
  lamp: { tall: 84, wide: 40, foot: 9, light: [0, -64, 46], base: (c, L) => { line(c, 'M0 0 L0 -58', L.ink, 6); line(c, 'M0 0 L0 -58', L.shade('#59616e', 0.2), 3); solid(c, poly(-8, -58, 8, -58, 10, -72, -10, -72), L.on('#ffd98a'), 9, L, { line: 1.8 }); solid(c, poly(-12, -72, 12, -72, 0, -80), L.shade('#59616e', 0.2), 10, L, { line: 1.8 }); } },
  pillar: { tall: 70, wide: 40, foot: 17, base: (c, L) => { solid(c, path((p) => round(p, -11, -54, 22, 54, 2)), L.stone, 14, L, { line: 1.8 }); line(c, 'M-4 -48 L-4 -8 M4 -48 L4 -8', L.shade(L.stone, 0.3), 1.6); box(c, L, 30, 7, 5, L.stone); c.save(); c.translate(0, -52); box(c, L, 30, 7, 5, L.stone); c.restore(); } },
  coral: { tall: 60, wide: 60, foot: 20, sway: 0.5, crown: (c, L, v) => { const f = L.on(['#ff7f6a', '#f5a04e', '#e874a8'][v % 3]), d = 'M0 0 Q-2 -16 -14 -26 M-7 -20 Q-18 -20 -21 -34 M0 -8 Q4 -26 0 -46 M2 -22 Q14 -26 16 -42 M10 -28 Q22 -26 24 -36'; line(c, d, L.ink, 11); line(c, d, L.shade(f, 0.25), 7.6); c.save(); c.translate(-1, -1.2); line(c, d, f, 5); c.restore(); } },
  kelp: { tall: 96, wide: 50, foot: 14, sway: 2, crown: (c, L) => { for (const [x, h, k] of [[-9, 62, 1], [8, 74, 0], [0, 86, 1]]) { solid(c, new Path2D(`M${x - 3} 0 Q${x - 14} ${-h * 0.35} ${x} ${-h * 0.6} Q${x + 7} ${-h * 0.8} ${x + 2} ${-h} Q${x + 16} ${-h * 0.7} ${x + 5} ${-h * 0.45} Q${x - 3} ${-h * 0.2} ${x + 4} 0Z`), L.leaf[k], 10, L, { line: 1.7 }); } } },
  sign: { tall: 46, wide: 46, foot: 9, base: (c, L) => { const w = L.glow(L.trunk, 0.3); solid(c, path((p) => round(p, -3, -24, 6, 24, 1)), w, 5, L, { line: 1.7 }); solid(c, new Path2D('M-17 -38 L10 -38 L18 -30 L10 -22 L-17 -22Z'), w, 14, L, { line: 1.8 }); line(c, 'M-11 -32 L8 -32 M-11 -27.5 L4 -27.5', L.shade(w, 0.5), 1.8); } },
  flag: { tall: 92, wide: 60, foot: 9, base: (c, L) => { line(c, 'M0 0 L0 -78', L.ink, 7); line(c, 'M0 0 L0 -78', L.on('#f1e5cc'), 3.6); solid(c, path((p) => p.arc(0, -80, 4.4, 0, TAU)), L.on('#f4c23f'), 4, L, { line: 1.6 }); } },
  door: { tall: 78, wide: 70, foot: 24, base: (c, L, v) => { solid(c, new Path2D('M-26 0 L-26 -36 C-26 -66 26 -66 26 -36 L26 0Z'), L.stone, 26, L, { line: 2 }); const g = c.createLinearGradient(0, -54, 0, 0); g.addColorStop(0, v ? L.glow(L.lit, 0.4) : L.shade(L.trunk, 0.2)); g.addColorStop(1, v ? L.on(L.accent) : L.shade(L.trunk, 0.35)); c.fillStyle = g; const d = new Path2D('M-17 0 L-17 -34 C-17 -54 17 -54 17 -34 L17 0Z'); c.fill(d); c.strokeStyle = L.ink; c.lineWidth = 1.7; c.stroke(d); if (!v) { line(c, 'M-6 -46 L-6 0 M6 -46 L6 0', L.shade(L.trunk, 0.6), 1.4); line(c, 'M-16 -32 L16 -32 M-16 -12 L16 -12', L.shade('#8d95a0', 0.3), 3); solid(c, path((p) => p.arc(0, -22, 5, 0, TAU)), L.on('#e8b53f'), 5, L, { line: 1.5 }); } } },
  boulder: { tall: 26, wide: 40, foot: 15, base: (c, L) => { c.save(); c.scale(0.62, 0.62); rock(c, L, 1); c.restore(); } },
  tyres: { tall: 26, wide: 26, foot: 9, base: (c, L, v) => { for (let i = 0; i < 3; i++) { solid(c, path((p) => p.ellipse(0, -3 - i * 5, 8.4, 4.6, 0, 0, TAU)), i === 1 ? L.on(L.accent) : L.shade('#3c3f49', 0.15), 7, L, { line: 1.4 }); } c.fillStyle = L.ink; c.beginPath(); c.ellipse(0, -13.4, 4, 2, 0, 0, TAU); c.fill(); } },
};
export const PROPS = Object.keys(MAKE);
export const isProp = (n) => !!MAKE[n];
export const footOf = (n) => MAKE[n]?.foot ?? 16;
export const tallOf = (n) => MAKE[n]?.tall ?? 40;
export const lightOf = (n) => MAKE[n]?.light;
export function prop(ctx, name, x, y, k, L, o = {}) {
  const M = MAKE[name] ?? MAKE.rock, v = (o.v ?? 0) % 4, tint = L.leaf[0] + L.stone + L.trunk + L.ink, h = M.tall * 2;
  if (o.cast !== false) shadow(ctx, x + M.foot * 0.28 * k, y + 1, M.foot * 1.18 * k, M.foot * 0.42 * k, L, 0.3);
  if (M.base) put(ctx, kept(`prop ${name} b${v} ${tint}`, M.wide, h, (c) => M.base(c, L, v)), x, y, k);
  if (M.crown) {
    const s = kept(`prop ${name} c${v} ${tint}`, M.wide, h, (c) => M.crown(c, L, v)), a = Math.sin((o.t ?? 0) * 1.3 + x * 0.05 + y * 0.03) * 0.022 * (M.sway ?? 0) + (o.push ?? 0);
    ctx.save(); ctx.transform(1, 0, -a, 1, x + 0, y); put(ctx, s, 0, 0, k); ctx.restore();
  }
}
