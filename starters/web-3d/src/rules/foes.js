// The foes: they graze, see, come, wait their turn in a ring, show the blow, strike, rest, and die. How each body does it is a row in src/data/foes.js.
import { FOES } from '../data/foes.js';
import { TAU, clamp, toward, turnTo, wrap } from './maths.js';
import { edge, hurtHero } from './fight.js';
import { hurtThing, keepOff } from './goal.js';

export function makeFoe(G, row, at) {
  const B = FOES[row.body], y = G.land.floor(at[0], at[1], 1e9), yaw = G.R() * TAU, hunts = row.mood === 'hunts' || row.mood === 'raids';
  return {
    id: G.next++, name: row.name, body: row.body, row, B, size: row.size, tint: row.tint, mood: row.mood, shield: !!B.figure.shield,
    p: [at[0], y, at[1]], q: [at[0], y, at[1]], yaw, yawWas: yaw, v: [0, 0, 0], push: [0, 0], home: [at[0], at[1]], hp: row.hp, max: row.hp,
      wide: B.wide * row.size, tall: B.tall * row.size,
    st: hunts ? 'come' : 'graze', t: G.R() * 3, act: null, stun: 0, aware: hunts, calm: 0, wait: 0.6 + G.R(), side: G.R() < 0.5 ? -1 : 1, dead: 0, firm: 0,
      up: false, upT: 0.5 + G.R(), hurt: 9, blocked: 9, pace: 0, met: 0, metSide: 0, goal: null, born: G.t, on: row.mood === 'raids' ? 'thing' : 'hero', cross: 0,
  };
}

const strikers = (G) => G.foes.reduce((n, f) => n + (!f.dead && (f.st === 'wind' || f.st === 'strike') ? 1 : 0), 0);

/** Whom he is after: the hero; or, when he raids, the thing that is guarded, until the hero has struck him or stands in his way. */
function mark(G, f) {
  const T = G.thing, h = G.hero; if (f.mood !== 'raids' || !T) return h;
  if (f.st !== 'wind' && f.st !== 'strike') f.on = T.hp > 0 && (h.dead || (f.cross < G.t && edge(h, f) > 0.9)) ? 'thing' : 'hero';
  return f.on === 'thing' ? T : h;
}

export function stepFoe(G, f, dt) {
  const h = G.hero, B = f.B, L = G.land;
  f.q = f.p.slice(); f.yawWas = f.yaw; f.hurt += dt; f.blocked += dt; f.t -= dt; f.wait -= dt; f.stun = Math.max(0, f.stun - dt);
  if (f.shield) {
    f.upT -= dt;
    if (!f.aware || f.dead || f.stun > 0 || (f.st !== 'come' && f.st !== 'rouse')) f.up = false;
    else if (f.upT < 0 && edge(h, f) < 6) { f.up = !f.up; const u = 1.3 + G.R() * 1.2; f.upT = f.up ? u : u * (1 - B.guards) / B.guards; }
  }
  const w = f.dead ? { go: 0, way: f.yaw, face: null, quick: 9 } : think(G, f, dt);      // where he wants to be, and what he looks at
  if (f.dead) { f.dead += dt; f.pace = 0; }
  if (f.stun > 0) w.go = 0;
  // ---- moved: round what is in the way, apart from each other, not into deep water ----
  if (w.go > 0 && f.st !== 'strike') {
    if (f.met > 0) w.way += f.metSide * Math.min(1.3, f.met * 3);                                          // he has run against something: round it
    if (L.depth(f.p[0] + Math.sin(w.way) * 0.9, f.p[2] + Math.cos(w.way) * 0.9) > 0.75) { f.metSide ||= f.side; w.way += f.metSide * 1.6; }
  }
  f.pace = toward(f.pace, w.go, w.go > f.pace ? w.quick : w.quick * 1.4, dt); if (w.go === 0 && f.pace < 0.03) f.pace = 0;
  f.v[0] = Math.sin(w.way) * f.pace; f.v[2] = Math.cos(w.way) * f.pace; f.way = w.way;
  f.push[0] = toward(f.push[0], 0, 7, dt); f.push[1] = toward(f.push[1], 0, 7, dt);
  f.p[0] += (f.v[0] + f.push[0]) * dt; f.p[2] += (f.v[2] + f.push[1]) * dt;
  if (!f.dead) for (const o of G.foes)
    if (o !== f && !o.dead) {
      const dx = f.p[0] - o.p[0], dz = f.p[2] - o.p[2], d = Math.hypot(dx, dz) || 1, r = f.wide + o.wide + 0.25;
      if (d < r) { f.p[0] += dx / d * (r - d) * 0.15; f.p[2] += dz / d * (r - d) * 0.15; }
    }
  const met = L.push(f.p, f.wide * 0.9); if (!f.dead) keepOff(G, f.p, f.wide * 0.9);
  if (met && w.go > 0) { if (!(f.met > 0)) f.metSide = f.side; f.met = Math.min(1, f.met + dt * 4); } else f.met = Math.max(0, f.met - dt * 1.5);
  if (!f.dead) f.yaw = turnTo(f.yaw, w.face ?? (f.pace > 0.1 ? w.way : f.yaw), f.st === 'strike' ? 14 : f.st === 'wind' ? 7 : f.aware ? 9 : 4, dt);
  const y = Math.max(-1, L.floor(f.p[0], f.p[2], f.p[1])); f.p[1] = f.p[1] > y + 0.05 ? Math.max(y, f.p[1] - 7 * dt) : toward(f.p[1], y, 18, dt);
}

