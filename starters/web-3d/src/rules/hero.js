// The hero: where his hands and feet go. One step at a time, pure: stepHero(G, I, dt) with I = what the hands ask for (see src/ui/hands.js, or the bot):
//   x, z      -1 to 1, to his right and forward as he looks        yaw, pitch   where he looks (pitch: down is more)          sprint, sneak, strike, guard   held down
//   press     { strike, jump, dodge }: pressed since the last step    aim    the place in the world under the cross, or null     help   0 to 1: how much a blow or a shot helps itself to a mark (touch, pad)
import { HERO as K } from '../data/hero.js';
import { WEAPONS } from '../data/weapons.js';
import { clamp, smooth, toward, turnTo, wrap } from './maths.js';
import { edge, hurtFoe } from './fight.js';
import { keepOff } from './goal.js';

export function makeHero(spec, at) {
  return {
    p: [at.x, at.y, at.z], q: [at.x, at.y, at.z], yaw: Math.PI, yawWas: Math.PI, look: Math.PI, pitch: 0, v: [0, 0, 0], shove: [0, 0],
    hp: spec.hero.hp, max: spec.hero.hp, breath: K.breath, spent: 9, unhurt: 99, warm: false,
    ground: true, off: 0, air: 0, lead: 1, way: 0, swims: false, sneaks: false, sprints: false, pace: 0,
    act: null, chain: 0, chainT: 9, want: { strike: 9, jump: 9, dodge: 9 }, guard: 0, blocked: 9, parried: 9, dash: null, draw: 0, held: 0, wind: 0, dead: 0,
    weapon: spec.hero.weapon, shield: spec.hero.shield,
  };
}
const spend = (h, n) => { h.breath = Math.max(0, h.breath - n); h.spent = 0; };

/** The foe a blow would go to: near enough, and to the side he looks or walks to. */
export function mark(G, yaw, reach, wide) {
  const h = G.hero; let best = null, score = 1e9;
  for (const f of G.foes) {
    if (f.dead) continue;
    const d = edge(h, f), a = Math.abs(wrap(Math.atan2(f.p[0] - h.p[0], f.p[2] - h.p[2]) - yaw));
    if (d > reach || a > wide || Math.abs(f.p[1] - h.p[1]) > 2.2 + d * 0.3) continue;
    const s = d + a * 1.6; if (s < score) { score = s; best = f; }
  }
  return best;
}

