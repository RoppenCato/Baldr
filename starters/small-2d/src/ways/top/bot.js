// Plays "top" by the same wishes as a hand: goes to what the goal asks for, round what stands between, strikes what comes near, steps away from a warning.
import { N } from './numbers.js';
import { clear, route, target } from './rules.js';
export function bot() {
  let way = [], t = 0, side = 1, last = null, stuck = 0, wander = 0, ang = 0;
  return (s, dt) => {
    const p = s.p, h = { x: 0, y: 0, a: false, b: false, ap: false, bp: false, taps: [], drag: null }; if (s.gone || s.end) return h; t -= dt; wander -= dt;
    const foes = s.foes.filter((f) => !f.dead && !f.hidden && f.mood !== 'flee').map((f) => ({ f, d: Math.hypot(f.x - p.x, f.y - p.y) })).sort((a, b) => a.d - b.d), n = foes[0]; let g = target(s); const hurt = s.hearts <= Math.ceil(s.most / 2) ? s.things.filter((q) => q.on && q.heart).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] : null; if (hurt) g = hurt; const fight = s.armed && n && n.d < (s.far ? 200 : 120) && clear(s, p.x, p.y, n.f.x, n.f.y, 6); if (fight) g = n.f;
    if (!g) { if (wander <= 0) { wander = 1.4; ang += 2.2; } g = { x: p.x + Math.cos(ang) * 90, y: p.y + Math.sin(ang) * 90 }; if (n && n.d < 170) g = { x: p.x * 2 - n.f.x + (p.y - n.f.y) * side, y: p.y * 2 - n.f.y - (p.x - n.f.x) * side }; }
    if (t <= 0 || last !== g) { way = route(s, p.x, p.y, g.x, g.y); t = 0.3; last = g; } while (way.length > 1 && Math.hypot(way[0].x - p.x, way[0].y - p.y) < 9) way.shift();
    const q = way[0]; if (q) { const d = Math.hypot(q.x - p.x, q.y - p.y) || 1; h.x = (q.x - p.x) / d; h.y = (q.y - p.y) / d; if (d < 4) h.x = h.y = 0; }
    if (fight) { const keep = s.far ? 150 : N.blow.reach + n.f.r - 12; if (n.d < keep) { h.x *= -0.4; h.y *= -0.4; } h.ap = n.d < (s.far ? N.shot.reach - 20 : N.blow.reach + n.f.r - 2) && p.again <= 0; }
    const danger = foes.find((e) => (e.f.state === 'tell' && e.f.wait < 0.16 && e.d < 90) || (e.f.state === 'lunge' && e.d < 70)), shot = s.shots.find((b) => !b.mine && Math.hypot(b.x - p.x, b.y - p.y) < 62);
    if (danger || shot) { const c = danger?.f ?? shot, d = Math.hypot(p.x - c.x, p.y - c.y) || 1, ux = (p.x - c.x) / d, uy = (p.y - c.y) / d; for (const k of [side, -side]) { const X = danger ? ux * 0.5 - uy * k : -uy * k, Y = danger ? uy * 0.5 + ux * k : ux * k; if (clear(s, p.x, p.y, p.x + X * 60, p.y + Y * 60)) { h.x = X; h.y = Y; side = k; break; } } h.bp = p.dashAgain <= 0; }
    stuck = Math.hypot(p.vx, p.vy) > 20 && (p.v ?? 99) < 12 ? stuck + dt : 0; if (stuck > 0.4) { side = -side; h.x = -h.y * side; h.y = h.x * side; h.bp = true; stuck = 0; }
    return h;
  };
}
