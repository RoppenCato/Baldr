// What drifts by in the air: petals, leaves, snow, rain, dust, fireflies, bubbles. Looks only. A new kind is a row.
import { TAU } from '../base/ease.js';
import { glow } from './ink.js';
import { see } from './colour.js';
//          how many on 100 000 square units, size, fall, wind, sway, colours
const AIR = {
  petals: { n: 9, r: [1.4, 2.4], fall: 14, wind: 16, sway: 16, c: ['#fff4f2', '#f9c4cf', '#ffe9a8'], flat: 1 }, leaves: { n: 8, r: [2, 3.4], fall: 22, wind: 34, sway: 20, c: ['#d98b3b', '#c65c34', '#e2b94a'], flat: 1 },
  snow: { n: 46, r: [0.9, 2.5], fall: 34, wind: 12, sway: 12, c: ['#ffffff'] }, dust: { n: 14, r: [0.7, 1.6], fall: 3, wind: 46, sway: 8, c: ['#fff1cf'], a: 0.55 }, motes: { n: 14, r: [0.6, 1.3], fall: -3, wind: 4, sway: 12, c: ['#fff0c6'], a: 0.6 },
  fireflies: { n: 9, r: [1.2, 1.9], fall: 0, wind: 2, sway: 22, c: ['#f4ff9a', '#ffe38a'], shine: 1 }, embers: { n: 14, r: [0.8, 1.7], fall: -30, wind: 10, sway: 14, c: ['#ffb44a', '#ff7a35'], shine: 1 }, bubbles: { n: 13, r: [1.2, 3.6], fall: -24, wind: 2, sway: 10, c: ['#e2fbff'], ring: 1 },
  rain: { n: 42, r: [0.7, 1.1], fall: 520, wind: -60, sway: 0, c: ['#d9ecfa'], a: 0.5, line: 13 }, none: { n: 0 },
};
export const AIRS = Object.keys(AIR);
let bits = [], kind = '', area = 0;
export function step(dt, view, L, dx = 0, dy = 0) { // dx, dy: how far the eye went, so that the air stays in the world
  const K = AIR[L.air] ?? AIR.none, want = Math.min(260, Math.round((K.n * view.w * view.h) / 1e5));
  if (kind !== L.air || Math.abs(area - view.w * view.h) > 2000) { bits = []; kind = L.air; area = view.w * view.h; }
  while (bits.length < want) bits.push({ x: Math.random() * view.w, y: Math.random() * view.h, p: Math.random() * TAU, z: Math.random(), c: K.c[Math.floor(Math.random() * K.c.length)] });
  for (const b of bits) {
    const k = 0.55 + b.z * 0.75; b.p += dt * (0.8 + b.z);
    b.x += (K.wind * k + Math.sin(b.p) * K.sway) * dt - dx * k; b.y += (K.fall * k + Math.cos(b.p * 0.8) * K.sway * 0.4) * dt - dy * k;
    if (b.x < -12) b.x += view.w + 24; if (b.x > view.w + 12) b.x -= view.w + 24; if (b.y < -14) b.y += view.h + 28; if (b.y > view.h + 14) b.y -= view.h + 28;
  }
}
export function draw(ctx, L) {
  const K = AIR[L.air] ?? AIR.none;
  for (const b of bits) {
    const r = K.r[0] + (K.r[1] - K.r[0]) * b.z, c = K.shine ? b.c : L.on(b.c);
    if (K.shine) { const a = 0.35 + 0.65 * Math.max(0, Math.sin(b.p * 1.6)); glow(ctx, b.x, b.y, r * 7, b.c, 0.5 * a); ctx.fillStyle = see(b.c, a); ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill(); continue; }
    if (K.line) { ctx.strokeStyle = see(c, K.a); ctx.lineWidth = r; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(b.x + 1.6, b.y - K.line * (0.6 + b.z)); ctx.stroke(); continue; }
    if (K.ring) { ctx.strokeStyle = see(c, 0.7); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.stroke(); ctx.fillStyle = see('#ffffff', 0.7); ctx.beginPath(); ctx.arc(b.x - r * 0.35, b.y - r * 0.35, r * 0.24, 0, TAU); ctx.fill(); continue; }
    ctx.fillStyle = see(c, K.a ?? 0.9); ctx.beginPath(); if (K.flat) ctx.ellipse(b.x, b.y, r, r * (0.35 + 0.5 * Math.abs(Math.cos(b.p * 1.4))), b.p, 0, TAU); else ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill();
  }
}
