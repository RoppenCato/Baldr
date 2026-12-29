// Small sums the rules and the picture share. Pure: the same numbers in give the same numbers out, on every computer.
export const TAU = Math.PI * 2;
export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u); };
/** Eased toward b at the rate k a second, the same at any length of step. */
export const toward = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
/** An angle between -PI and PI. */
export const wrap = (a) => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
export const turnTo = (a, b, k, dt) => wrap(a + wrap(b - a) * (1 - Math.exp(-k * dt)));

/** Chance that can be played again: seeded(7)() is the same row of numbers each time. */
export function seeded(seed) {
  let a = (Math.imul(seed | 0, 2654435761) ^ 0x9e3779b9) >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return next;
}
/** One number between 0 and 1 for a place, always the same. */
export const speck = (x, z, seed = 0) => {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
/** Soft hills of chance, -1 to 1, one hill about 1 wide. */
export function noise(x, z, seed = 0) {
  const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j;
  const g = (a, b) => { const t = speck(i + a, j + b, seed) * TAU; return Math.cos(t) * (u - a) + Math.sin(t) * (v - b); };
  const s = u * u * u * (u * (u * 6 - 15) + 10), t = v * v * v * (v * (v * 6 - 15) + 10);
  return lerp(lerp(g(0, 0), g(1, 0), s), lerp(g(0, 1), g(1, 1), s), t) * 1.5;
}
export function fbm(x, z, seed = 0, n = 4) {
  let s = 0, a = 0.5; for (let k = 0; k < n; k++) { s += a * noise(x, z, seed + k * 17); x = x * 2.03 + 11.3; z = z * 2.03 - 7.1; a *= 0.5; } return s;
}
