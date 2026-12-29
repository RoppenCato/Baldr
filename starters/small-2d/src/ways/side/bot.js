// Plays "side" by the same wishes as a hand. Ten times a second it tries its few choices in the rules themselves, on a copy of what moves, a
// second ahead, and takes the one that brings it farthest unhurt. So it proves that a level can be done, also after the numbers are changed.
import { N } from './numbers.js';
import { copy, floorUnder, step } from './rules.js';
const none = { x: 0, y: 0, up: false, down: false, a: false, b: false, ap: false, bp: false, upp: false, dp: false, taps: [], drag: null }, DT = 1 / 60, AHEAD = 1.15;
const GROUND = [{ d: 1 }, { d: 1, j: 0, k: 0.5 }, { d: 1, j: 0, k: 0.13 }, { d: 1, j: 0.12, k: 0.5 }, { d: 0.55, j: 0, k: 0.5 }, { d: 0 }, { d: 0, j: 0, k: 0.5 }, { d: -1 }, { d: -1, j: 0, k: 0.5 }], AIR = [{ d: 1 }, { d: 0.4 }, { d: 0 }, { d: -1 }];
const stops = (s, dir) => (!s.p.on && floorUnder(s, s.p.x + dir * 17, s.p.y, 4, 300) === null) || [16, 30].some((d) => s.l.cells[Math.floor((s.p.y - 5) / N.tile)]?.[Math.floor((s.p.x + dir * d) / N.tile)] === '^');
export function bot() {
  let plan = null, t = 9, bored = 0, far = -1e9, mark = 0, away = 0;
  const goalOf = (s) => { let g = s.l.flag ? { x: s.l.flag.x, y: s.l.flag.y } : { x: s.W, y: 0 }; if (s.taken < s.need) { let d = 1e9; for (const q of s.things) if (q.on && !q.heart) { const v = Math.abs(q.x - s.p.x) + Math.abs(q.y - s.p.y) * 1.4; if (v < d) { d = v; g = q; } } } return g; };
  const act = (s, o, t, dir) => { const h = { ...none, x: o.d * dir }; if (o.j !== undefined && t >= o.j) { h.ap = t - o.j < DT * 1.5; h.a = t - o.j < o.k; } else if (o.held) h.a = t < o.held; if (s.armed) h.bp = s.p.again <= 0 && s.foes.some((f) => !f.dead && Math.abs(f.y - s.p.y) < 40 && (f.x - s.p.x) * s.p.face > -6 && (f.x - s.p.x) * s.p.face < N.blow.reach + f.w / 2 + 6); return h; };
  const worth = (s, o, dir, goal) => {
    const q = copy(s), had = q.hearts, x0 = q.p.x; let v = 0;
    for (let u = 0; u < AHEAD; u += DT) {
      const h = act(q, o, u, dir); if (q.p.ground && !h.ap && u > 0.05 && stops(q, dir)) h.x = 0; // it does not mean to walk over an edge a second from now
      step(q, DT, h); if (q.hearts < had) return -900 + u * 100; if (q.end || q.over === 'won') return 2000 - u * 100;
    }
    if (!q.p.ground && floorUnder(q, q.p.x, q.p.y, N.w, 700) === null) v -= 700;
    v += q.taken > s.taken ? (s.taken < s.need ? 160 : 8) * (q.taken - s.taken) : 0; v += (q.felled - s.felled) * 14;
    return v + (Math.abs(goal.x - x0) - Math.abs(goal.x - q.p.x)) + (s.p.y - q.p.y) * 0.12 + (s.taken < s.need ? (Math.abs(goal.y - s.p.y) - Math.abs(goal.y - q.p.y)) * 0.5 : 0) - (o.j !== undefined ? 3 : 0);
  };
  return (s, dt) => {
    const p = s.p; if (p.gone > 0 || s.end) { plan = null; return none; }
    const goal = goalOf(s), dir = goal.x >= p.x ? 1 : -1; t += dt; away -= dt;
    const near = -Math.abs(goal.x - p.x); if (near > far + 8 || s.taken !== mark) { far = near; bored = 0; mark = s.taken; } else bored += dt;
    if (bored > 5) { away = 0.7; bored = 2; far = -1e9; } // it goes round in a small circle: back a little and once more
    const busy = plan && plan.j !== undefined && !p.ground && t < (plan.j + plan.k);
    if (!plan || (t > 0.1 && !busy)) { let best = null; const list = p.ground ? GROUND : AIR; for (const o of list) { const v = worth(s, o, dir, goal) + (away > 0 && o.d < 0 ? 200 : 0) + (plan && plan.d === o.d ? 2 : 0); if (!best || v > best.v) best = { v, o }; } plan = { ...best.o }; t = 0; }
    return act(s, plan, t, dir);
  };
}
