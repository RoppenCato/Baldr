// Colours. Shade goes towards the place's cool shadow and light towards its warm light, never towards plain black and white: that is what makes
// one picture of many things.
import { clamp } from '../base/ease.js';
const seen = new Map();
export function rgb(c) {
  if (Array.isArray(c)) return c;
  let v = seen.get(c);
  if (!v) {
    let h = String(c).replace('#', '');
    if (h.length === 3) h = h.replace(/./g, '$&$&');
    const n = parseInt(h, 16);
    v = /^[0-9a-f]{6}$/i.test(h) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [200, 80, 200]; // a colour nobody can read shows as pink
    seen.set(c, v);
  }
  return v;
}
export const isColour = (c) => typeof c === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(c);
export const hex = (v) => '#' + v.map((n) => Math.round(clamp(n, 0, 255)).toString(16).padStart(2, '0')).join('');
const mixed = new Map();
export function mix(a, b, k) {
  const key = a + b + k.toFixed(2);
  let v = mixed.get(key);
  if (!v) { const p = rgb(a), q = rgb(b); v = hex(p.map((n, i) => n + (q[i] - n) * k)); if (mixed.size > 4000) mixed.clear(); mixed.set(key, v); }
  return v;
}
export const times = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((n, i) => n * q[i] / 255)); }; // as light of the colour b falls on a
export const see = (c, a) => { const p = rgb(c); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
export const bright = (c) => { const p = rgb(c); return (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 255; };
