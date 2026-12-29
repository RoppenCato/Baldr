// What he is there for: the goals, one place for all of them. A kind is won and lost here, told in src/ui/hud.js (the count, the arrow), named in src/rules/spec.js, and
// played by src/rules/bot.js. A new kind of game most often begins with a new row here.
//   fell     so many foes (goal.what: of one name)          gather   so many things lying about          reach   a place          last   stay alive for so long
//   guard    a thing with a health of its own, at a place; the foes with the mood "raids" go for it and turn on him when he strikes them. Won when the time is out, or, with
//            goal.count, when so many are felled; lost when it falls or he does.
import { TAU, seeded } from './maths.js';

/** A place by its name or as [x, z]; null when there is none. */
export function placeOf(L, at) { return Array.isArray(at) ? { x: Number(at[0]), z: Number(at[1]), r: 4 } : L.places[at] || null; }

export function makeGoal(G) {
  const g = G.spec.goal, L = G.land; G.goal = { ...g, have: 0, left: g.seconds, state: 'on', since: 0, place: placeOf(L, g.at) }; G.thing = null;
  if (g.kind === 'gather') scatter(G, g.count + 2);
  if (g.kind === 'guard') {
    // a model of his own at the same spot is what is guarded; else the starter's banner on its stones, a few steps from where he begins
    const own = (G.spec.world.models || []).find((m) => Array.isArray(g.at) && Math.hypot(m.at[0] - g.at[0], m.at[1] - g.at[1]) < 1), P = G.goal.place || L.places.start;
    const [x, z] = own ? own.at : clear(L, P.x, P.z - (g.at === 'start' ? 7 : 0)), box = own && (Array.isArray(own.solid) ? Math.max(...own.solid) / 2 : own.solid);
    G.thing = { name: g.what, p: [x, L.ground(x, z), z], wide: box || 0.55, tall: 1.9, hp: g.hp, max: g.hp, hurt: 99, own: !!own }; G.goal.place = { x, z, r: 6 };
  }
}
/** The nearest open and level spot to this one. */
function clear(L, x0, z0) {
  for (let r = 0; r < 24; r += 0.8) for (let k = 0; k < (r ? 12 : 1); k++) {
    const x = x0 + Math.sin(k / 12 * TAU) * r, z = z0 + Math.cos(k / 12 * TAU) * r;
    if (L.ground(x, z) > 0.4 && L.steep(x, z) < 0.35 && !L.near(x, z).some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 2.2)) return [x, z];
  }
  return [x0, z0];
}
function scatter(G, n) {
  const L = G.land, S = seeded(G.spec.world.seed + 55);
  for (let k = 0, tries = 0; k < n && tries < 4000; tries++) {
    const a = S() * TAU, r = 14 + 90 * Math.sqrt((k + S()) / n), x = Math.sin(a) * r * 0.8, z = 70 - Math.abs(Math.cos(a)) * r * 1.3;
    if (L.ground(x, z) < 0.5 || L.steep(x, z) > 0.6 || L.near(x, z).some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 0.6)
      || G.finds.some((f) => Math.hypot(f.p[0] - x, f.p[2] - z) < 9)) continue;
    G.finds.push({ id: G.next++, p: [x, L.ground(x, z), z], got: false }); k++;
  }
}

/** A blow lands on what is guarded. */
export function hurtThing(G, d, from) {
  const T = G.thing; if (!T || T.hp <= 0 || G.goal.state !== 'on') return; T.hp = Math.max(0, T.hp - d); T.hurt = 0;
  const a = Math.atan2(from[0] - T.p[0], from[2] - T.p[2]), at = [T.p[0] + Math.sin(a) * T.wide * 0.6, T.p[1] + 1.0, T.p[2] + Math.cos(a) * T.wide * 0.6];
  G.say({ k: T.hp ? 'struck' : 'broken', at, d: Math.round(d), way: a + Math.PI });
}
/** Nobody walks through it. */
export function keepOff(G, p, r) {
  const T = G.thing; if (!T || T.own || T.hp <= 0 || p[1] > T.p[1] + T.tall) return false;
  const x = p[0] - T.p[0], z = p[2] - T.p[2], d = Math.hypot(x, z) || 1e-6, m = T.wide + r;
  if (d >= m) return false; p[0] += x / d * (m - d); p[2] += z / d * (m - d); return true;
}

/** After everybody has moved: is it won, is it lost? */
export function stepGoal(G, dt) {
  const g = G.goal, h = G.hero, T = G.thing; if (g.state !== 'on') { g.since += dt; return; }
  if (g.kind === 'fell' || g.kind === 'guard') g.have = g.kind === 'fell' && g.what ? G.tally[g.what] || 0 : G.felled;
  if (g.kind === 'gather') for (const f of G.finds)
    if (!f.got && Math.hypot(f.p[0] - h.p[0], f.p[2] - h.p[2]) < 1.3 && Math.abs(f.p[1] - h.p[1]) < 2) {
      f.got = true; g.have++; G.say({ k: 'take', at: f.p, n: g.have });
    }
  if (g.kind === 'reach' && g.place && Math.hypot(g.place.x - h.p[0], g.place.z - h.p[2]) < Math.max(3.5, g.place.r || 4)) g.have = 1;
  if (T) T.hurt += dt; if (g.seconds) g.left = Math.max(0, g.seconds - G.t);
  const over = g.seconds && g.left <= 0, holds = g.kind === 'last' || (g.kind === 'guard' && !g.count);      // holds: the time is won, not lost
  if (h.dead > 1.1 || (T && T.hp <= 0 && T.hurt > 1.2)) end(G, 'lost');
  else if (h.dead || (T && T.hp <= 0)) return;
  else if (holds ? over : g.have >= g.count) end(G, 'won');
  else if (over) end(G, 'lost');
}
function end(G, state) { G.goal.state = state; G.goal.since = 0; G.goal.time = G.t; G.say({ k: state, at: G.hero.p.slice() }); }