export function stepHero(G, I, dt) {
  const h = G.hero, C = G.spec.can, W = WEAPONS[h.weapon], L = G.land, say = G.say;
  h.q = h.p.slice(); h.yawWas = h.yaw; h.look = I.yaw; h.pitch = I.pitch;
  for (const k in h.want) h.want[k] = I.press?.[k] ? 0 : h.want[k] + dt;
  h.spent += dt; h.unhurt += dt; h.chainT += dt; h.blocked += dt; h.parried += dt;
  if (h.dead) { h.dead += dt; h.v[0] = h.v[2] = 0; fall(G, dt); return; }

  // breath comes back when he does nothing hard; a wound mends when nobody has hurt him for a while, and wholly by a fire
  if (h.spent > K.breathWait) h.breath = Math.min(K.breath, h.breath + K.breathBack * dt * (h.guard ? 0.5 : 1));
  h.warm = G.fires.some((f) => Math.hypot(f.x - h.p[0], f.z - h.p[2]) < K.fireNear);
  const mend = h.warm && h.unhurt > 2 ? K.fireMend : h.unhurt > K.mendAfter && h.hp < h.max * K.mendTo ? K.mend : 0;
  if (mend) h.hp = Math.min(h.max, h.hp + mend * dt * h.max / 100);

  // what he wants: a way over the ground, and how fast
  const m = Math.min(1, Math.hypot(I.x, I.z)), sn = Math.sin(I.yaw), cs = Math.cos(I.yaw);
  let wx = 0, wz = 0; if (m > 0.05) { const l = Math.hypot(I.x, I.z); wx = (sn * I.z - cs * I.x) / l; wz = (cs * I.z + sn * I.x) / l; }
  const goes = m > 0.05 ? Math.atan2(wx, wz) : null;
  const depth = L.depth(h.p[0], h.p[2]), swims = depth > 1.25 && h.p[1] < -1.0;
  if (swims !== h.swims) { h.swims = swims; say({ k: 'splash', at: h.p.slice(), big: 1 }); }
  const bow = !!W.shoots?.draw;
  h.sneaks = !!(I.sneak && C.sneak && !swims);

  // ---- guard, and the drawn bow ----
  const guards = I.guard && C.guard && !bow && !swims && !h.dash && !(h.act && h.act.t < h.act.dur * 0.75);
  h.guard = guards ? h.guard + dt : 0; if (guards && h.guard <= dt) say({ k: 'guard', at: h.p.slice() });
  if (bow && C.strike && !swims) {
    const asks = I.guard || I.strike;
    if (asks && !h.act && !h.dash) { if (!h.draw) say({ k: 'draw', at: h.p.slice() }); h.draw = Math.min(1, h.draw + dt / W.shoots.draw); }
    const loose = h.draw > 0.18 && ((I.guard && I.press?.strike) || (!I.guard && !I.strike && h.byStrike));      // the button let go; or the guard held and the blow pressed
    if (loose) {
      shoot(G, I, W, 0.22 + 0.78 * h.draw * h.draw, 0.55 + 0.45 * h.draw); h.draw = 0;
      h.act = { name: 'loose', kind: 'loose', t: 0, dur: 0.30, hit: 0, done: true, free: true, W };
    }
    else if (!asks) h.draw = 0;
    h.byStrike = I.strike && !I.guard;
  }
  const faces = guards || h.draw > 0 || G.spec.view === 'eyes';

  // ---- dodge ----
  if (C.dodge && h.want.dodge < K.kept && !h.dash && !swims && h.breath > 2 && (h.ground || h.off < 0.2) && !(h.act && h.act.t < h.act.dur * h.act.hit)) {
    h.want.dodge = 9; spend(h, K.dashCost); h.act = null; h.wind = 0; h.held = 0; h.draw = 0;
    const a = goes === null ? h.yaw + Math.PI : goes;
    h.dash = { t: 0, a, rel: wrap(a - h.yaw) }; say({ k: 'dodge', at: h.p.slice() });
  }

  // ---- blows ----
  if (C.strike && !bow && !swims && !h.dash) blows(G, I, dt, h, W, goes, guards);
  else if (h.act) { h.act.t += dt; if (h.act.t >= h.act.dur) h.act = null; }

  // ---- where he turns ----
  if (h.act?.face !== undefined) h.yaw = turnTo(h.yaw, h.act.face, K.turnBlow, dt);
  else if (faces || h.wind) h.yaw = turnTo(h.yaw, I.yaw, K.turnFace, dt);
  else if (goes !== null && !h.dash) h.yaw = turnTo(h.yaw, goes, h.ground ? K.turnFree : 5, dt);

  // ---- how fast ----
  const own = G.spec.hero.run / K.run;      // the idea's own run lays over all his paces
  let top = K.run * own; h.sprints = false;
  if (swims) top = K.swim;
  else if (h.sneaks) top = K.sneak;
  else if (guards) top = K.guard;
  else if (h.draw > 0) top = K.aim;
  else if (h.wind) top = K.guard;
  else if (I.sprint && m > 0.6 && h.breath > 0.5 && (!faces || I.z > 0.3)) { top = K.sprint * own; h.sprints = true; spend(h, K.sprintCost * dt); h.spent = 0.3; }
  else if (m < 0.55) top = K.walk + (K.run * own - K.walk) * smooth(0.3, 0.55, m);
  if (faces && goes !== null) { const b = Math.cos(goes - I.yaw); if (b < 0) top *= 1 + b * (1 - K.back / K.run); }
  let vx = wx * top, vz = wz * top;
  if (h.act && !h.act.free) vx = vz = 0;
  if (depth > 0.3 && !swims) { const k = 1 - K.wade * smooth(0.3, 1.2, depth); vx *= k; vz *= k; }
  if (h.ground && (vx || vz)) {
    const l = Math.hypot(vx, vz), up = (L.floor(h.p[0] + vx / l * 0.5, h.p[2] + vz / l * 0.5, h.p[1]) - h.p[1]) / 0.5, k = 1 - 0.38 * smooth(0.25, 0.95, up);
    vx *= k; vz *= k;
  }
  if (h.ground || swims) {
    h.v[0] = toward(h.v[0], vx, K.quick, dt); h.v[2] = toward(h.v[2], vz, K.quick, dt);
    if (!vx && !vz && Math.hypot(h.v[0], h.v[2]) < 0.05) h.v[0] = h.v[2] = 0;
  }
  else { const k = h.way > 1 ? 1.4 : 3, s = h.way > 1 ? 1 : K.hop; h.v[0] = toward(h.v[0], vx * s, k, dt); h.v[2] = toward(h.v[2], vz * s, k, dt); }
  let ax = h.v[0], az = h.v[2];
  if (h.dash) {
    const d = h.dash; d.t += dt; const s = K.dash * (1 - 0.62 * d.t / K.dashLong); ax = Math.sin(d.a) * s; az = Math.cos(d.a) * s; h.v[0] = ax * 0.4;
    h.v[2] = az * 0.4; if (d.t >= K.dashLong) h.dash = null;
  }
  if (h.act?.step) { const a = h.act, long = a.dur * a.hit; if (a.t < long) { ax += Math.sin(a.face) * a.step / long; az += Math.cos(a.face) * a.step / long; } }
  h.shove[0] = toward(h.shove[0], 0, 7, dt); h.shove[1] = toward(h.shove[1], 0, 7, dt); ax += h.shove[0]; az += h.shove[1];
  h.pace = Math.hypot(h.v[0], h.v[2]);

  // ---- jump ----
  if (C.jump && h.want.jump < K.early && !swims && !h.dash && (h.ground || h.off < K.late) && !(h.act && h.act.t < h.act.dur * h.act.hit)) {
    h.want.jump = 9; h.v[1] = K.jump; h.ground = false; h.off = 1; h.air = 0; h.way = h.pace; h.lead = -h.lead; h.act = null; spend(h, K.jumpCost);
    say({ k: 'jump', at: h.p.slice() });
  }
  // ---- moved, out of what is solid, and onto the ground ----
  h.p[0] += ax * dt; h.p[2] += az * dt;
  for (const f of G.foes)
    if (!f.dead) {
      const dx = h.p[0] - f.p[0], dz = h.p[2] - f.p[2], d = Math.hypot(dx, dz) || 1, r = K.wide + f.wide * 0.85;
      if (d < r && Math.abs(f.p[1] - h.p[1]) < f.tall) { h.p[0] += dx / d * (r - d) * 0.6; h.p[2] += dz / d * (r - d) * 0.6; }
    }
  L.push(h.p, K.wide); keepOff(G, h.p, K.wide);
  // too steep to stand on: he slides
  if (h.ground && L.floor(h.p[0], h.p[2], h.p[1]) === L.ground(h.p[0], h.p[2])) {
    const e = 0.6, gx = (L.ground(h.p[0] + e, h.p[2]) - L.ground(h.p[0] - e, h.p[2])) / (2 * e),
      gz = (L.ground(h.p[0], h.p[2] + e) - L.ground(h.p[0], h.p[2] - e)) / (2 * e), s = Math.hypot(gx, gz);
    if (s > 0.95) { const v = 9 * (s - 0.95) + 1.5; h.p[0] -= gx / s * v * dt; h.p[2] -= gz / s * v * dt; }
  }
  fall(G, dt);
}

