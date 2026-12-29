// The one way everything is drawn: a warm dark line round the whole, a cool shade away from the light, a warm light towards it. Light comes from
// the upper left, always. The shape first, its light after, its details last.
import { TAU } from '../base/ease.js';
import { mix, see } from './colour.js';
export const LIGHT = { x: -0.5, y: -0.86 };
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };

// Pictures drawn once and kept, at the screen's own sharpness. `scale`: dots of the screen for one unit.
let store = new Map();
export const crisp = { k: 2 };
export function newScale(k) { if (Math.abs(k - crisp.k) > 0.01) { crisp.k = k; store = new Map(); } }
export function forget() { store = new Map(); }
export function kept(key, w, h, draw, k = crisp.k) { // draw(ctx) with 0, 0 in the middle of the picture
  let s = store.get(key);
  if (!s) {
    const c = canvas(w * k, h * k), x = c.getContext('2d');
    x.setTransform(k, 0, 0, k, c.width / 2, c.height / 2);
    draw(x);
    s = { c, w: c.width / k, h: c.height / k };
    store.set(key, s);
  }
  return s;
}
export function put(ctx, s, x, y, k = 1) { ctx.drawImage(s.c, x - s.w / 2 * k, y - s.h / 2 * k, s.w * k, s.h * k); }

// Paths are made once and kept: some hundred `new Path2D` in every frame give hitches that the average does not show (tools/thumb.mjs counts them).
const made = new Map();
function keepPath(key, make) { let p = made.get(key); if (!p) { if (made.size > 3000) made.delete(made.keys().next().value); made.set(key, p = make()); } return p; }
export function path(make, key) { const f = () => { const p = new Path2D(); make(p); return p; }; return key ? keepPath(key, f) : f(); } // without a key: anew each time, for a shape that changes
export const drawn = (d) => keepPath(d, () => new Path2D(d)); // from its words, 'M0 0 L9 4'
export const box = (x, y, w, h, r) => path((p) => round(p, x, y, w, h, r), `${x} ${y} ${w} ${h} ${r}`);
const outside = new WeakMap(); // all that is not the shape, for its shade and its light
function around(p, r) { let q = outside.get(p); if (!q || q.r < r) { const not = new Path2D(); not.rect(-r * 9, -r * 9, r * 18, r * 18); not.addPath(p); outside.set(p, q = { r, not }); } return q.not; }
// A shape with light and shade. r: about half its size.
export function solid(ctx, p, fill, r, L, o = {}) {
  const line = o.line ?? Math.max(1.2, r * 0.13), d = r * (o.depth ?? 0.26);
  ctx.fillStyle = fill; ctx.fill(p);
  ctx.save(); ctx.clip(p);
  const not = around(p, r);
  ctx.save(); ctx.translate(LIGHT.x * d, LIGHT.y * d); ctx.fillStyle = L.shade(fill, o.shade ?? 0.3); ctx.fill(not, 'evenodd'); ctx.restore();
  ctx.save(); ctx.translate(-LIGHT.x * d * 0.5, -LIGHT.y * d * 0.5); ctx.fillStyle = L.glow(fill, o.lit ?? 0.5); ctx.fill(not, 'evenodd'); ctx.restore();
  ctx.restore();
  if (line) { ctx.strokeStyle = o.ink ?? L.ink; ctx.lineWidth = line; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(p); }
}
export function shine(ctx, x, y, r, a = 0.75) { ctx.fillStyle = `rgba(255,255,255,${a})`; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.6, -0.7, 0, TAU); ctx.fill(); }
export function shadow(ctx, x, y, rx, ry, L, a = 0.3) { ctx.fillStyle = see(L.shadow, a); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fill(); }
export function glow(ctx, x, y, r, c, a = 0.5) { // light that lies in the air
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, see(c, a)); g.addColorStop(0.4, see(c, a * 0.35)); g.addColorStop(1, see(c, 0));
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// Many round pieces as one body with one line round it: crowns of trees, bushes, clouds, drifts. balls: [x, y, r].
export function heap(ctx, balls, fill, L, o = {}) {
  const line = o.line ?? 1.6, dot = (x, y, r) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); };
  if (line) { ctx.fillStyle = o.ink ?? L.ink; ctx.beginPath(); for (const [x, y, r] of balls) dot(x, y, r + line); ctx.fill(); }
  ctx.fillStyle = L.shade(fill, o.shade ?? 0.34); ctx.beginPath(); for (const [x, y, r] of balls) dot(x, y, r); ctx.fill();
  ctx.fillStyle = fill; ctx.beginPath(); for (const [x, y, r] of balls) dot(x + LIGHT.x * r * 0.2, y + LIGHT.y * r * 0.2, r * 0.8); ctx.fill();
  ctx.fillStyle = L.glow(fill, o.lit ?? 0.3); ctx.beginPath(); for (const [x, y, r] of balls) dot(x + LIGHT.x * r * 0.42, y + LIGHT.y * r * 0.42, r * 0.46); ctx.fill();
}
// Words with a line round them, never wider than `max`.
export function words(ctx, text, x, y, o = {}) {
  let size = o.size ?? 16;
  const font = (s) => `${o.weight ?? 800} ${s}px ${o.font}`;
  ctx.textAlign = o.align ?? 'center'; ctx.textBaseline = 'middle'; ctx.font = font(size);
  const w = ctx.measureText(text).width;
  if (o.max && w > o.max) { size *= o.max / w; ctx.font = font(size); }
  if (o.line && ctx.globalAlpha < 0.99) { // fading words fade as one picture, or their lines would show through each other
    const big = Math.max(12, Math.round(size / 4) * 4), q = kept(`${text} ${big} ${o.fill} ${o.line} ${o.font}`, (Math.min(w, o.max ?? w) * big) / size + big, big * 1.9, (g) => words(g, text, 0, 0, { ...o, size: big, wide: ((o.wide ?? size * 0.2) * big) / size, align: 'center', max: undefined })), n = size / big, mid = o.align === 'left' ? w / 2 : o.align === 'right' ? -w / 2 : 0;
    put(ctx, q, x + mid, y, n); return Math.min(w, o.max ?? w);
  }
  if (o.line) { ctx.strokeStyle = o.line; ctx.lineWidth = o.wide ?? size * 0.2; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); }
  ctx.fillStyle = o.fill ?? '#ffffff'; ctx.fillText(text, x, y);
  return Math.min(w, o.max ?? w);
}
export function lines(ctx, text, size, max, font, weight = 700, even = false) { // broken into lines no wider than max; even: all about as long
  if (even) { const n = lines(ctx, text, size, max, font, weight).length; let w = max; while (w > max * 0.4 && lines(ctx, text, size, w * 0.96, font, weight).length === n) w *= 0.96; max = w; }
  ctx.font = `${weight} ${size}px ${font}`;
  const all = [];
  let row = '';
  for (const w of String(text).split(/\s+/)) { const next = row ? row + ' ' + w : w; if (row && ctx.measureText(next).width > max) { all.push(row); row = w; } else row = next; }
  if (row) all.push(row);
  return all;
}
export function round(p, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); }
export { mix, see };
