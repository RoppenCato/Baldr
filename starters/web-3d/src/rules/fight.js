// What a blow does, to a foe and to him, and what flies. The weapons are rows in src/data/weapons.js, the foes in src/data/foes.js.
import { HERO as K } from '../data/hero.js';
import { clamp, wrap } from './maths.js';
import { hurtThing } from './goal.js';

/** Metres from the hero's edge to the foe's. */
export const edge = (h, f) => Math.hypot(f.p[0] - h.p[0], f.p[2] - h.p[2]) - (h.wide || K.wide) - f.wide;

export function hurtFoe(G, f, d, { push = 2, from, big = false, what = 'blade' }) {
  const h = G.hero, a = Math.atan2(f.p[0] - from[0], f.p[2] - from[2]), sa = Math.sin(a), ca = Math.cos(a);
  const front = Math.abs(wrap(a + Math.PI - f.yaw)) < 1.1;
  if (f.shield && f.up && front && !f.stun) {      // a raised shield stops everything from the front; a big blow strikes it aside
    f.push[0] += sa * push * 0.5; f.push[1] += ca * push * 0.5; f.blocked = 0; f.t = Math.max(f.t, 0.25); G.hold = K.stop.shield;
    if (big) { f.up = false; f.upT = 2.4; f.wait = Math.max(f.wait, 0.6); }
    G.say({ k: 'block', who: f.id, at: [f.p[0] - sa * f.wide, f.p[1] + f.tall * 0.68, f.p[2] - ca * f.wide] }); return false;
  }
  if (f.stun > 0) d *= K.openHurts;
  const unseen = !f.aware && f.mood !== 'hunts'; if (unseen) d *= 3;      // he had noticed nothing
  d = Math.max(1, Math.round(d)); f.hp -= d; f.hurt = 0; f.calm = 0; f.cross = G.t + K.cross; if (!f.aware) { f.aware = true; f.st = 'come'; }
  const heavy = f.size > 1.25 ? 0.45 : 1; f.push[0] += sa * push * 1.5 * heavy; f.push[1] += ca * push * 1.5 * heavy; f.knock = [sa, ca, big ? 1.5 : 1];
  const at = [f.p[0] - sa * f.wide * 0.7, f.p[1] + f.tall * 0.62, f.p[2] - ca * f.wide * 0.7];
  G.hold = f.hp <= 0 ? K.stop.fell : big ? K.stop.last : what === 'arrow' || what === 'bolt' ? K.stop.shot : K.stop.cut;
  G.say({ k: 'hit', who: f.id, body: f.body, sound: f.B.sound, at, d, big, what, way: a, unseen });
  if (f.hp <= 0) {
    f.hp = 0; f.dead = 1e-4; f.st = 'dead'; f.act = null; G.felled++; G.tally[f.name] = (G.tally[f.name] || 0) + 1;
    G.say({ k: 'fell', who: f.id, name: f.name, sound: f.B.sound, at });
    if (G.R() < 0.4 || h.hp < h.max * 0.5) G.drops.push({ p: [f.p[0], f.p[1], f.p[2]], t: 0, id: G.next++ });      // something to eat: more often to one who needs it
    return true;
  }
  if ((!f.B.stout || big || f.stun > 0) && f.st !== 'strike' && f.st !== 'open' && (big || G.t > f.firm)) {
    f.firm = G.t + 2.4; f.st = 'flinch'; f.t = big ? 0.5 : 0.3; f.act = null;
  }
  return true;
}

