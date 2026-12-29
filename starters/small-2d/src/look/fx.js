// The answer to a deed: chips that fly, a ring, a puff, a word that rises, the arc of a blade. Looks only, in the game's own units. There is no
// shake of the screen, and there never will be (Robin): the weight of a blow is a short stop of time, a push, a flash and a sound.
import { TAU, clamp, out } from '../base/ease.js';
import { words } from './ink.js';
import { see } from './colour.js';
let bits = [], tops = [];
const MAX = 260;
export function clear() { bits = []; tops = []; }
export const count = () => bits.length + tops.length;
export function chips(x, y, colours, n = 12, speed = 150, o = {}) { // from a middle outward, falling (o.fall 0: seen from above, they slide to rest)
  for (let i = 0; i < n && bits.length < MAX; i++) { const a = o.a !== undefined ? o.a + (Math.random() - 0.5) * (o.wide ?? 1.4) : Math.random() * TAU, v = speed * (0.35 + Math.random() * 0.75); bits.push({ k: 'chip', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up ?? 40), r: (o.r ?? 2.6) * (0.6 + Math.random() * 0.8), t: 0, life: (o.life ?? 0.5) * (0.7 + Math.random() * 0.6), c: colours[i % colours.length], spin: Math.random() * 9 - 4, fall: o.fall ?? 460 }); }
}
export function puff(x, y, c, n = 5, r = 5, o = {}) { for (let i = 0; i < n && bits.length < MAX; i++) bits.push({ k: 'puff', x: x + (Math.random() - 0.5) * r * 1.6, y: y + (Math.random() - 0.5) * r * 0.5, vx: (o.vx ?? 0) + (Math.random() - 0.5) * 46, vy: (o.vy ?? -14) - Math.random() * 16, r: r * (0.5 + Math.random() * 0.7), t: 0, life: 0.34 + Math.random() * 0.26, c, a: o.a ?? 0.6 }); }
export function ring(x, y, c, r = 26, w = 3, life = 0.32, flat = 1) { tops.push({ k: 'ring', x, y, c, r, w, t: 0, life, flat }); }
export function spark(x, y, c = '#ffffff', r = 15) { tops.push({ k: 'spark', x, y, c, r, t: 0, life: 0.14, a: Math.random() * TAU }); } // where edge met body
export function arc(who, r, a0, a1, c, life = 0.16, up = 0) { tops.push({ k: 'arc', who, r, a0, a1, c, t: 0, life, up }); }
export const quiet = { on: false }; // the title page: no words of the game behind its own
export function word(x, y, text, c = '#ffffff', size = 15, o = {}) { if (quiet.on) return; tops.push({ k: 'word', x, y, text: String(text), c, size, t: 0, life: o.life ?? 0.85, vx: o.vx ?? (Math.random() - 0.5) * 14 }); if (tops.length > 60) tops.shift(); }
export function step(dt) {
  for (const b of bits) { b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.k === 'chip') { if (b.fall) b.vy += b.fall * dt; else { const k = Math.exp(-6 * dt); b.vx *= k; b.vy *= k; } } else { const k = Math.exp(-4 * dt); b.vx *= k; b.vy *= k; } }
  bits = bits.filter((b) => b.t < b.life);
  for (const b of tops) { b.t += dt; if (b.k === 'word') { b.x += b.vx * dt; b.y -= (62 * Math.exp(-5 * b.t) + 10) * dt; } }
  tops = tops.filter((b) => b.t < b.life);
}
export function draw(ctx, L) {
  for (const b of bits) {
    const k = b.t / b.life;
    if (b.k === 'puff') { ctx.fillStyle = see(b.c, b.a * (1 - k)); ctx.beginPath(); ctx.arc(b.x, b.y, b.r * (0.7 + out(k) * 1.1), 0, TAU); ctx.fill(); continue; }
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.t * b.spin); const r = b.r * (1 - k * k); ctx.fillStyle = L.ink; ctx.beginPath(); ctx.roundRect(-r - 0.8, -r * 0.75 - 0.8, r * 2 + 1.6, r * 1.5 + 1.6, 1); ctx.fill(); ctx.fillStyle = b.c; ctx.fillRect(-r, -r * 0.75, r * 2, r * 1.5); ctx.restore();
  }
}
export function drawTop(ctx, L) { // over the figures
  for (const b of tops) {
    const k = clamp(b.t / b.life);
    if (b.k === 'ring') { ctx.strokeStyle = see(b.c, 1 - k); ctx.lineWidth = b.w * (1 - k) + 0.4; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.r * (0.35 + 0.65 * out(k)), b.r * (0.35 + 0.65 * out(k)) * b.flat, 0, 0, TAU); ctx.stroke(); } else if (b.k === 'spark') { ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = see(b.c, 1 - k * 0.6); ctx.beginPath(); for (let i = 0; i < 8; i++) { const r = (i % 2 ? 0.26 : 1) * b.r * (0.6 + k * 0.6), a = (i / 8) * TAU; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); } else if (b.k === 'arc') { // a blade's sweep: thin at its beginning, full at its edge
      const a = b.a0 + (b.a1 - b.a0) * out(Math.min(1, k * 1.7)), back = b.a0 + (b.a1 - b.a0) * out(Math.max(0, k * 1.7 - 0.75)), x = b.who.x, y = b.who.y - b.up, n = 14; ctx.fillStyle = see(b.c, 0.72 * (1 - k)); ctx.beginPath(); for (let i = 0; i <= n; i++) { const q = back + ((a - back) * i) / n; ctx.lineTo(x + Math.cos(q) * b.r, y + Math.sin(q) * b.r * 0.86); } for (let i = n; i >= 0; i--) { const q = back + ((a - back) * i) / n, r = b.r * (1 - 0.34 * (i / n)); ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r * 0.86); } ctx.fill(); } else { const s = b.size * (k < 0.12 ? 0.6 + k * 5 : 1.2 - 0.2 * Math.min(1, (k - 0.12) * 6)); ctx.globalAlpha = Math.min(1, (1 - k) * 3); words(ctx, b.text, b.x, b.y, { size: s, font: L.font, fill: b.c, line: L.ink, wide: s * 0.24 }); ctx.globalAlpha = 1; }
  }
}
