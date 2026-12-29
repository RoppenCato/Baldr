// The rules: plain state in, events out. No screen, no clock, chance only from the seed: so they can be tested, and a bot can play them.
import { TAU, clamp } from '../../base/ease.js';
import { range, seed } from '../../base/rng.js';
import { N } from './numbers.js';
export function make(idea, sd, level = 0, keep = null, view = { w: 360, h: 720 }) { // the state at the beginning of a level
  const W = clamp(view.w, 300, 620), H = Math.max(300, view.h), floor = H - N.ground, hearts = idea.hearts ?? idea.hero.hp ?? N.hearts;
  const s = { t: 0, over: null, end: 0, level, levels: Math.max(1, idea.levels ?? 1), score: keep?.score ?? 0, hearts: keep?.hearts ?? hearts, most: hearts, // these eight every way has
    r: seed(sd * 57 + level * 7), W, H, floor, got: 0, need: Math.round((idea.goal.count ?? 8) * (1 + level * 0.25)), turn: 0, over1: N.over * (1 - level * N.level), wait: 0, ring: W / 2, p: { x: W / 2, y: floor - N.high, px: W / 2, py: floor - N.high } };
  s.ring = place(s); return s;
}
const place = (s) => s.W / 2 + range(s.r, -0.8, 0.8) * N.span;
export function step(s, dt, h) { // 120 times a second. h: what the player wants (the head of src/base/hands.js); the answer: what happened
  const ev = [], p = s.p; if (s.over) return ev; s.t += dt; p.px = p.x; p.py = p.y; // where it was: the picture lies between the two
  if (s.end) { s.end += Math.sign(s.end) * dt; if (Math.abs(s.end) > 1.1) s.over = s.end > 0 ? 'won' : 'lost'; return ev; } // a moment to see how it ended
  s.turn += (dt / s.over1) * TAU; p.x = s.W / 2 + Math.sin(s.turn) * N.span; p.y = s.floor - N.high - Math.cos(s.turn * 2) * 14; s.wait -= dt;
  if ((h.ap || h.taps?.length) && s.wait <= 0) {
    s.wait = N.again;
    if (Math.abs(p.x - s.ring) <= N.ring) { s.got++; s.score += Math.abs(p.x - s.ring) < N.ring / 3 ? 3 : 1; s.over1 *= N.quicker; ev.push({ e: 'take', x: p.x, y: p.y, sound: 'take', pitch: 1 + s.got * 0.04, hold: N.hold.hit }); s.ring = place(s); if (s.got >= s.need) { s.end = 0.001; ev.push({ e: 'goal', x: s.W / 2, y: s.floor - 60, sound: 'lap' }); } } else { s.hearts--; ev.push({ e: 'hurt', x: p.x, y: p.y, sound: 'wrong', hold: N.hold.miss }); if (s.hearts <= 0) s.end = -0.001; }
  }
  return ev;
}