/** A blow reaches the hero. Returns what became of it: 'miss', 'parry', 'block' or 'hit'. */
export function hurtHero(G, d, { from, push = 2, foe = null, shot = false }) {
  const h = G.hero; if (h.dead || G.goal.state !== 'on') return 'miss';
  if (h.dash && h.dash.t < K.dashSafe) return 'miss';
  const a = Math.atan2(h.p[0] - from[0], h.p[2] - from[2]), sa = Math.sin(a), ca = Math.cos(a), front = Math.abs(wrap(a + Math.PI - h.yaw)) < K.guardWide;
  const at = [h.p[0] - sa * 0.45, h.p[1] + 1.2, h.p[2] - ca * 0.45];
  if (h.guard && front) {
    if (h.guard < K.parry) {
      h.parried = 0; h.breath = Math.min(K.breath, h.breath + 10); G.hold = K.stop.parry;
      for (const o of G.foes)
        if (o !== foe && !o.dead && (o.st === 'come' || o.st === 'wind') && edge(h, o) < K.falterNear) {
          o.st = 'come'; o.act = null; o.wait = Math.max(o.wait, K.falter);
        }
      if (foe) { foe.stun = K.parryOpen; foe.st = 'open'; foe.t = K.parryOpen; foe.act = null; foe.push[0] -= sa * 4; foe.push[1] -= ca * 4; }
      G.say({ k: 'parry', at, who: foe?.id }); return 'parry';
    }
    h.blocked = 0; G.hold = K.stop.own; h.breath = Math.max(0, h.breath - 6 - d * 0.3); h.spent = 0;
    d *= h.breath > 0 ? 1 - (h.shield ? K.shieldTakes : K.bareTakes) : 0.75; h.shove[0] += sa * push * 0.6; h.shove[1] += ca * push * 0.6; h.hp -= d;
    G.say({ k: 'block', at, hero: 1, shield: h.shield }); if (h.hp > 0) { h.unhurt = 0; return 'block'; }
  } else {
    h.hp -= d; h.shove[0] += sa * push * 1.4; h.shove[1] += ca * push * 1.4; if (h.act && !h.act.done && d > 8) h.act = null; h.wind = 0; if (d > 14) h.draw = 0;
  }
  G.hold = d > 14 ? K.stop.ouchHard : K.stop.ouch; h.unhurt = 0; h.knock = [sa, ca, clamp(d / 14, 0.5, 1.8)]; G.say({ k: 'ouch', at, d: Math.round(d), way: a, shot });
  if (h.hp <= 0) { h.hp = 0; h.dead = 1e-4; h.act = null; h.guard = 0; h.draw = 0; h.wind = 0; G.say({ k: 'died', at }); }
  return 'hit';
}

/** Arrows, bolts: they fly, fall and strike. */
export function stepShots(G, dt) {
  const L = G.land, h = G.hero;
  for (const s of G.shots) {
    s.q = s.p.slice(); s.t += dt; if (s.stuck !== undefined) continue;
    s.v[1] -= s.g * dt;
    const dx = s.v[0] * dt, dy = s.v[1] * dt, dz = s.v[2] * dt, to = [s.p[0] + dx, s.p[1] + dy, s.p[2] + dz], l = dx * dx + dz * dz || 1e-9;
    const meets = (x, y, z, r, tall) => {
      const u = clamp(((x - s.p[0]) * dx + (z - s.p[2]) * dz) / l, 0, 1), py = s.p[1] + dy * u;
      return Math.hypot(s.p[0] + dx * u - x, s.p[2] + dz * u - z) < r + s.r && py > y - s.r && py < y + tall + s.r;
    };
    if (s.by === 'hero') {
      const f = G.foes.find((q) => !q.dead && meets(q.p[0], q.p[1], q.p[2], q.wide * 1.05, q.tall));
      if (f) { hurtFoe(G, f, s.d, { push: s.push, from: [s.q[0] - s.v[0] * 0.05, 0, s.q[2] - s.v[2] * 0.05], what: s.look }); s.gone = true; continue; }
    } else if (!h.dead && meets(h.p[0], h.p[1], h.p[2], K.wide, K.tall)) {
      const was = hurtHero(G, s.d, { from: [s.p[0] - s.v[0] * 0.1, 0, s.p[2] - s.v[2] * 0.1], push: 1.5, shot: true });
      if (was === 'parry') { s.by = 'hero'; s.v = [-s.v[0], 1, -s.v[2]]; s.t = 0; continue; }      // thrown back
      if (was !== 'miss') { s.gone = true; continue; }
    } else if (G.thing && meets(...G.thing.p, G.thing.wide, G.thing.tall)) { hurtThing(G, s.d, s.q); s.gone = true; continue; }
    const u = L.ray(s.p, to, 0, 0.2);
    if (u < 1) {
      s.p = s.p.map((v, i) => v + (to[i] - v) * u);
      if (s.look === 'bolt') { s.gone = true; G.say({ k: 'fizz', at: s.p.slice() }); } else { s.stuck = 0; s.t = 0; G.say({ k: 'stick', at: s.p.slice() }); }
      continue;
    }
    s.p = to;
  }
  G.shots = G.shots.filter((s) => !s.gone && s.t < (s.stuck !== undefined ? 12 : 4));
}
