// Plays "tap" by the same wishes as a hand: runs under the good one that lands next and out from under a bad one; or taps like a hand that needs
// a fifth of a second to see.
import { N } from './numbers.js';
export function bot() {
  let wait = 0;
  return (s, dt) => {
    const p = s.p, h = { x: 0, y: 0, a: false, ap: false, bp: false, taps: [], drag: null, keyed: false }; if (s.end) return h; wait -= dt;
    if (s.take === 'tap') { if (wait > 0) return h; const q = s.drops.filter((d) => !d.gone && !d.down && !d.row.bad && d.t > 0.45 && !s.drops.some((e) => e.row.bad && !e.gone && Math.hypot(e.x - d.x, e.y - d.y) < 16)).sort((a, b) => (b.y - a.y) * (s.up ? -1 : 1))[0]; if (q) { h.taps = [{ x: q.x, y: q.y + q.v * 0.02 }]; wait = 0.2; } return h; }
    const top = p.y - N.hero.high, eta = (d) => (top - d.y) / d.v, x = p.x + p.face * 8, live = s.drops.filter((d) => !d.gone && !d.down && eta(d) > -0.02), good = live.filter((d) => !d.row.bad && Math.abs(d.x - x) - 20 < N.hero.run * eta(d) + 12).sort((a, b) => eta(a) - eta(b))[0], bad = live.filter((d) => d.row.bad && eta(d) < 0.55 && Math.abs(d.x - x) < 46).sort((a, b) => eta(a) - eta(b))[0];
    let to = good ? good.x : s.W / 2; if (bad && !(good && eta(good) < eta(bad) - 0.12)) { const left = bad.x - 52, right = bad.x + 52; to = good && Math.abs(good.x - bad.x) > 40 ? good.x : left < 30 ? right : right > s.W - 30 ? left : Math.abs(left - x) < Math.abs(right - x) ? left : right; }
    const d = to - x; h.x = Math.abs(d) < 5 ? 0 : Math.abs(d) < 16 ? Math.sign(d) * 0.4 : Math.sign(d); h.keyed = true; return h;
  };
}
