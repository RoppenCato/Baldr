// A car seen from above and a little from behind the lens: its slices are laid over one another, each a little higher on the screen, so that it has
// a body when it turns. car(ctx, x, y, L, { a (where it points), kind, tint, long, steer, brake, lean, stripe, lights })
import { TAU } from '../base/ease.js';
import { see } from './colour.js';
import { glow } from './ink.js';
const KINDS = { // half the width; the nose; the cabin from, to and its height; the body's height; what lies on the bed
  car: { w: 10, nose: 9, cab: [-15, 7], up: 10, body: 7 }, sport: { w: 10.5, nose: 11, cab: [-14, 3], up: 7.5, body: 5.5, wing: true }, van: { w: 10.6, nose: 5, cab: [-22, 13], up: 16, body: 8 },
  pickup: { w: 10.4, nose: 8, cab: [-6, 8], up: 11, body: 8, bed: true }, kart: { w: 9, nose: 6, cab: null, up: 4, body: 4, rider: true }, truck: { w: 11.5, nose: 3, cab: [8, 20], up: 15, body: 9, load: true },
};
export const CARS = Object.keys(KINDS);
const hull = (c, l, r, w, n, t = 4) => { c.beginPath(); c.moveTo(l + t, -w); c.lineTo(r - n, -w); c.bezierCurveTo(r - n * 0.3, -w, r, -w + 2.5, r, -w + 6); c.lineTo(r, w - 6); c.bezierCurveTo(r, w - 2.5, r - n * 0.3, w, r - n, w); c.lineTo(l + t, w); c.quadraticCurveTo(l, w, l, w - t); c.lineTo(l, -w + t); c.quadraticCurveTo(l, -w, l + t, -w); c.closePath(); };
export function car(ctx, x, y, L, o = {}) {
  const K = KINDS[o.kind] ?? KINDS.car, k = (o.long ?? 48) / 48, c = L.on(o.tint || '#e2523a'), dark = L.shade(c, 0.36), top = L.glow(c, 0.28), ink = L.ink, glass = L.shade('#33445c', 0.2), a = o.a ?? 0, at = (h, draw) => { ctx.save(); ctx.translate(0, -h * 0.9); ctx.rotate(a); draw(); ctx.restore(); };
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.save(); ctx.translate(4, 5); ctx.rotate(a); hull(ctx, -25, 25, K.w + 1, K.nose); ctx.fillStyle = see(L.shadow, 0.34); ctx.fill(); ctx.restore();
  if (o.lights) at(3, () => { for (const s of [-1, 1]) { const g = ctx.createRadialGradient(24, s * 6, 2, 60, s * 9, 70); g.addColorStop(0, see('#fff1c0', 0.5 * o.lights)); g.addColorStop(1, see('#fff1c0', 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(23, s * 6); ctx.lineTo(128, s * 6 - 34); ctx.lineTo(128, s * 6 + 34); ctx.fill(); } });
  at(0, () => { for (const [wx, s] of [[14.5, -1], [14.5, 1], [-14.5, -1], [-14.5, 1]]) { ctx.save(); ctx.translate(wx, s * (K.w - 0.4)); if (wx > 0) ctx.rotate((o.steer ?? 0) * 0.5); ctx.fillStyle = L.shade('#26262d', 0.2); ctx.beginPath(); ctx.roundRect(-5.6, -3.3, 11.2, 6.6, 2); ctx.fill(); ctx.restore(); } });
  const lean = (o.lean ?? 0) * 1.3;
  for (let h = 1.5; h <= K.body; h += 1.4) at(h, () => { hull(ctx, -24.4, 24.4, K.w + 0.9, K.nose); ctx.fillStyle = ink; ctx.fill(); }); // the line round it
  for (let h = 1.5; h < K.body; h += 1.4) at(h, () => { hull(ctx, -23.4, 23.4, K.w, K.nose); ctx.fillStyle = dark; ctx.fill(); });
  at(K.body - 1.5, () => { ctx.fillStyle = o.brake ? '#ff5540' : L.shade('#b0302a', 0.2); for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(-24.6, s * (K.w - 3.4) - 2.4, 3, 4.8, 1); ctx.fill(); } ctx.fillStyle = '#fff3c2'; for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(21.6, s * (K.w - 3.6) - 2.2, 3.2, 4.4, 1.4); ctx.fill(); } });
  at(K.body, () => {
    ctx.translate(0, lean * 0.3); hull(ctx, -23, 23, K.w - 0.5, K.nose); ctx.fillStyle = c; ctx.fill();
    ctx.save(); ctx.clip(); ctx.rotate(-a); ctx.fillStyle = see(L.lit, 0.3); ctx.beginPath(); ctx.ellipse(-5, -8, 30, 11, 0, 0, TAU); ctx.fill(); ctx.restore();
    if (o.stripe) { ctx.save(); hull(ctx, -23, 23, K.w - 0.5, K.nose); ctx.clip(); ctx.fillStyle = L.on(o.stripe === true ? '#fff3df' : o.stripe); ctx.fillRect(-25, -4.4, 50, 3); ctx.fillRect(-25, 1.4, 50, 3); ctx.restore(); }
    ctx.strokeStyle = see(ink, 0.35); ctx.lineWidth = 0.9; ctx.beginPath(); if (K.cab) { ctx.moveTo(K.cab[1] + 3, -K.w + 2); ctx.quadraticCurveTo(K.cab[1] + 5, 0, K.cab[1] + 3, K.w - 2); } ctx.stroke();
    if (K.bed) { ctx.fillStyle = L.shade(c, 0.6); ctx.beginPath(); ctx.roundRect(-21.5, -K.w + 2.2, 14, K.w * 2 - 4.4, 1.6); ctx.fill(); }
  });
  if (K.load) for (let h = K.body; h <= 15; h += 1.5) at(h, () => { ctx.beginPath(); ctx.roundRect(-23, -K.w, 29, K.w * 2, 2); ctx.fillStyle = h > 13.4 ? L.on('#efe6d3') : L.shade('#d6cbb8', 0.25); ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = h > 13.4 ? 1.2 : 0.2; ctx.stroke(); });
  if (K.cab) {
    const [l, r] = K.cab;
    for (let h = K.body; h <= K.up; h += 1.3) { const s = (h - K.body) / Math.max(1, K.up - K.body); at(h, () => { ctx.translate(0, lean * (0.3 + s * 0.7)); hull(ctx, l + s * 2.4, r - s * 3.4, K.w - 1.6 - s * 1.5, 4, 3); ctx.fillStyle = s < 0.12 ? ink : glass; ctx.fill(); }); }
    at(K.up, () => { ctx.translate(0, lean); hull(ctx, l + 3, r - 4.4, K.w - 3, 3.4, 3); ctx.fillStyle = top; ctx.fill(); ctx.strokeStyle = ink; ctx.lineWidth = 1.1; ctx.stroke(); if (o.stripe) { ctx.fillStyle = L.on(o.stripe === true ? '#fff3df' : o.stripe); ctx.fillRect(l + 4, -4.4, r - l - 9, 3); ctx.fillRect(l + 4, 1.4, r - l - 9, 3); } if (o.sign) { ctx.fillStyle = '#ffd84a'; ctx.beginPath(); ctx.roundRect((l + r) / 2 - 2, -5, 4, 10, 1); ctx.fill(); ctx.stroke(); } });
  }
  if (K.wing) at(K.up + 1, () => { ctx.fillStyle = dark; ctx.strokeStyle = ink; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.roundRect(-23.6, -K.w, 4.4, K.w * 2, 1.4); ctx.fill(); ctx.stroke(); });
  if (K.rider) { at(8, () => { ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(-5, 0, 7.4, 0, TAU); ctx.fill(); ctx.fillStyle = L.on(o.rider ?? '#3f7fae'); ctx.beginPath(); ctx.arc(-5, 0, 6.2, 0, TAU); ctx.fill(); }); at(14, () => { ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(-4, 0, 5.8, 0, TAU); ctx.fill(); ctx.fillStyle = L.on(o.stripe && o.stripe !== true ? o.stripe : '#fff3df'); ctx.beginPath(); ctx.arc(-4, 0, 4.7, 0, TAU); ctx.fill(); ctx.fillStyle = glass; ctx.beginPath(); ctx.arc(-4, 0, 4.7, -0.8, 0.8); ctx.fill(); }); }
  if (o.brake) at(K.body - 1, () => { for (const s of [-1, 1]) glow(ctx, -25, s * (K.w - 3.4), 9, '#ff4a32', 0.55); });
  ctx.restore();
}
