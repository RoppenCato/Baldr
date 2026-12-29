// The dark, where there is any: a cool veil over the picture with warm holes where something shines. dark(ctx, view, L, [{ x, y, r, a }]) in units.
import { canvas, glow } from './ink.js';
import { see } from './colour.js';
let c = null;
export function dark(ctx, view, L, lights) {
  if (L.night < 0.06) return;
  const k = 0.5, w = Math.ceil(view.w * k), h = Math.ceil(view.h * k);
  if (!c || c.width !== w || c.height !== h) c = canvas(w, h);
  const g = c.getContext('2d');
  g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, w, h); g.fillStyle = see(L.indoor ? '#120f1c' : '#0f1840', 0.78 * L.night); g.fillRect(0, 0, w, h);
  g.globalCompositeOperation = 'destination-out';
  for (const l of lights) { if (l.x < -l.r || l.y < -l.r || l.x > view.w + l.r || l.y > view.h + l.r) continue; const r = l.r * k, q = g.createRadialGradient(l.x * k, l.y * k, 0, l.x * k, l.y * k, r); q.addColorStop(0, `rgba(0,0,0,${l.a ?? 1})`); q.addColorStop(0.45, `rgba(0,0,0,${(l.a ?? 1) * 0.7})`); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(l.x * k - r, l.y * k - r, r * 2, r * 2); }
  ctx.drawImage(c, 0, 0, view.w, view.h);
  for (const l of lights) if (l.c && l.x > -l.r && l.x < view.w + l.r) glow(ctx, l.x, l.y, l.r * 0.8, l.c, 0.2 * (l.a ?? 1) * L.night);
}
