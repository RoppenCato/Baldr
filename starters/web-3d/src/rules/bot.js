// A player made of rules: he goes for the goal, fights what comes, guards or steps away in time, and eats. For the tests (whole games in Node), for npm run bot (numbers for
// balance over many seeds), and for ?bot=1 (the game plays itself on the screen). `skill` 0 to 1: how often he sees a blow coming, and how quick his own hand is.
// He knows only what a player can: what stands in the picture and is not hidden, what is heard or signed at its edge (a blow being drawn back), what the goal's arrow says, and for
// a moment what he has just seen. One who knows all that lies round him wins with any numbers, and tells nothing (the lighthouse trial, 2026-12-29: 16 of 16 at skill 0, then 4).
// `half` is one who plays half the game: 'strikes' goes at whoever comes and never guards, steps aside, eats or thinks of the goal (unless it is to fell);
// 'never' does all but strike. Where one of them wins, there is no choice in the game. The goal `guard` is held to it by a test; npm run bot tells it of every idea.
import { WEAPONS } from '../data/weapons.js';
import { edge } from './fight.js';
import { seeded, wrap } from './maths.js';

// half the picture's width in radians, metres, seconds, metres; how far behind him the eye is
const SIGHT = { wide: 0.75, far: 60, keeps: 1.5, hears: 26, behind: 5, above: 17 };
export function makeBot({ seed = 1, skill = 0.6, half = null } = {}) {
  const R = seeded(seed + 900), saw = new Map(), met = new Map(); let looks = 0, round = 0;
  /* Is it in the picture, and nothing before it? */
  const inSight = (G, p, tall) => {
    const h = G.hero, y = way ?? h.yaw, v = G.spec.view, b = v === 'eyes' ? 0 : SIGHT.behind, x = p[0] - h.p[0] + Math.sin(y) * b, z = p[2] - h.p[2] + Math.cos(y) * b;
    if (v === 'above') return Math.hypot(p[0] - h.p[0], p[2] - h.p[2]) < SIGHT.above;
    return Math.hypot(x, z) < SIGHT.far && Math.abs(wrap(Math.atan2(x, z) - y)) < SIGHT.wide
      && G.land.ray([h.p[0], h.p[1] + 1.7, h.p[2]], [p[0], p[1] + tall * 0.8, p[2]], 0.2, 0.6) >= 1;
  };
  let pause = 0, stuck = 0, last = null, turn = 0, way = null;
  return function hands(G, dt = 1 / 60) {
    const h = G.hero, W = WEAPONS[h.weapon], L = G.land, C = G.spec.can,
      T = G.thing,
      I = { x: 0, z: 0, yaw: way ?? h.yaw, pitch: 0, sprint: false, sneak: false, strike: false, guard: false, press: {}, aim: null, help: 1 };
    if (h.dead) return I;
    const off = (o) => Math.hypot(o.p[0] - h.p[0], o.p[2] - h.p[2]), nearest = (list) => list.reduce((b, o) => (!b || off(o) < off(b) ? o : b), null),
      toward = (p) => Math.atan2(p[0] - h.p[0], p[2] - h.p[2]);
    if (G.t > looks || G.t < looks - 1) { looks = G.t + 0.1; for (const o of [...G.foes, ...G.drops]) if (!o.dead && inSight(G, o.p, o.tall || 0.3)) met.set(o.id, G.t); }
    const knows = (f) => G.t - (met.get(f.id) ?? -99) < SIGHT.keeps || ((f.st === 'wind' || f.st === 'strike') && off(f) < SIGHT.hears);
    const near = G.foes.filter((f) => !f.dead && knows(f)).map((f) => [edge(h, f), f]).sort((a, b) => a[0] - b[0]), fells = G.goal.kind === 'fell';
    for (const [, f] of near) if (f.st === 'wind') met.set(f.id, G.t);

    // something is about to strike him: guard at the last moment, or a step aside
    if (half !== 'strikes') for (const [d, f] of near) {
      const b = f.on === 'hero' && f.act?.b; if (!b) { saw.delete(f.id); continue; }
      if (!saw.has(f.id)) saw.set(f.id, R() < skill ? (C.guard && !W.shoots && (h.shield || R() < 0.25) ? 'guard' : C.dodge ? 'dodge' : 'back') : 'none');
      if (d > b.from + 2) continue;
      const eta = b.hitTo ? (f.st === 'wind' ? f.t : 0) + Math.max(0.05, (d - b.reach) / Math.max(1, b.go))
        : (f.st === 'wind' ? f.t : -f.act.t) + b.dur * b.hit, does = saw.get(f.id);
      if (does === 'guard' && eta < 0.20 && eta > -0.15) { I.guard = true; I.yaw = way = toward(f.p); return I; }
      if (does === 'dodge' && eta < 0.20 && eta > 0) { I.yaw = toward(f.p); if (h.want.dodge > 0.5 && !h.dash) { I.press.dodge = true; I.x = R() < 0.5 ? -1 : 1; } return I; }
      if (does === 'back' && eta < 0.5) { I.yaw = toward(f.p) + Math.PI; I.z = 1; return I; }
    }
    // a foe that has seen him is dealt with first
    const threat = half === 'never' ? null : near.find(([d, f]) => f.aware && d < 9 && !(half === 'strikes' && f.on === 'thing' && d > 4));
    if (threat && C.strike) {
      const [d, f] = threat; I.yaw = way = toward(f.p);
      if (W.shoots) {
        // an unsteady hand
        I.pitch = -Math.atan2(f.p[1] + f.tall * 0.55 - h.p[1] - 1.5, Math.max(1, d)); if (d < 5) I.z = -1; const w = (1 - skill) * 0.34;
        I.yaw += w * Math.sin(G.t * 2.3 + seed) * Math.cos(G.t * 0.9 + seed * 2); I.pitch += w * 0.25 * Math.sin(G.t * 1.7 + seed);
        if (h.act) pause = G.t + (1 - skill) * 0.9; if (G.t > pause) { if (W.shoots.draw) I.strike = h.draw < 0.95; else if (!h.act && R() < 0.2) I.press.strike = true; }
        return I;
      }
      if (h.breath < 12 && d < 3 && !half) { I.z = -1; I.guard = C.guard; return I; }
      if (d > W.reach + 0.6 && (f.st !== 'wind' || d > 2.2)) I.z = 1;
      if (d < W.reach + 0.9 && (!h.act || h.act.done) && h.want.strike > 0.1 && R() < 0.03 + 0.2 * skill) I.press.strike = true;
      return I;
    }
    // else the goal
    if (half === 'strikes' && !fells) {
      const f = near[0]; if (f && f[0] < 14) { I.yaw = way = toward(f[1].p); I.z = 1; } else I.yaw = way = wrap((way ?? h.yaw) + dt * 0.9); return I;
    }
    const g = G.goal, drop = h.hp < h.max * 0.45 && !half?.startsWith('s') ? nearest(G.drops.filter((d) => met.has(d.id))) : null; let to = null, stop = 0.4;
    if (drop && off(drop) < 25) to = drop.p;
    else if (g.kind === 'gather') to = nearest(G.finds.filter((f) => !f.got))?.p;
    else if (g.kind === 'reach' && g.place) {
      const i = L.road.findIndex(([, z]) => z < h.p[2] - 3);
      to = i >= 0 && Math.hypot(g.place.x - h.p[0], g.place.z - h.p[2]) > 16 ? [L.road[i][0], 0, L.road[i][1]] : [g.place.x, 0, g.place.z];
    }
    else if (g.kind === 'fell') {
      const f = nearest(G.foes.filter((q) => !q.dead && (!g.what || q.name === g.what))), d = f ? off(f) : 99;
      // the arrow is gone and he sees nobody: he looks round
      if (f && d < 9 && !knows(f)) { round += dt; I.yaw = way = wrap((way ?? h.yaw) + dt * 2.6); if (round < 2.6) return I; }
      round = Math.max(0, round - dt * 0.5);
      if (f) to = f.p;      // (the arrow at the goal says where the nearest is)
      else { const row = G.rows.find((q) => !g.what || q.f.name === g.what), P = L.places[row?.f.at] || L.places.middle; to = [P.x, 0, P.z]; stop = 6; }
    }
    else if (g.kind === 'guard' && T) {      // whoever is nearest to it; when it is being struck, back to it; else by it, looking round
      const f = half ? null : near.map(([, q]) => [Math.hypot(q.p[0] - T.p[0], q.p[2] - T.p[2]), q]).sort((a, b) => a[0] - b[0])[0];
      if (f && f[0] < 34) to = f[1].p; else if (off(T) > 5) { to = T.p; stop = 4; } else if (T.hurt < 1.5 && !half) { to = T.p; stop = 1.6; }
      else { I.yaw = way = wrap((way ?? h.yaw) + dt * 1.1); I.guard = half === 'never' && C.guard; return I; }
    }
    if (!to) return I;
    const d = Math.hypot(to[0] - h.p[0], to[2] - h.p[2]); let a = toward(to);
    stuck = last && Math.hypot(h.p[0] - last[0], h.p[2] - last[2]) < 0.4 * dt && stuck >= 0 ? stuck + dt : stuck < 0 ? Math.min(0, stuck + dt)
      : Math.max(0, stuck - dt * 0.5); last = h.p.slice();
    if (stuck > 0.25) { turn = (R() < 0.5 ? 1 : -1) * (0.9 + R()); stuck = -0.9; } if (stuck < 0) a += turn;
    for (const e of [0, 0.5, -0.5, 1, -1, 1.6, -1.6]) if (L.depth(h.p[0] + Math.sin(a + e) * 3, h.p[2] + Math.cos(a + e) * 3) < 0.9) { a += e; break; }
    way = way === null ? a : wrap(way + wrap(a - way) * Math.min(1, dt * 7)); I.yaw = way;
    if (d > stop) { I.z = 1; I.sprint = h.breath > 40 && d > 12; if (C.jump && stuck > 0.15) I.press.jump = true; }
    return I;
  };
}
