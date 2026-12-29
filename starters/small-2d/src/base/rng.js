// Chance that can be repeated. The rules draw from a seed kept in the game's own state, so the same seed and the same presses are the same
// game: a test plays it again, a fault is shown again. Only what merely looks nice (sparks, leaves) may use Math.random.
export const seed = (n) => ({ s: (n >>> 0) || 1 });
export function next(r) {
  r.s = (r.s + 0x6d2b79f5) >>> 0;
  let t = r.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const range = (r, a, b) => a + (b - a) * next(r);
export const int = (r, a, b) => a + Math.floor(next(r) * (b - a + 1)); // both ends included
export const pick = (r, list) => list[Math.floor(next(r) * list.length)];
export const chance = (r, p) => next(r) < p;
export function shuffle(r, list) {
  for (let i = list.length - 1; i > 0; i--) { const j = int(r, 0, i); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
}
// One row out of a list, by its `often` (1 when it says nothing).
export function byOften(r, rows) {
  let sum = 0;
  for (const x of rows) sum += x.often ?? 1;
  let at = next(r) * sum;
  for (const x of rows) { at -= x.often ?? 1; if (at < 0) return x; }
  return rows[rows.length - 1];
}
// The same number for the same place, always: for what is strewn about the ground.
export function spot(x, y, s = 1) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
