// The rules of "tap". Plain state in, events out. Two that come after each other can always both be reached: where one lands is chosen from where
// the last one landed.
import { clamp, lerp } from '../../base/ease.js';
import { byOften, chance, range, seed } from '../../base/rng.js';
import { N } from './numbers.js';
export function make(idea, sd, level = 0, keep = null, view = { w: 360, h: 720 }) {
  const G = idea.goal, pace = idea.pace ?? {}, hearts = idea.hearts ?? idea.hero.hp ?? N.hearts, k = 1 + level * N.level, W = clamp(view.w, 300, 620), H = Math.max(300, view.h);
  return { t: 0, r: seed(sd * 57 + level * 7), over: null, end: 0, level, levels: Math.max(1, idea.levels ?? 1), W, H, floor: H - N.ground, up: idea.fall === 'up' && idea.take !== 'catch', take: idea.take === 'tap' ? 'tap' : 'catch', rows: idea.things.map((q, i) => ({ ...q, i })), drops: [], plan: [], next: 0.7, last: null, kind: G.kind, need: G.kind === 'gather' ? Math.round((G.count ?? 15) * (1 + level * 0.25)) : 0, got: 0, left: G.seconds ?? null, missed: 0, miss: idea.miss ?? (G.kind !== 'gather' || !G.seconds), most: hearts, hearts: keep ? Math.min(hearts, keep.hearts + 1) : hearts, score: keep?.score ?? 0, row: 0, best: 0, ids: 0, mark: null,
    every: (pace.every ?? N.every).map((v) => v / k), speed: (pace.speed ?? N.speed).map((v) => (v * k * (H - N.ground)) / 560), ramp: pace.ramp ?? N.ramp, p: { x: W / 2, y: H - N.ground, vx: 0, px: W / 2, py: H - N.ground, face: 1, step: 0, glad: 0, hurt: 0, to: null } };
}
export const times = (s) => Math.min(N.most, 1 + Math.floor(s.row / N.row));
function spawn(s) { // one, a pair, a bow of five, a good one beside a bad one
  const k = clamp(s.t / s.ramp), v = lerp(s.speed[0], s.speed[1], k), good = s.rows.filter((q) => !q.bad), bad = s.rows.filter((q) => q.bad), any = () => byOften(s.r, s.rows), roll = range(s.r, 0, 1), m = 34, far = (s.floor + 40) / v;
  const place = (row, wait, x) => { const land = s.t + wait + far / (row.quick ?? 1); if (x === undefined) { x = range(s.r, m, s.W - m); if (s.last && !row.bad && s.take === 'catch') { const reach = Math.max(30, Math.abs(land - s.last.land) * N.hero.run * 0.7); x = clamp(x, s.last.x - reach, s.last.x + reach); } } x = clamp(x, m, s.W - m); s.plan.push({ at: s.t + wait, row, x, v: v * (row.quick ?? 1) * range(s.r, 0.94, 1.06) }); if (!row.bad) s.last = { x, land }; };
  if (roll < 0.14 && s.t > 6 && good.length) { const x = range(s.r, m + 60, s.W - m - 60), d = chance(s.r, 0.5) ? 1 : -1, row = byOften(s.r, good); for (let i = 0; i < 5; i++) place(row, i * 0.17, x + d * (i - 2) * 30); s.next = s.t + 1.15; return; }
  if (roll < 0.32 && s.t > 4 && bad.length && good.length) { const x = range(s.r, m + 40, s.W - m - 40), d = chance(s.r, 0.5) ? 1 : -1; place(byOften(s.r, good), 0, x); place(byOften(s.r, bad), 0.1, x + d * range(s.r, 62, 96)); } else if (roll < 0.44 && s.t > 10) { place(any(), 0); place(any(), 0.34); } else place(s.t < 2 && good.length ? good[0] : any(), 0);
  s.next = s.t + lerp(s.every[0], s.every[1], k) * range(s.r, 0.85, 1.15);
}
function take(s, q, ev) {
  q.gone = true; const d = q.row, p = s.p;
  if (d.bad) { s.hearts -= d.hurt ?? 1; s.row = 0; p.hurt = 0.35; ev.push({ e: 'hurt', x: q.x, y: q.y, drop: q, sound: 'wrong', hold: N.hold.bad }); if (s.hearts <= 0) { s.hearts = 0; s.end = -0.001; } return; }
  s.row++; s.best = Math.max(s.best, s.row); const k = times(s), n = (d.points ?? 1) * k; s.score += n; s.got++; if (d.heart && s.hearts < s.most) s.hearts++; p.glad = 0.35; const up = s.row % N.row === 0 && s.row <= N.row * (N.most - 1);
  ev.push({ e: 'take', x: q.x, y: q.y, drop: q, n, k, great: up, sound: s.take === 'tap' ? 'pop' : 'take', pitch: Math.pow(2, Math.min(14, s.row) / 24), hold: up ? N.hold.great : N.hold.take });
}
export function step(s, dt, h) {
  const ev = [], p = s.p; if (s.over) return ev; s.t += dt; p.px = p.x; p.py = p.y; for (const q of s.drops) { q.px = q.x; q.py = q.y; }
  if (s.end) { s.end += Math.sign(s.end) * dt; if (Math.abs(s.end) > 1.2) s.over = s.end > 0 ? 'won' : 'lost'; fall(s, dt, ev, true); return ev; }
  p.glad = Math.max(0, p.glad - dt); p.hurt = Math.max(0, p.hurt - dt);
  if (s.left !== null && (s.left -= dt) <= 0) { s.left = 0; s.end = s.kind === 'gather' ? -0.001 : 0.001; if (s.end > 0) ev.push({ e: 'goal', x: p.x, y: p.y - 60, sound: 'lap' }); return ev; }
  if (s.t >= s.next) spawn(s); for (const q of s.plan) if (q.at <= s.t) { const y = s.up ? s.floor - 2 : -26; if (s.up) ev.push({ e: 'rise', x: q.x, y: s.floor }); s.drops.push({ id: ++s.ids, row: q.row, r: N.r * (q.row.size ?? 1), x: q.x, x0: q.x, y, px: q.x, py: y, v: s.up ? -q.v : q.v, turn: range(s.r, -2, 2), a: range(s.r, 0, 6), t: 0, ph: range(s.r, 0, 6) }); q.done = true; } s.plan = s.plan.filter((q) => !q.done);
  if (s.take === 'catch') { // he runs under them: keys, the finger's place, or a tap to run to
    const H = N.hero; if (h.taps?.length) p.to = h.taps[h.taps.length - 1].x; if (h.drag) p.to = h.drag.x; if (h.keyed) p.to = null; let want; if (p.to !== null && !h.keyed) { const d = p.to - p.x; want = clamp(d * 16, -H.finger, H.finger); if (Math.abs(d) < 1 && !h.drag) p.to = null; } else want = clamp(h.x, -1, 1) * H.run; const g = (p.to !== null ? H.gain * 3 : H.gain) * dt; p.vx = p.vx < want ? Math.min(want, p.vx + g) : Math.max(want, p.vx - g); p.x = clamp(p.x + p.vx * dt, 20, s.W - 20); if (p.x === 20 || p.x === s.W - 20) p.vx = 0; if (Math.abs(p.vx) > 12) p.face = p.vx > 0 ? 1 : -1; p.step += Math.abs(p.vx) * dt; if ((p.foot = (p.foot ?? 0) + Math.abs(p.vx) * dt) > 44) { p.foot = 0; ev.push({ e: 'step', x: p.x, y: p.y, sound: 'step', vol: 0.5 }); }
  } else { // by finger, or by a marker the arrows move from one to the next
    for (const q of h.taps ?? []) { let best = null, m = 1e9; for (const d of s.drops) { if (d.gone || d.down) continue; const v = Math.hypot(d.x - q.x, d.y - q.y) - (d.row.bad ? 0 : 6); if (v < d.r + N.finger && v < m) { m = v; best = d; } } if (best) take(s, best, ev); else ev.push({ e: 'empty', x: q.x, y: q.y }); s.mark = null; }
    const live = s.drops.filter((d) => !d.gone && !d.down); let on = live.find((d) => d.id === s.mark); const dx = (h.rp ? 1 : 0) - (h.lp ? 1 : 0), dy = (h.dp ? 1 : 0) - (h.upp ? 1 : 0); if ((dx || dy || h.ap) && !on && live.length) { on = live.reduce((a, b) => ((b.y - a.y) * (s.up ? -1 : 1) > 0 ? b : a)); s.mark = on.id; if (h.ap) take(s, on, ev); } else if ((dx || dy) && on) { let m = 1e9, to = null; for (const d of live) if (d !== on) { const x = d.x - on.x, y = d.y - on.y, f = x * dx + y * dy, side = Math.abs(x * dy) + Math.abs(y * dx); if (f > 4 && f + side * 1.6 < m) { m = f + side * 1.6; to = d; } } if (to) { s.mark = to.id; ev.push({ e: 'mark', x: to.x, y: to.y, sound: 'tap', vol: 0.4 }); } } else if (h.ap && on) take(s, on, ev);
  }
  fall(s, dt, ev, false);
  if (s.hearts <= 0 && !s.end) s.end = -0.001;
  if (s.need && s.got >= s.need && !s.end) { s.end = 0.001; s.score += s.hearts * 5; ev.push({ e: 'goal', x: p.x, y: p.y - 60, sound: 'lap' }); }
  return ev;
}
function fall(s, dt, ev, idle) {
  const p = s.p, H = N.hero; for (const q of s.drops) {
    q.t += dt; if (q.gone) continue; if (q.down) { q.down += dt; if (q.down < 0.5) { q.vy += 900 * dt; q.y = Math.min(s.floor - q.r * 0.7, q.y + q.vy * dt); } continue; }
    q.y += q.v * dt; q.a += q.turn * dt; q.x = clamp(q.x0 + Math.sin(q.t * 2.2 + q.ph) * (q.row.sway ?? 0), 18, s.W - 18);
    if (!idle && s.take === 'catch') { const top = p.y - H.high; if (q.py + q.r * 0.4 <= top + 14 && q.y + q.r * 0.4 >= top && Math.abs(q.x - p.x - p.face * 8) < H.wide + (q.row.bad ? -7 : H.forgive)) { take(s, q, ev); continue; } }
    if (s.up ? q.y < -40 : q.y > s.floor - q.r * 0.7) { if (s.up) q.gone = true; else { q.down = 0.001; q.vy = -150; } if (!q.row.bad && !idle) { s.missed++; s.row = 0; if (s.miss) { s.hearts--; ev.push({ e: 'hurt', miss: true, x: q.x, y: s.up ? 20 : s.floor, drop: q, sound: 'wrong' }); } else ev.push({ e: 'miss', x: q.x, y: s.floor, drop: q, sound: 'land', vol: 0.5 }); } }
  }
  s.drops = s.drops.filter((q) => !q.gone && !(q.down > 0.7)); if (s.mark && !s.drops.some((q) => q.id === s.mark && !q.down)) s.mark = null;
}
