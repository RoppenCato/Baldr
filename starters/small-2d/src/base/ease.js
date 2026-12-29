import { spot } from './rng.js';
// Sums for movement. `toward` and `turn` give the same at every frame rate: what is left shrinks `rate` times a second.
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, k) => a + (b - a) * k;
export const toward = (v, to, rate, dt) => to + (v - to) * Math.exp(-rate * dt);
export function off(a, b) { // the shortest way from the angle a to b
  const d = (b - a) % TAU;
  return d > Math.PI ? d - TAU : d < -Math.PI ? d + TAU : d;
}
export const turn = (a, to, rate, dt) => a + off(a, to) * (1 - Math.exp(-rate * dt));
export const out = (t) => { t = 1 - clamp(t); return 1 - t * t * t; };
export const smooth = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const back = (t) => { t = clamp(t) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }; // a little over, and home again
// Where a moving thing is drawn: between the last two steps of the rules. The rules keep the place before the step in px, py.
export const at = (o, k) => ({ x: o.px === undefined ? o.x : lerp(o.px, o.x, k), y: o.py === undefined ? o.y : lerp(o.py, o.y, k) });
// Smooth noise along a line and over a field, 0 to 1: hills, patches in the grass.
export function noise(x, y = 0, s = 1) {
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = smooth(x - x0), fy = smooth(y - y0);
  return lerp(lerp(spot(x0, y0, s), spot(x0 + 1, y0, s), fx), lerp(spot(x0, y0 + 1, s), spot(x0 + 1, y0 + 1, s), fx), fy);
}
export const fbm = (x, y = 0, s = 1) => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 7) * 0.3 + noise(x * 4.3, y * 4.3, s + 13) * 0.15;
