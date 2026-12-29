// The whole game as numbers: makeGame(spec) and step(G, hands, dt). No picture, no clock, no chance but its own seed: the same hands give the same game, in the browser,
// in the tests and for the bot. What happens goes out as events (G.events: { k: 'hit', at, ... }); the picture and the sounds read them and change nothing here.
import { makeLand } from './land.js';
import { TAU, seeded } from './maths.js';
import { makeHero, stepHero } from './hero.js';
import { makeFoe, stepFoe } from './foes.js';
import { stepShots } from './fight.js';

export const STEP = 1 / 60;
export const NO_HANDS = { x: 0, z: 0, yaw: Math.PI, pitch: 0.12, sprint: false, sneak: false, strike: false, guard: false, press: {}, aim: null, help: 0 };

export function makeGame(spec, { land = null, seed = spec.world.seed } = {}) {
  const L = land || makeLand(spec.world.W, spec.world.seed), at = L.places.start;
  const G = { spec, land: L, R: seeded(seed + 101), t: 0, hour: spec.world.hour, next: 1, events: [], hold: 0, felled: 0, tally: {}, foes: [], shots: [], drops: [], finds: [], fires: L.things.filter((t) => t.what === 'fire'), turns: 2 };      // turns: so many foes strike at once, the others wait
  G.say = (e) => { e.t = G.t; G.events.push(e); };
  G.hero = makeHero(spec, { x: at.x, y: L.ground(at.x, at.z), z: at.z });
  G.rows = spec.foes.map((f) => ({ f, due: Array.from({ length: f.count }, () => f.after) }));      // due: when each of them comes, null while he is here
  const g = spec.goal; G.goal = { ...g, have: 0, left: g.seconds, state: 'on', place: placeOf(L, g.at) };
  if (g.kind === 'gather') scatter(G, g.count + 2);
  return G;
}
/** A place by its name or as [x, z]; null when there is none. */
export function placeOf(L, at) { return Array.isArray(at) ? { x: Number(at[0]), z: Number(at[1]), r: 4 } : L.places[at] || null; }

function scatter(G, n) {
  const L = G.land, S = seeded(G.spec.world.seed + 55);
  for (let k = 0, tries = 0; k < n && tries < 4000; tries++) {
    const a = S() * TAU, r = 14 + 90 * Math.sqrt((k + S()) / n), x = Math.sin(a) * r * 0.8, z = 70 - Math.abs(Math.cos(a)) * r * 1.3;
    if (L.ground(x, z) < 0.5 || L.steep(x, z) > 0.6 || L.near(x, z).some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 0.6) || G.finds.some((f) => Math.hypot(f.p[0] - x, f.p[2] - z) < 9)) continue;
    G.finds.push({ id: G.next++, p: [x, L.ground(x, z), z], got: false }); k++;
  }
}

/** Where one of this row stands up: at his place, or round the hero, out of sight if it can be. */
function whereFor(G, row) {
  const L = G.land, h = G.hero, P = placeOf(L, row.at), first = G.t < 1;
  let best = null, score = -1e9;
  for (let k = 0; k < 40; k++) {
    const a = G.R() * TAU, o = P || (first ? L.places.start : { x: h.p[0], z: h.p[2] }), r = P ? (P.r || 6) * 0.6 + G.R() * 13 : row.mood === 'hunts' ? 26 + G.R() * 12 : 24 + G.R() * 24, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r;
    if (Math.hypot(x, z) > 158 || L.ground(x, z) < 0.4 || L.steep(x, z) > 0.7 || L.near(x, z).some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 0.8)) continue;
    const d = Math.hypot(x - h.p[0], z - h.p[2]), hid = L.ray([h.p[0], h.p[1] + 1.7, h.p[2]], [x, L.ground(x, z) + 1, z], 0.1, 1.2) < 1;
    let s = G.R() * 6 - (P ? 0 : Math.abs(d - 32) * 0.3) - G.foes.filter((f) => !f.dead && Math.hypot(f.p[0] - x, f.p[2] - z) < 3.5).length * 12;
    if (d < 21) s -= 100; if (hid) s += 20; if (first && !P && z < L.places.start.z - 6) s += 14;
    if (s > score) { score = s; best = [x, z]; }
  }
  return best;
}

/** One step of the game, dt seconds (STEP). Changes G; read G.events afterwards and empty it. */
export function step(G, I, dt = STEP) {
  const h = G.hero, g = G.goal;
  if (G.hold > 0) {      // the short stop of a blow that landed: nothing moves, but a press is remembered
    G.hold -= dt; h.q = h.p.slice(); h.yawWas = h.yaw; for (const k in h.want) if (I.press?.[k]) h.want[k] = 0;
    for (const o of [...G.foes, ...G.shots]) { o.q = o.p.slice(); o.yawWas = o.yaw; }
    return G;
  }
  G.t += dt; if (G.spec.world.day) G.hour = (G.spec.world.hour + G.t / G.spec.world.day * 24) % 24;
  if (g.state === 'on') for (const row of G.rows) row.due.forEach((due, i) => {
    if (due === null || G.t < due) return;
    const at = whereFor(G, row.f); if (!at) { row.due[i] = G.t + 1; return; }
    const f = makeFoe(G, row.f, at); f.from = [row, i]; row.due[i] = null; G.foes.push(f); if (G.t > 1) G.say({ k: 'come', who: f.id, name: f.name, at: f.p.slice() });
  });
  stepHero(G, I, dt);
  for (const f of G.foes) { stepFoe(G, f, dt); if (f.dead > 1 && f.from) { const [row, i] = f.from; f.from = null; if (row.f.again) row.due[i] = G.t + row.f.again; } }
  G.foes = G.foes.filter((f) => f.dead < 9);
  stepShots(G, dt);
  for (const d of G.drops) { d.t += dt; if (!h.dead && d.t > 0.5 && h.hp < h.max && Math.hypot(d.p[0] - h.p[0], d.p[2] - h.p[2]) < 1.1) { d.got = true; h.hp = Math.min(h.max, h.hp + h.max * 0.15); G.say({ k: 'mend', at: d.p }); } }
  G.drops = G.drops.filter((d) => !d.got && d.t < 60);
  if (g.state !== 'on') { g.since += dt; return G; }

  // ---- the goal ----
  if (g.kind === 'fell') g.have = g.what ? G.tally[g.what] || 0 : G.felled;
  if (g.kind === 'gather') for (const f of G.finds) if (!f.got && Math.hypot(f.p[0] - h.p[0], f.p[2] - h.p[2]) < 1.3 && Math.abs(f.p[1] - h.p[1]) < 2) { f.got = true; g.have++; G.say({ k: 'take', at: f.p, n: g.have }); }
  if (g.kind === 'reach' && g.place && Math.hypot(g.place.x - h.p[0], g.place.z - h.p[2]) < Math.max(3.5, g.place.r || 4)) g.have = 1;
  if (g.seconds) g.left = Math.max(0, g.seconds - G.t);
  const over = g.seconds && g.left <= 0;
  if (h.dead > 1.1) end(G, 'lost');
  else if (h.dead) return G;
  else if (g.kind === 'last' ? over : g.have >= g.count) end(G, 'won');
  else if (over) end(G, 'lost');
  return G;
}
function end(G, state) { G.goal.state = state; G.goal.since = 0; G.goal.time = G.t; G.say({ k: state, at: G.hero.p.slice() }); }
