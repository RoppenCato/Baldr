// The rules of "side". Plain state in, events out; no page, no clock, no chance but the seed's. y grows downward; his y is where his feet are.
import { clamp } from '../../base/ease.js';
import { N } from './numbers.js';
import { make as build, parse } from './levels.js';
const T = N.tile;
export function make(idea, sd, level = 0, keep = null) {
  const drawn = Array.isArray(idea.levels) ? idea.levels : null, rows = drawn ? drawn[level] : build(sd, level, { long: idea.long, foes: idea.foes.length }), l = parse(rows), hearts = idea.hearts ?? idea.hero.hp ?? N.hearts;
  const s = { t: 0, over: null, level, levels: drawn ? drawn.length : Math.max(1, idea.levels), l, W: l.w * T, H: l.h * T, need: idea.goal.kind === 'gather' ? Math.min(idea.goal.count ?? 999, l.things.filter((q) => !q.heart).length) : 0, score: keep?.score ?? 0, taken: 0, felled: 0, all: l.things.filter((q) => !q.heart).length, most: hearts, hearts: keep ? Math.max(keep.hearts, Math.min(hearts, keep.hearts + 1)) : hearts, left: idea.goal.seconds ?? null, end: 0,
    p: { x: l.start.x, y: l.start.y, vx: 0, vy: 0, face: 1, ground: true, edge: 0, keep: 0, up: false, on: null, grace: 0, hurt: 0, gone: 0, run: 0, stride: 0, wish: 0, bounce: 0, thin: false, dead: false, air: 0, drop: 0, blow: 0, again: 0, struck: [], safe: { ...l.start } },
    armed: !!idea.hero.weapon && idea.hero.weapon !== 'none', things: l.things.map((q) => ({ ...q, on: true })), springs: l.springs.map((q) => ({ ...q, t: 0 })), foes: [], movers: [], speed: idea.hero.run ? idea.hero.run : N.run, vjump: idea.hero.jump ? Math.sqrt(2 * N.gravity * idea.hero.jump) : N.jump };
  l.foes.forEach((f, i) => { const d = idea.foes[f.row % Math.max(1, idea.foes.length)]; if (!d) return; const big = d.size ?? N.foe.size, size = big < 6 ? big * N.foe.size : big; s.foes.push({ id: i, d, x: f.x, y: f.y - (d.mood === 'fly' ? 26 : 0), x0: f.x, y0: f.y - (d.mood === 'fly' ? 26 : 0), vx: 0, vy: 0, dir: -1, size, w: size * 0.8, h: size * 0.86, hp: d.hp ?? N.foe.hp, run: d.run ?? N.foe.run, blow: d.blow ?? N.foe.blow, mood: d.mood ?? 'walk', state: 'walk', wait: 0, hurt: 0, dead: 0, phase: i * 0.7, ground: true, spiky: !!d.spiky, warn: 0, step: 0 }); });
  for (const m of l.movers) { let a = m.up ? m.y0 : m.x0, b = a; const free = (v) => { for (let i = 0; i < m.w / T; i++) if (cell(s, m.up ? m.x0 / T + i : v / T + (v > m.x0 ? m.w / T - 1 : 0), m.up ? v / T : m.y0 / T) !== '.') return false; return true; }; while (Math.abs(b - a) < T * 5 && (m.up ? b > T * 3 : b < s.W - m.w) && free(b + (m.up ? -T : T))) b += m.up ? -T : T; if (!m.up) { let c = a; while (a - c < T * 3 && c > 0 && free(c - T)) c -= T; a = c; } s.movers.push({ x: m.up ? m.x0 : a, y: m.y0, w: m.w, up: m.up, a, b, vx: 0, vy: 0, t: 0 }); }
  for (const o of [s.p, ...s.foes, ...s.movers]) { o.px = o.x; o.py = o.y; }
  return s;
}
const cell = (s, x, y) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || x >= s.l.w) return '#'; if (y < 0 || y >= s.l.h) return '.'; return s.l.cells[y][x]; };
export const solidAt = (s, x, y) => cell(s, x / T, y / T) === '#';
const hits = (s, x, y, w, h) => { for (let cy = Math.floor((y - h) / T); cy <= Math.floor((y - 0.01) / T); cy++) for (let cx = Math.floor((x - w / 2) / T); cx <= Math.floor((x + w / 2 - 0.01) / T); cx++) if (cell(s, cx, cy) === '#') return true; return false; };
export function floorUnder(s, x, y, w, most = 400) { // the next thing to stand on below: for the shadow and for the bot
  let best = null; const a = Math.floor((x - w / 2) / T), b = Math.floor((x + w / 2 - 0.01) / T);
  for (let cy = Math.max(0, Math.floor((y - 0.01) / T)); cy < s.l.h && cy * T < y + most; cy++) { for (let cx = a; cx <= b; cx++) { const c = cell(s, cx, cy); if ((c === '#' || c === '=') && cy * T >= y - 0.5) { best = cy * T; break; } } if (best !== null) break; }
  for (const m of s.movers) if (x + w / 2 > m.x && x - w / 2 < m.x + m.w && m.y >= y - 0.5 && (best === null || m.y < best)) best = m.y;
  return best;
}
function hurt(s, ev, from, n = 1) {
  const p = s.p; if (p.grace > 0 || p.gone > 0 || s.over) return;
  s.hearts -= n; p.grace = N.grace; p.hurt = 0.3; p.vx = (p.x < from ? -1 : 1) * N.hop.x; p.vy = -N.hop.y; p.ground = false; p.on = null; p.up = false; p.blow = 0;
  ev.push({ e: 'hurt', x: p.x, y: p.y - 22, sound: 'hurt', hold: N.hold.hurt });
  if (s.hearts <= 0) { p.gone = 0.9; p.dead = true; }
}
function fell(s, f, ev, how, dir) {
  f.hp -= 1; f.hurt = 0.26; const dead = f.hp <= 0;
  if (dead) { f.dead = 0.001; f.how = how; f.vx = dir * 120; f.vy = how === 'stomp' ? 0 : -210; s.felled++; s.score += 20; } else { f.vx = dir * N.blow.push; f.state = 'push'; f.wait = 0.18; f.vy = -90; }
  ev.push({ e: dead ? 'kill' : 'hit', x: f.x, y: f.y - f.h / 2, foe: f, dir, how, sound: dead && how === 'stomp' ? 'pop' : dead ? 'kill' : 'hit', hold: dead ? N.hold.kill : N.hold.blow });
}
export function step(s, dt, h) {
  const ev = [], p = s.p, l = s.l; if (s.over) return ev;
  for (const o of [p, ...s.foes, ...s.movers]) { o.px = o.x; o.py = o.y; }
  s.t += dt;
  if (s.end > 0) { s.end += dt; p.vx = 0; p.vy = Math.min(N.fall, p.vy + N.gravity * dt); moveY(s, p, dt, null); if (s.end > 1.5) s.over = 'won'; return ev; } // he has it: a moment to be glad
  if (s.left !== null && (s.left -= dt) <= 0) { s.left = 0; s.over = 'lost'; return ev; }
  for (const m of s.movers) { m.t += dt; const far = m.b - m.a, k = far ? 0.5 - 0.5 * Math.cos((m.t * 110) / Math.abs(far)) : 0, v = m.a + far * k; if (m.up) { m.vy = (v - m.y) / dt; m.y = v; } else { m.vx = (v - m.x) / dt; m.x = v; } } // the quickest 55 a second
  if (p.gone > 0) { // fallen or out of hearts: a breath, then back to firm ground
    p.gone -= dt; if (p.dead) { p.vy = Math.min(N.fall, p.vy + N.gravity * dt); p.y += p.vy * dt * 0.6; }
    if (p.gone <= 0) { if (s.hearts <= 0) { s.over = 'lost'; return ev; } Object.assign(p, { x: p.safe.x, y: p.safe.y, vx: 0, vy: 0, ground: true, on: null, grace: 1.4, keep: 0, px: p.safe.x, py: p.safe.y }); ev.push({ e: 'back', x: p.x, y: p.y }); }
    foes(s, dt, ev); return ev;
  }
  // his wish
  p.grace = Math.max(0, p.grace - dt); p.hurt = Math.max(0, p.hurt - dt); p.edge = Math.max(0, p.edge - dt); p.keep = Math.max(0, p.keep - dt); p.drop = Math.max(0, p.drop - dt); p.again = Math.max(0, p.again - dt);
  const x = p.hurt > 0.12 ? 0 : clamp(h.x, -1, 1), want = x * s.speed, gain = N.gain * (p.ground ? 1 : N.air) * dt;
  if (p.hurt <= 0.12) p.vx = p.vx < want ? Math.min(want, p.vx + gain) : Math.max(want, p.vx - gain);
  if (x) p.face = x > 0 ? 1 : -1;
  const pressed = h.ap || h.upp, holds = h.a || h.up; s.held = holds;
  if (pressed) p.keep = N.buffer;
  if ((h.down || h.y > 0.6) && pressed && p.ground && p.thin) { p.drop = 0.18; p.ground = false; p.keep = 0; p.edge = 0; p.on = null; p.y += 1; }
  if (p.ground) p.edge = N.edge;
  if (p.keep > 0 && p.edge > 0 && p.drop <= 0) { p.vy = -s.vjump + (p.on ? Math.min(0, p.on.vy) : 0); if (p.on) p.vx += p.on.vx * 0.6; p.keep = 0; p.edge = 0; p.ground = false; p.on = null; p.up = true; ev.push({ e: 'jump', x: p.x, y: p.y, sound: 'jump', pitch: 1 }); }
  if (p.up && !holds && p.vy < 0) { p.vy *= N.cut; p.up = false; }
  if (p.vy >= 0) p.up = false;
  // the blow
  if (s.armed) {
    if (h.bp) p.wish = N.blow.keep; p.wish = Math.max(0, (p.wish ?? 0) - dt);
    if (p.wish > 0 && p.again <= 0) { p.wish = 0; p.blow = 0.0001; p.again = N.blow.time; p.struck = []; ev.push({ e: 'swing', x: p.x, y: p.y, face: p.face, sound: 'swing' }); }
    if (p.blow > 0) { p.blow += dt; if (p.blow >= N.blow.from && p.blow <= N.blow.to) for (const f of s.foes) if (!f.dead && !p.struck.includes(f.id) && Math.abs(f.y - f.h / 2 - (p.y - 20)) < 20 + f.h / 2 && (f.x - p.x) * p.face > -8 && (f.x - p.x) * p.face < N.blow.reach + f.w / 2) { p.struck.push(f.id); fell(s, f, ev, 'blow', p.face); } if (p.blow > N.blow.time) p.blow = 0; }
  }
  // the way he goes
  if (p.on) { const m = p.on; p.x += m.vx * dt; p.y = m.y; if (hits(s, p.x, p.y, N.w, N.h)) p.x -= m.vx * dt; }
  const nx = p.x + p.vx * dt;
  if (!hits(s, nx, p.y, N.w, N.h)) p.x = nx;
  else { let up = 0; if (p.vy >= 0) for (let i = 1; i <= N.step; i++) if (!hits(s, nx, p.y - i, N.w, N.h)) { up = i; break; } if (up && !p.ground) { p.y -= up; p.x = nx; } else { const d = Math.sign(p.vx), e = p.x + (d * N.w) / 2; p.x = d > 0 ? Math.floor((e + 0.02) / T) * T + T - N.w / 2 - 0.01 : Math.ceil((e - 0.02) / T) * T - T + N.w / 2 + 0.01; if (hits(s, p.x, p.y, N.w, N.h)) p.x = nx - p.vx * dt; p.vx = 0; } }
  const was = p.ground, speed = p.vy;
  p.vy = Math.min(N.fall, p.vy + N.gravity * dt); moveY(s, p, dt, ev);
  if (p.ground && !was) { ev.push({ e: 'land', x: p.x, y: p.y, hard: speed, sound: speed > 250 ? 'land' : 'step', vol: clamp(speed / 600, 0.3, 1) }); }
  if (p.ground) { p.run += Math.abs(p.vx) * dt; p.stride += Math.abs(p.vx) * dt; p.air = 0; if (p.run > 46) { p.run -= 46; ev.push({ e: 'step', x: p.x, y: p.y, sound: 'step', vol: 0.7 }); } } else p.air += dt;
  if (p.ground && !p.on && !p.thin && cell(s, p.x / T, p.y / T) === '#' && cell(s, (p.x - 24) / T, p.y / T) === '#' && cell(s, (p.x + 24) / T, p.y / T) === '#' && ![-1, 0, 1].some((i) => cell(s, p.x / T + i, p.y / T - 0.5) === '^')) p.safe = { x: p.x, y: p.y };
  p.x = clamp(p.x, N.w / 2, s.W - N.w / 2);
  // what he meets
  for (const q of s.springs) { q.t = Math.max(0, q.t - dt); if (p.vy >= 0 && Math.abs(p.x - q.x) < 20 && p.y > q.y - 13 && p.y <= q.y + 1) { p.vy = -N.spring; p.ground = false; p.on = null; p.up = false; p.edge = 0; q.t = 0.4; ev.push({ e: 'spring', x: q.x, y: q.y, sound: 'jump', pitch: 1.5 }); } }
  for (const q of s.things) if (q.on && Math.abs(p.x - q.x) < 24 && Math.abs(p.y - 21 - q.y) < 32) { if (q.heart && s.hearts >= s.most) continue; q.on = false; if (q.heart) s.hearts++; else { s.taken++; s.score += 10; s.row = s.t - (s.lastTake ?? -9) < 0.9 ? (s.row ?? 0) + 1 : 0; s.lastTake = s.t; } ev.push({ e: 'take', x: q.x, y: q.y, heart: q.heart, sound: 'take', pitch: 1 + Math.min(12, s.row ?? 0) * 0.045 }); }
  for (let cx = Math.floor((p.x - 8) / T); cx <= Math.floor((p.x + 8) / T); cx++) if (cell(s, cx, (p.y - 4) / T) === '^' && p.y > Math.floor((p.y - 4) / T) * T + 17) { hurt(s, ev, p.x - p.face * 10); break; }
  if (p.y > s.H + 60) { s.hearts--; p.gone = 0.55; p.dead = false; ev.push({ e: 'hurt', pit: true, x: p.x, y: s.H, sound: 'hurt' }); return ev; }
  if (s.l.flag && Math.abs(p.x - l.flag.x) < 24 && Math.abs(p.y - l.flag.y) < 70) { if (s.taken >= s.need) { s.end = dt; p.grace = 9; s.score += s.hearts * 25; ev.push({ e: 'goal', x: l.flag.x, y: l.flag.y, sound: 'lap', hold: 0.05 }); } else if (!s.told || s.t - s.told > 2.5) { s.told = s.t; ev.push({ e: 'need', x: l.flag.x, y: l.flag.y - 60, n: s.need - s.taken }); } }
  foes(s, dt, ev);
  return ev;
}
function moveY(s, p, dt, ev) {
  const from = p.y, to = p.y + p.vy * dt; p.ground = false; p.thin = false;
  if (p.vy < 0) { // up: a head that catches a corner is helped round it
    if (!hits(s, p.x, to, N.w, N.h)) { p.y = to; p.on = null; return; }
    for (let i = 1; i <= N.nudge; i++) for (const d of [1, -1]) if (!hits(s, p.x + i * d, to, N.w, N.h)) { p.x += i * d; p.y = to; return; }
    p.y = Math.ceil((to - N.h) / T) * T + N.h + 0.01; if (p.vy < -160) ev?.push({ e: 'bump', x: p.x, y: p.y - N.h, sound: 'land', vol: 0.4 }); p.vy = 0; p.up = false; return;
  }
  const a = Math.floor((p.x - N.w / 2) / T), b = Math.floor((p.x + N.w / 2 - 0.01) / T), row = Math.floor(to / T);
  let best = null, on = null, thin = false;
  for (let cy = Math.floor((from - 0.01) / T); cy <= row; cy++) for (let cx = a; cx <= b; cx++) { const c = cell(s, cx, cy), y = cy * T; if (y < from - 0.6 || y > to + 0.001) continue; if (c === '#' || (c === '=' && p.drop <= 0)) if (best === null || y < best || (y === best && c === '#')) { best = y; thin = c !== '#'; on = null; } }
  for (const m of s.movers) { if (p.drop > 0 || p.x + N.w / 2 <= m.x || p.x - N.w / 2 >= m.x + m.w) continue; if ((p.on === m || (from <= m.py + 1.5 && to >= m.y - 1.5)) && (best === null || m.y <= best)) { best = m.y; on = m; thin = true; } }
  if (best !== null) { p.y = best; p.vy = 0; p.ground = true; p.on = on; p.thin = thin; } else { p.y = to; p.on = null; }
}
function foes(s, dt, ev) {
  const p = s.p, F = N.foe, C = F.charge;
  for (const f of s.foes) {
    f.hurt = Math.max(0, f.hurt - dt); f.warn = Math.max(0, f.warn - dt * 4);
    if (f.dead) { if (f.dead < 3) f.dead += dt; if (f.how !== 'stomp') { f.vy += N.gravity * 0.7 * dt; f.x += f.vx * dt; f.y += f.vy * dt; } continue; }
    if (Math.abs(f.x - p.x) > 700) continue; // far off nothing stirs
    f.wait = Math.max(0, f.wait - dt);
    const ahead = (d) => { const e = f.x + (d * f.w) / 2 + d * 4; return !solidAt(s, e, f.y - 8) && !solidAt(s, e, f.y - f.h * 0.6) && ['#', '='].includes(cell(s, e / T, (f.y + 6) / T)) && cell(s, e / T, (f.y - 6) / T) !== '^'; };
    let v = 0;
    if (f.mood === 'fly') { f.step += dt; const far = f.d.far ?? 60; f.x = f.x0 + Math.sin(f.step * (f.run / 46) * 1.1 + f.phase) * far; f.y = f.y0 + Math.sin(f.step * 2.3 + f.phase) * 14; f.dir = Math.cos(f.step * (f.run / 46) * 1.1 + f.phase) > 0 ? 1 : -1; v = f.run; } else {
      if (f.state === 'push') { v = f.vx; f.vx *= Math.exp(-7 * dt); if (f.wait <= 0) f.state = 'walk'; } else if (f.state === 'tell') { if (f.wait <= 0) { f.state = 'charge'; f.wait = 1.5; } f.warn = 1; } else if (f.state === 'charge') { v = f.dir * f.run * C.k; if (f.wait <= 0 || !ahead(f.dir)) { f.state = 'rest'; f.wait = C.rest; } } else if (f.state === 'rest') { if (f.wait <= 0) f.state = 'walk'; } else {
        if (!ahead(f.dir)) f.dir = -f.dir; v = ahead(f.dir) ? f.dir * f.run : 0;
        if (f.mood === 'charge' && Math.abs(p.y - f.y) < 40 && Math.abs(p.x - f.x) < C.see && p.gone <= 0 && f.wait <= 0) { f.dir = p.x > f.x ? 1 : -1; if (ahead(f.dir)) { f.state = 'tell'; f.wait = C.tell; ev.push({ e: 'warn', x: f.x, y: f.y - f.h - 12, foe: f, sound: 'warn' }); v = 0; } }
        if (f.mood === 'hop') { if (f.ground && f.wait <= 0) { f.vy = -F.hop; f.ground = false; f.wait = 0.9; } if (f.ground) v = 0; }
      }
      f.vy += N.gravity * dt; const e = f.x + v * dt; if (!solidAt(s, e + (Math.sign(v) * f.w) / 2, f.y - 6)) f.x = e; else if (f.state === 'walk') f.dir = -f.dir;
      const y = f.y + f.vy * dt; f.ground = false; if (f.vy >= 0 && ['#', '='].includes(cell(s, f.x / T, y / T)) && Math.floor(y / T) * T >= f.y - 0.6) { f.y = Math.floor(y / T) * T; f.vy = 0; f.ground = true; } else f.y = y;
      if (f.y > s.H + 90) { f.dead = 9; continue; } f.step += Math.abs(v) * dt; f.v = v;
    }
    if (p.gone > 0 || s.end > 0 || s.over) continue;
    if (Math.abs(p.x - f.x) < (N.w + f.w) / 2 - 3 && p.y > f.y - f.h + 2 && p.y - N.h < f.y - 3) {
      if (p.vy > 30 && p.y < f.y - f.h * 0.35 && !f.spiky) { p.vy = -N.stomp.bounce; p.y = Math.min(p.y, f.y - f.h + 1); fell(s, f, ev, 'stomp', p.x < f.x ? 1 : -1); p.up = false; p.bounce = 0.12; } else if (f.hurt <= 0) hurt(s, ev, f.x, f.blow);
    }
  }
  if (p.bounce > 0) { p.bounce -= dt; if (s.held && p.vy < 0) { p.vy = -N.stomp.high; p.bounce = 0; } }
}
export function copy(s) { // what moves is copied, the level is shared: for a bot that tries things out
  const foes = s.foes.filter((f) => !f.dead && Math.abs(f.x - s.p.x) < 420).map((f) => ({ ...f })), movers = s.movers.map((m) => ({ ...m })), on = s.p.on ? movers[s.movers.indexOf(s.p.on)] : null;
  return { ...s, p: { ...s.p, on, struck: [...s.p.struck], safe: { ...s.p.safe } }, foes, movers, springs: s.springs.map((q) => ({ ...q })), things: s.things.filter((q) => q.on && Math.abs(q.x - s.p.x) < 420).map((q) => ({ ...q })) };
}
