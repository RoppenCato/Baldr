// The save: plain JSON with its version in it. A game in the middle is kept whole enough to go on: where he is, what he has, who lives.
// CHANGE WHAT IS KEPT -> raise VERSION and give OLDER a function that makes the old one into the new; a save that cannot be read is put aside, never a fault.
import { makeGame } from './game.js';
import { makeFoe } from './foes.js';

export const VERSION = 1;
const OLDER = { /* 1: (d) => ({ ...d, v: 2, purse: 0 }) */ };
const r = (v) => Math.round(v * 100) / 100;

export function pack(G) {
  const h = G.hero;
  return {
    v: VERSION, name: G.spec.name, seed: G.spec.world.seed, kind: G.spec.world.kind, t: r(G.t), felled: G.felled, tally: G.tally, have: G.goal.have,
    thing: G.thing && r(G.thing.hp),
    hero: { p: h.p.map(r), yaw: r(h.yaw), hp: r(h.hp) }, got: G.finds.filter((f) => f.got).map((f) => f.id),
    foes: G.foes.filter((f) => !f.dead && f.from).map((f) => ({ row: G.rows.indexOf(f.from[0]), i: f.from[1], p: [r(f.p[0]), r(f.p[2])], hp: r(f.hp) })),
    due: G.rows.map((q) => q.due.map((d) => (d === null ? null : r(d)))),
  };
}
/** The game as it was left, or null when the save is of another game or cannot be read. */
export function unpack(spec, d, more = {}) {
  try {
    while (d && d.v < VERSION && OLDER[d.v]) d = OLDER[d.v](d);
    if (!d || d.v !== VERSION || d.name !== spec.name || d.seed !== spec.world.seed || d.kind !== spec.world.kind || d.due.length !== spec.foes.length) return null;
    const G = makeGame(spec, more), h = G.hero; G.t = d.t; G.felled = d.felled; G.tally = { ...d.tally }; G.goal.have = d.have;
    if (G.thing) G.thing.hp = Math.min(G.thing.max, d.thing ?? G.thing.max);
    h.p = [...d.hero.p]; h.p[1] = Math.max(h.p[1], G.land.ground(h.p[0], h.p[2])); h.q = h.p.slice(); h.yaw = h.yawWas = h.look = d.hero.yaw;
    h.hp = Math.min(h.max, Math.max(1, d.hero.hp));
    for (const f of G.finds) f.got = d.got.includes(f.id);
    G.rows.forEach((q, i) => { q.due = q.due.map((_, k) => d.due[i][k] ?? G.t + 2); });
    for (const o of d.foes) {
      const row = G.rows[o.row]; if (!row || o.i >= row.due.length) continue; const f = makeFoe(G, row.f, o.p); f.hp = o.hp; f.from = [row, o.i];
      row.due[o.i] = null; G.foes.push(f);
    }
    return G;
  } catch { return null; }
}
