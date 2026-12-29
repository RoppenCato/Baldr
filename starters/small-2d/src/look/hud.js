// What stands over the picture: hearts, the goal, the time, the thumb's stick and discs, the title and the cards. One panel, one line, one font.
import { TAU, back, clamp, out } from '../base/ease.js';
import { buttons, isHeld, stick } from '../base/hands.js';
import { lines, path, round, solid, words } from './ink.js';
import { thing } from './things.js';
import { mix, see } from './colour.js';

export function panel(ctx, x, y, w, h, L, o = {}) {
  const r = o.r ?? Math.min(14, h / 2), c = o.fill ?? L.panel, p = path((q) => round(q, x, y, w, h, r));
  ctx.fillStyle = see('#0b0d18', 0.3); ctx.fill(path((q) => round(q, x + 1, y + 3.5, w, h, r)));
  ctx.fillStyle = see(c, o.a ?? 0.86); ctx.fill(p);
  ctx.save(); ctx.clip(p); ctx.fillStyle = 'rgba(255,255,255,.1)'; ctx.fillRect(x, y, w, Math.min(h * 0.46, 16)); ctx.restore();
  ctx.strokeStyle = see(L.ink, 0.9); ctx.lineWidth = 1.8; ctx.stroke(p);
}
export function chip(ctx, x, y, L, o) { // a small panel with a picture and words; x is its left edge, or its right one with o.right, or its middle with o.middle
  const size = o.size ?? 15; ctx.font = `800 ${size}px ${L.font}`;
  const w = (o.icon ? 24 : 8) + ctx.measureText(o.text).width + 10, h = 27, x0 = o.right ? x - w : o.middle ? x - w / 2 : x, k = 1 + 0.16 * clamp(o.bump ?? 0);
  ctx.save(); ctx.translate(x0 + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-w / 2, -h / 2);
  panel(ctx, 0, 0, w, h, L); if (o.icon) thing(ctx, o.icon, 14, h / 2, 8.4, { ...L, on: (c) => c }, { tint: o.tint }); words(ctx, o.text, o.icon ? 25 : 9, h / 2 + 1, { size, font: L.font, fill: o.warn ? '#ffb09a' : L.words, align: 'left' });
  ctx.restore();
  return w;
}
export function hearts(ctx, x, y, n, most, L, lost = 0) { // lost: 1 just now, falling to 0
  for (let i = 0; i < most; i++) { const full = i < n, k = i === n && lost > 0 ? 1 + lost * 0.6 : 1; ctx.save(); ctx.translate(x + 11 + i * 21, y + 13); ctx.scale(k, k); if (full) thing(ctx, 'heart', 0, 0, 9.4, { ...L, on: (c) => c }); else { ctx.globalAlpha = 0.5 + lost * 0.5; ctx.fillStyle = lost > 0 && i === n ? '#ffffff' : see(L.panel, 0.9); ctx.strokeStyle = L.ink; ctx.lineWidth = 1.6; const p = new Path2D('M0 8 C-14 -2 -8 -10 -3.6 -8.4 C-1.6 -7.8 0 -5.6 0 -5 C0 -5.6 1.6 -7.8 3.6 -8.4 C8 -10 14 -2 0 8Z'); ctx.fill(p); ctx.stroke(p); } ctx.restore(); }
}
const GLYPH = { jump: 'M-9 4 L0 -7 L9 4 M0 -6 L0 10', strike: 'M-8 9 L7 -8 M-8 2 L-1 9 M7 -8 L8 -1 M7 -8 L0 -9', dash: 'M-9 -6 L-1 0 L-9 6 M1 -6 L9 0 L1 6', gas: 'M-8 5 L0 -5 L8 5', brake: 'M-6 -7 L-6 7 M6 -7 L6 7', fire: 'M-9 0 L9 0 M3 -6 L9 0 L3 6' };
export function touch(ctx, view, L) { // the discs and the stick, faint until they are held
  for (const b of buttons()) { const on = isHeld(b.id), r = b.r * (on ? 0.93 : 1); ctx.fillStyle = see(on ? L.accent : L.panel, on ? 0.75 : 0.42); ctx.strokeStyle = see('#ffffff', on ? 0.95 : 0.6); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.save(); ctx.translate(b.x, b.y); ctx.lineWidth = 3.4; ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = see('#ffffff', 0.92); ctx.stroke(new Path2D(GLYPH[b.label] ?? GLYPH.jump)); ctx.restore(); }
  const s = stick();
  if (s && s.moved > 5) { ctx.fillStyle = see(L.panel, 0.3); ctx.strokeStyle = see('#ffffff', 0.4); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(s.bx, s.by, s.reach, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = see('#ffffff', 0.55); ctx.beginPath(); ctx.arc(s.bx + clamp(s.fx - s.bx, -s.reach, s.reach), s.by + (s.fy - s.by), 17, 0, TAU); ctx.fill(); }
}
export function corner(ctx, view, L, what, t) { // pause, in the upper right corner; returns where it is
  const r = 14, x = view.w - r - 11, y = r + 10 + view.top; ctx.fillStyle = see(L.panel, 0.6); ctx.strokeStyle = see(L.ink, 0.8); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); if (what === 'pause') { ctx.moveTo(x - 3.6, y - 4.6); ctx.lineTo(x - 3.6, y + 4.6); ctx.moveTo(x + 3.6, y - 4.6); ctx.lineTo(x + 3.6, y + 4.6); } ctx.stroke();
  return { id: what, x: x - r - 9, y: y - r - 9, w: r * 2 + 18, h: r * 2 + 18 };
}
export function button(ctx, x, y, w, h, text, L, o = {}) {
  const k = 1 + (o.pulse ? Math.sin(o.pulse * 3.4) * 0.022 : 0); ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.scale(k, k);
  const c = o.quiet ? mix(L.panel, '#ffffff', 0.16) : L.accent; ctx.fillStyle = see('#0b0d18', 0.35); ctx.fill(path((p) => round(p, -w / 2, -h / 2 + 4, w, h, h / 2.4))); solid(ctx, path((p) => round(p, -w / 2, -h / 2, w, h, h / 2.4)), c, h / 2, { ...L, shade: (q, n) => mix(q, '#1a1020', n), glow: (q, n) => mix(q, '#ffffff', n) }, { line: 2, depth: 0.16, shade: 0.22 });
  words(ctx, text, 0, 1, { size: o.size ?? 18, font: L.font, fill: o.quiet ? L.words : L.onAccent, max: w - 24 }); ctx.restore();
  return { id: o.id, x: x - 6, y: y - 6, w: w + 12, h: h + 12 };
}
export function title(ctx, view, L, idea, o) { // the name, the line, how to play; the game goes on behind it, played by the bot
  const upright = view.h > view.w, cx = view.w / 2, wide = Math.min(view.w - 36, 420), k = out(o.t * 2.2), big = upright ? 46 : 44, top = view.top + (upright ? view.h * 0.085 : 20), areas = [];
  const g = ctx.createLinearGradient(0, 0, 0, view.h); const c = L.shadow; g.addColorStop(0, see(c, 0.62)); g.addColorStop(0.42, see(c, 0.12)); g.addColorStop(0.62, see(c, 0.12)); g.addColorStop(1, see(c, 0.72)); ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h);
  ctx.save(); ctx.globalAlpha = k; ctx.translate(0, (1 - k) * -16);
  ctx.font = `900 ${big}px ${L.font}`; let size = big, rows = lines(ctx, idea.name, size, wide, L.font, 900); while ((rows.length > 2 || rows.some((r) => ctx.measureText(r).width > wide)) && size > 24) { size -= 3; rows = lines(ctx, idea.name, size, wide, L.font, 900); }
  rows = lines(ctx, idea.name, size, wide, L.font, 900, true); rows.forEach((r, i) => { const y = top + size * 0.6 + i * size * 1.02; words(ctx, r, cx, y + size * 0.07, { size, weight: 900, font: L.font, fill: L.ink, line: L.ink, wide: size * 0.26 }); words(ctx, r, cx, y, { size, weight: 900, font: L.font, fill: mix('#fffdf5', L.lit, 0.22), line: L.ink, wide: size * 0.2 }); });
  let y = top + size * (0.5 + rows.length * 1.04) + 10; const say = lines(ctx, idea.line, 14.5, Math.min(wide, 372), L.font, 600, true); say.slice(0, 5).forEach((r, i) => words(ctx, r, cx, y + i * 19, { size: 14.5, weight: 600, font: L.font, fill: '#fffaf0', line: see('#0d0f1c', 0.55), wide: 3.4 }));
  ctx.restore();
  const bw = 196, bh = 50, by = view.h - (upright ? 126 : 86) - view.bottom; areas.push(button(ctx, cx - bw / 2, by, bw, bh, o.touch ? 'Tap to play' : 'Play', L, { id: 'go', pulse: o.t, size: 21 }));
  const how = lines(ctx, o.how, 13.5, view.w - 40, L.font, 700); how.slice(0, 2).forEach((r, i) => words(ctx, r, cx, by + bh + 20 + i * 17, { size: 13.5, weight: 700, font: L.font, fill: '#fffaf0', line: see('#0d0f1c', 0.6), wide: 3.4 }));
  if (o.best) words(ctx, o.best, cx, by - 20, { size: 13.5, font: L.font, fill: '#ffe7a8', line: see('#0d0f1c', 0.6), wide: 3.2 });
  return areas;
}
export function card(ctx, view, L, o) { // paused, won, lost: { head, text, rows: [[icon, words]], keys: [[id, words, quiet]], t }
  const k = back(clamp(o.t * 3.2)), w = Math.min(view.w - 40, 310), say = lines(ctx, o.text ?? '', 15, w - 40, L.font, 600), rows = o.rows ?? [], h = 66 + say.length * 20 + (rows.length ? rows.length * 29 + 10 : 0) + 64, x = (view.w - w) / 2, y = Math.max(view.top + 8, (view.h - h) / 2 - (view.h > view.w ? 30 : 0)), areas = [];
  ctx.fillStyle = see(L.shadow, 0.5 * clamp(o.t * 4)); ctx.fillRect(0, 0, view.w, view.h);
  ctx.save(); ctx.translate(view.w / 2, y + h / 2); ctx.scale(0.8 + 0.2 * k, 0.8 + 0.2 * k); ctx.globalAlpha = clamp(o.t * 6); ctx.translate(-view.w / 2, -(y + h / 2));
  panel(ctx, x, y, w, h, L, { r: 20, a: 0.96 });
  words(ctx, o.head, view.w / 2, y + 34, { size: 27, weight: 900, font: L.font, fill: o.good === false ? '#ffd2c2' : mix('#fffdf5', L.accent, 0.12), line: L.ink, wide: 5, max: w - 34 });
  say.forEach((r, i) => words(ctx, r, view.w / 2, y + 66 + i * 20, { size: 15, weight: 600, font: L.font, fill: '#f7efe0' }));
  rows.forEach(([icon, text], i) => { const ry = y + 78 + say.length * 20 + i * 29; ctx.font = `800 16px ${L.font}`; const tw = ctx.measureText(text).width + 28; thing(ctx, icon, view.w / 2 - tw / 2 + 10, ry, 10, { ...L, on: (c) => c }); words(ctx, text, view.w / 2 - tw / 2 + 28, ry + 1, { size: 16, font: L.font, fill: '#fff8ea', align: 'left' }); });
  const n = o.keys.length, bw = (w - 32 - (n - 1) * 10) / n; o.keys.forEach(([id, text, quiet], i) => areas.push(button(ctx, x + 16 + i * (bw + 10), y + h - 58, bw, 42, text, L, { id, quiet, size: 16 })));
  ctx.restore();
  return areas;
}
export function banner(ctx, view, L, text, t, life = 1.7) { // the goal's words at the beginning, a level's name: come and go, never in the way
  if (t >= life) return; const a = clamp(t * 5) * clamp((life - t) * 3), w = Math.min(view.w - 30, 420), rows = lines(ctx, text, 20, w, L.font, 800), y = view.h * (view.h > view.w ? 0.24 : 0.3) - (1 - out(t * 4)) * 14; ctx.globalAlpha = a; rows.forEach((r, i) => words(ctx, r, view.w / 2, y + i * 26, { size: 20, font: L.font, fill: '#fffdf3', line: L.ink, wide: 5 })); ctx.globalAlpha = 1;
}
export function pointer(ctx, view, L, x, y, icon, t) { // where the goal lies when it is out of sight: a small disc at the edge
  const m = 30, cx = view.w / 2, cy = view.h / 2; if (x > -10 && x < view.w + 10 && y > 10 && y < view.h + 10) return; const dx = x - cx, dy = y - cy, k = Math.min((cx - m) / Math.max(1, Math.abs(dx)), (cy - m - 30) / Math.max(1, Math.abs(dy))), px = cx + dx * k, py = cy + dy * k, a = Math.atan2(dy, dx), b = Math.sin(t * 4) * 1.6;
  ctx.save(); ctx.translate(px + Math.cos(a) * b, py + Math.sin(a) * b); ctx.fillStyle = see(L.panel, 0.72); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(0, 0, 14, 0, TAU); ctx.fill(); ctx.stroke(); ctx.save(); ctx.rotate(a); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(23, 0); ctx.lineTo(16, -5); ctx.lineTo(16, 5); ctx.fill(); ctx.restore(); thing(ctx, icon, 0, 0, 8.5, { ...L, on: (c) => c }); ctx.restore();
}
export function edge(ctx, view, c, a) { if (a <= 0.01) return; const g = ctx.createRadialGradient(view.w / 2, view.h / 2, Math.min(view.w, view.h) * 0.42, view.w / 2, view.h / 2, Math.hypot(view.w, view.h) * 0.56); g.addColorStop(0, see(c, 0)); g.addColorStop(1, see(c, a)); ctx.fillStyle = g; ctx.fillRect(0, 0, view.w, view.h); }
export function clock(s) { s = Math.max(0, s); const m = Math.floor(s / 60); return m ? `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}` : s < 10 ? s.toFixed(1) : String(Math.ceil(s)); }