function fall(G, dt) {
  const h = G.hero, L = G.land;
  if (h.swims && !h.dead) { h.v[1] = 0; h.p[1] = Math.max(L.ground(h.p[0], h.p[2]), toward(h.p[1], -1.32, 6, dt)); h.ground = true; h.off = 0; return; }
  const f = L.floor(h.p[0], h.p[2], h.p[1]);
  if (h.ground && h.v[1] <= 0 && h.p[1] - f < 0.45) { h.p[1] = f < h.p[1] ? f : toward(h.p[1], f, 30, dt); h.off = 0; h.air = 0; return; }
  if (h.ground) { h.ground = false; h.air = 0; h.way = h.pace; h.off = 0; h.v[1] = 0; }
  h.off += dt; h.air += dt; h.v[1] -= K.fall * dt; h.p[1] += (h.v[1] + K.fall * dt * 0.5) * dt;
  if (h.p[1] <= f && h.v[1] <= 0) {
    h.p[1] = f; h.ground = true; G.say({ k: 'land', at: h.p.slice(), hard: clamp(-h.v[1] / 12, 0, 1), wet: L.depth(h.p[0], h.p[2]) > 0 }); h.v[1] = 0;
    h.off = 0; h.landed = G.t;
  }
}

function blows(G, I, dt, h, W, goes, guards) {
  const a = h.act;
  if (a) {
    a.t += dt;
    if (!a.done && a.t >= a.dur * a.hit) { a.done = true; strikes(G, I, h, W, a); }
    if (a.t > a.dur * a.hit + 0.14) a.free = true;                       // the blow is through: his feet are his own again
    if (a.t >= a.dur) h.act = null;
  }
  // held on after the blow: he winds up for the great one, and it falls as the button is let go
  if (I.strike && !guards && (!h.act || h.act.free)) {
    h.held += dt;
    if (h.held > 0.40 && W.great && h.breath > 4) { if (!h.wind) G.say({ k: 'wind', at: h.p.slice() }); h.wind = Math.min(1, h.wind + dt / 0.5); h.act = null; }
  }
  if (!I.strike) { if (h.wind >= 0.5) begin(G, I, h, W, W.great, 'great', goes); h.wind = 0; h.held = 0; }
  if (h.want.strike < K.kept && (!h.act || h.act.t > h.act.dur * K.next) && !h.wind) {
    h.want.strike = 9; h.chain = h.chainT < 0.35 ? (h.chain + 1) % W.blows.length : 0;
    begin(G, I, h, W, W.blows[h.chain], h.chain === W.blows.length - 1 && W.blows.length > 1 ? 'last' : 'cut', goes);
  }
}
function begin(G, I, h, W, B, kind, goes) {
  const [track, dur, hit, k, push, cost] = B, weak = h.breath < 1, flies = W.shoots && kind !== 'great';
  spend(h, cost ?? W.cost);
  const side = goes ?? I.yaw;      // the way he walks says whom he means, else the way he looks
  const f = flies ? mark(G, I.yaw, W.shoots.far, 0.2 + 0.5 * I.help) : mark(G, side, W.reach + K.reachOut * (0.6 + 0.4 * I.help), K.reachWide * (0.75 + 0.45 * I.help));
  const face = f && !(flies && !I.help) ? Math.atan2(f.p[0] - h.p[0], f.p[2] - h.p[2]) : flies ? I.yaw : side;
  const step = f ? clamp(edge(h, f) - W.reach * 0.55, 0, W.step) : W.step * 0.35;
  h.act = {
    name: track, kind, t: 0, dur: dur * (weak ? 1.3 : 1), hit, k: k * (weak ? 0.6 : 1), push, face, step: h.ground ? step : 0, foe: f?.id, done: false,
    free: false, W
  };
  h.chainT = -dur; G.say({ k: 'swing', what: W.sound, kind, at: h.p.slice() });
}
function strikes(G, I, h, W, a) {
  if (W.shoots && a.kind !== 'great') { shoot(G, I, W, 1, 1, a); return; }
  const great = a.kind === 'great', ring = great && W.ring; let n = 0;
  for (const f of G.foes) {
    if (f.dead) continue;
    const d = edge(h, f), w = Math.abs(wrap(Math.atan2(f.p[0] - h.p[0], f.p[2] - h.p[2]) - h.yaw)), arc = great ? W.arc * 1.35 : W.arc;
    if ((ring ? d > ring : d > W.reach + 0.25 || w > arc + Math.atan2(f.wide, Math.max(0.3, d + f.wide))) || Math.abs(f.p[1] - h.p[1]) > 1.9) continue;
    hurtFoe(G, f, W.d * a.k, { push: a.push * W.k, from: h.p, big: a.kind !== 'cut', what: W.sound }); n++;
  }
  if (great && n && G.hold > K.stop.fell) G.hold = K.stop.great;
  if (ring) G.say({ k: 'burst', at: h.p.slice(), r: ring });
  if (n) return;
  const q = [h.p[0] + Math.sin(h.yaw) * 1.1, h.p[1] + 1.1, h.p[2] + Math.cos(h.yaw) * 1.1],
    s = G.land.near(q[0], q[2]).find((o) => q[1] < o.top && Math.hypot(o.x - q[0], o.z - q[2]) < o.r + 0.45);
  if (s) G.say({ k: 'thud', what: s.what, at: q });
}
/** Something flies from his hand: to what the cross is on, or with `help` to a foe near the line, a little before it. */
function shoot(G, I, W, kd, kv, a) {
  const h = G.hero, S = W.shoots, yaw = I.yaw, v = S.v * kv;
  const from = [h.p[0] + Math.sin(yaw) * 0.45 - Math.cos(yaw) * 0.08, h.p[1] + 1.48, h.p[2] + Math.cos(yaw) * 0.45 + Math.sin(yaw) * 0.08];
  let to = I.aim || [from[0] + Math.sin(yaw) * Math.cos(I.pitch) * 40, from[1] - Math.sin(I.pitch) * 40, from[2] + Math.cos(yaw) * Math.cos(I.pitch) * 40];
  let foe = a?.foe !== undefined && I.help > 0 ? G.foes.find((f) => f.id === a.foe && !f.dead) : null;
  if (!foe && I.help > 0) foe = mark(G, Math.atan2(to[0] - from[0], to[2] - from[2]), S.far, 0.05 + 0.13 * I.help);
  if (foe) {
    const t = Math.hypot(foe.p[0] - from[0], foe.p[2] - from[2]) / v;
    to = [foe.p[0] + foe.v[0] * t * 0.9, foe.p[1] + foe.tall * 0.58, foe.p[2] + foe.v[2] * t * 0.9];
  }
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], flat = Math.hypot(dx, dz) || 1, t = Math.min(2, flat / v),
    up = dy / flat + (S.g * t * 0.5) / v, l = Math.hypot(1, up);
  G.shots.push({
    id: G.next++, by: 'hero', look: S.look, p: from, q: from.slice(), v: [dx / flat / l * v, up / l * v, dz / flat / l * v], g: S.g, r: S.r, d: S.d * kd,
    push: kd > 0.7 ? 3 : 1.4, t: 0
  });
  G.say({ k: 'loose', what: W.sound, at: from });
}