function think(G, f, dt) {
  const h = mark(G, f), thing = h === G.thing, B = f.B, run = f.row.run, w = { go: 0, way: f.yaw, face: null, quick: 9 };
  const dx = h.p[0] - f.p[0], dz = h.p[2] - f.p[2], far = Math.hypot(dx, dz), d = edge(h, f), to = Math.atan2(dx, dz), alive = (thing || !h.dead) && G.goal.state === 'on';
  // he sees him, and his own kind near him look up too
  if (!f.aware && alive && far < f.row.see * (h.sneaks ? 0.42 : 1) * (Math.abs(wrap(to - f.yaw)) < 1.3 || far < 4 ? 1 : 0.55)) {
    f.aware = true; f.st = 'rouse'; f.t = 0.45; G.say({ k: 'rouse', who: f.id, sound: B.sound, at: f.p.slice() });
    for (const o of G.foes)
      if (o !== f && !o.dead && o.name === f.name && !o.aware && Math.hypot(o.p[0] - f.p[0], o.p[2] - f.p[2]) < 14) {
        o.aware = true; o.st = 'rouse'; o.t = 0.5 + G.R() * 0.5;
      }
  }
  f.calm = f.aware && (!alive || (f.mood !== 'hunts' && f.mood !== 'raids' && far > f.row.see * 2.1 + 6)) ? f.calm + dt : 0;
  if (f.calm > 3 || (f.calm > 0 && !alive && f.st !== 'strike')) {
    f.aware = false; f.st = 'graze'; f.t = 1; f.calm = 0; f.act = null; f.goal = alive ? f.home.slice() : null; if (!alive) f.home = [f.p[0], f.p[2]];
  }
  switch (f.st) {
    case 'graze':      // about his own things: a few steps, a stop
      if (f.t < 0) { f.goal = f.goal ? null : [f.home[0] + (G.R() - 0.5) * 14, f.home[1] + (G.R() - 0.5) * 14]; f.t = f.goal ? 5 : 2 + G.R() * 4; }
      if (f.goal) {
        const gx = f.goal[0] - f.p[0], gz = f.goal[1] - f.p[2]; w.way = Math.atan2(gx, gz); w.go = B.walk; w.quick = 3;
        if (Math.hypot(gx, gz) < 0.8) { f.goal = null; f.t = 2 + G.R() * 3; }
      }
      break;
    case 'rouse': w.face = to; if (f.t < 0) f.st = f.mood === 'flees' ? 'flee' : 'come'; break;
    case 'flee': w.way = to + Math.PI + Math.sin(G.t * 1.7 + f.id) * 0.5; w.go = run; break;
    case 'open': if (f.t < 0) { f.st = 'come'; f.wait = 0.25; } break;
    case 'flinch': w.face = to; if (f.t < 0) { f.st = 'come'; f.wait = 0.25; } break;
    case 'come': come(G, f, dt, w, d, to, run, h); break;
    case 'wind':
      w.face = to; w.quick = 14; if (f.act.b.far) { w.way = to + Math.PI; w.go = 0.35; }
      if (f.t < 0) {
        const b = f.act.b; f.st = 'strike'; f.act.t = 0;
        f.act.way = b.go > 5 && !thing ? to + clamp(wrap(Math.atan2(h.v[0], h.v[2]) - to), -1, 1) * clamp(h.pace / 14, 0, 0.35) : to;
        G.say({ k: 'strike', who: f.id, sound: B.sound, at: f.p.slice(), what: b.name });
      }
      break;
    case 'strike': {
      const a = f.act, b = a.b; a.t += dt; const u = a.t / b.dur; w.way = w.face = a.way; w.quick = 30; w.go = b.go * (u < 0.85 ? 1 : (1 - u) / 0.15);
      if (b.go > 3 && d < 0.05 && !b.hitTo) w.go = 0;
      if (b.shoots) { if (!a.done && u >= b.hit) { a.done = true; looses(G, f, b); } }
      else if (!a.done && u >= b.hit && u <= (b.hitTo ?? b.hit + 0.14) && d < b.reach && Math.abs(wrap(to - f.yaw)) < 0.95 && Math.abs(h.p[1] - f.p[1]) < f.tall + 0.4) {
        if (thing) { a.done = true; hurtThing(G, f.row.blow * b.k, f.p); break; }
        const was = hurtHero(G, f.row.blow * b.k, { from: f.p, push: b.push, foe: f }); if (was === 'parry') break; if (was !== 'miss') a.done = true;
      }
      if (u >= 1) { f.firm = 0; f.st = 'rest'; f.t = b.rest; f.act = null; f.wait = B.wait[0] + G.R() * (B.wait[1] - B.wait[0]) + b.rest; }
      break;
    }
    case 'rest': w.face = to; w.quick = 3; if (f.t < 0) f.st = 'come'; break;
  }
  return w;
}

/** On his way to the hero (h: or to what is guarded), or round him until it is his turn. */
function come(G, f, dt, w, d, to, run, h) {
  const B = f.B, free = strikers(G) < G.turns && G.t >= (G.turn || 0), arrow = !!B.bites[0].shoots;
  const sight = !arrow || G.land.ray([f.p[0], f.p[1] + 1.4, f.p[2]], [h.p[0], h.p[1] + 1.2, h.p[2]], 0.2, 0.6) >= 1;
  if (f.wait < 0 && free && sight && Math.abs(wrap(to - f.yaw)) < 0.5) {
    const can = B.bites.filter((b) => d < b.from && d > (b.far ?? -9) && !(b.seldom && G.R() > b.seldom));
    if (can.length) {
      const b = can[Math.floor(G.R() * can.length)]; f.act = { b, t: 0, done: false }; f.st = 'wind'; f.up = false; G.turn = G.t + 0.5;
      f.t = f.windFor = b.wind * (0.9 + G.R() * 0.25); G.say({ k: 'warn', who: f.id, sound: B.sound, at: f.p.slice(), wind: f.t }); w.face = to; return;
    }
  }
  if (B.keeps) {      // one who shoots keeps his distance
    w.face = to;
    if (d < B.keeps * 0.7) { w.way = to + Math.PI; w.go = run * 0.7; } else if (d > 18 || !sight) { w.way = to; w.go = run; w.face = null; }
    else { w.way = to + f.side * 1.5; w.go = B.walk; if (G.R() < dt * 0.3) f.side = -f.side; }
    return;
  }
  const ring = f.wait < 0 && free ? 0.7 : B.ring;
  if (d > ring + 0.8) { w.way = to + (ring > 1 ? f.side * clamp(3 / Math.max(1, d), 0, 0.5) : 0); w.go = d > ring + 3 || ring < 1 ? run : run * 0.6; if (d < 6) w.face = to; }
  else if (ring > 1) {
    w.face = to;
    if (d < ring - 1.2) { w.way = to + Math.PI; w.go = run * 0.42; }
    else { w.way = to + f.side * 1.57; w.go = B.walk * 1.3; if (G.R() < dt * 0.35) f.side = -f.side; }
  }
  else { w.face = to; if (d > 0.5) { w.way = to; w.go = run * 0.55; } }
}

function looses(G, f, b) {
  const h = f.on === 'thing' ? { ...G.thing, v: [0, 0, 0] } : G.hero, S = b.shoots,
    from = [f.p[0] + Math.sin(f.yaw) * 0.4, f.p[1] + f.tall * 0.82, f.p[2] + Math.cos(f.yaw) * 0.4],
    d = Math.max(1, Math.hypot(h.p[0] - from[0], h.p[2] - from[2])), t = d / S.v;
  const to = [h.p[0] + h.v[0] * t * 0.6, h.p[1] + 1.15, h.p[2] + h.v[2] * t * 0.6], a = Math.atan2(to[0] - from[0], to[2] - from[2]) + (G.R() - 0.5) * 0.09,
    up = (to[1] - from[1]) / d + S.g * t * 0.5 / S.v;
  G.shots.push({
    id: G.next++, by: 'foe', look: S.look, p: from, q: from.slice(), v: [Math.sin(a) * S.v, up * S.v, Math.cos(a) * S.v], g: S.g, r: S.r, d: f.row.blow * b.k,
    push: b.push, t: 0
  });
  G.say({ k: 'loose', what: 'bow', at: from });
}
