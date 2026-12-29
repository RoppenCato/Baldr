// How easily the car gets stuck on what it hits (Robin, 2026-11-05: "When you hit cars/walls etc you get stuck very
// easily and its hard to move"). Drives into walls, trees and parked cars the way a player does with the tap controls,
// then tries to get free the way a player would: steer away first, then back up with taps on BRAKE and go again with
// taps on GAS. Says how often the car is free in time, the seconds and the taps it took, and the hits counted on the way.
//
//   npm run stuck                       the first town, 300 hits at each speed
//   npm run stuck -- gridby 500
//   npm run stuck -- gridby 100 --trace the first failures, step by step
import { buildWorld } from '../../src/sim/world.js';
import { buildRoadGraph } from '../../src/sim/roads.js';
import { newCar, stepCar, CAR } from '../../src/sim/car.js';
import { CARS, physicsOf } from '../../src/data/cars.js';
import { NOTCHES, REVERSE_KMH } from '../../src/ui/controls.js';
import { mulberry32 } from '../../src/sim/rand.js';
import { openTown, townIds } from './open-town.mjs';

const DT = 1 / 60;
const trace = process.argv.includes('--trace');
const [id = townIds()[0], count = 300] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const town = openTown(id);
const world = buildWorld(town);
const edges = buildRoadGraph(town.roads).edges.filter((e) => e.main && e.len > 20);
const P = physicsOf(CARS[0], CAR);
const rng = mulberry32(7);
const speedOf = (notch) => (notch < 0 ? REVERSE_KMH : NOTCHES[notch]) / 3.6;

/** One hit and the way out of it, or null when he drove past. */
function trial(start, notch0) {
  let car = { ...newCar(start), speed: speedOf(notch0) * 0.9 };
  let notch = notch0;
  let steer = 0;
  let phase = 'in';
  let phaseAt = 0;
  let nextTap = 0;
  let pinned = 0;
  let hit = null; // where and when
  let lastCrash = -9;
  const out = { free: false, seconds: 0, taps: 0, hits: 0, start, trail: [] };
  const to = (p, t) => ([phase, phaseAt] = [p, t]);
  for (let t = 0; t < 14; t += DT) {
    if (Math.round(t * 60) % 15 === 0) out.trail.push(`${t.toFixed(2)} ${phase} notch ${notch} ${car.speed.toFixed(1)} m/s (${car.x.toFixed(1)}, ${car.z.toFixed(1)}) facing ${((car.heading * 180) / Math.PI).toFixed(0)} steer ${steer} blocked ${car.blocked || 0}`);
    const before = car.crash;
    car = stepCar(car, { steer, cruise: speedOf(notch), stop: false }, DT, world, P);
    if (car.crash > before + 0.12 && t - lastCrash > 0.6) {
      out.hits++;
      lastCrash = t;
    }
    if (car.blocked && Math.sign(notch) === car.blocked) notch = 0; // (the controls do the same: ui/controls.js, `blocked`)
    if (!hit) {
      if (car.crash > 0.02) {
        hit = { t, x: car.x, z: car.z };
        to('look', t);
      } else if (t > 4) return null;
      continue;
    }
    out.seconds = t - hit.t;
    if (Math.hypot(car.x - hit.x, car.z - hit.z) > 8 && Math.abs(car.speed) > 1.5) return { ...out, free: true };
    pinned = Math.abs(car.speed) < 0.5 ? pinned + DT : 0;
    const since = t - phaseAt;
    // The player: half a second to see it; stopped dead, back up at once; else steer away from what was hit with the
    // speed kept, and back up if that does not get it off; then go again.
    if (phase === 'look' && since > 0.5) {
      if (pinned > 0.3) {
        steer = rng() < 0.5 ? -1 : 1;
        to('brake', t);
      } else {
        const n = world.collide(car.x, car.z, 1.6);
        const side = n.hit ? n.nx * Math.cos(car.heading) + n.nz * Math.sin(car.heading) : 0;
        steer = Math.abs(side) > 0.15 ? Math.sign(side) : rng() < 0.5 ? -1 : 1;
        to('steer', t);
      }
    } else if (phase === 'steer') {
      if (since > 1.5 && pinned > 0.3) to('brake', t);
      else if (since > 0.8 && pinned <= 0.3) steer = 0; // turned off it: straight on
    } else if (phase === 'brake') {
      if (notch >= 0 && t > nextTap) {
        notch--;
        out.taps++;
        nextTap = t + 0.25;
      }
      if (notch < 0) {
        steer = -steer || 1;
        to('back', t);
      }
    } else if (phase === 'back' && since > 1.5) {
      steer = -steer;
      to('gas', t);
    } else if (phase === 'gas') {
      if (notch < 1 && t > nextTap) {
        notch = 1; // (a tap on GAS while backing up goes forward at once)
        out.taps++;
        nextTap = t + 0.25;
      }
      if (notch >= 1) to('steer', t);
    }
  }
  return out;
}

/** A start on a road, facing something solid 6 to 20 m off. */
function startNearSomething() {
  for (let tries = 0; tries < 200; tries++) {
    const e = edges[Math.floor(rng() * edges.length)];
    const k = Math.floor(rng() * (e.pts.length / 2 - 1)) * 2;
    const f = rng();
    const x = e.pts[k] + (e.pts[k + 2] - e.pts[k]) * f;
    const z = e.pts[k + 1] + (e.pts[k + 3] - e.pts[k + 1]) * f;
    if (world.collide(x, z, 1.6).hit) continue;
    const h0 = rng() * Math.PI * 2;
    for (let a = 0; a < 16; a++) {
      const heading = h0 + (a / 16) * Math.PI * 2;
      for (let d = 6; d <= 20; d++) if (world.collide(x + Math.sin(heading) * d, z - Math.cos(heading) * d, 0.4).hit) return { x, z, heading };
    }
  }
  return null;
}

// At the two speeds a player drives the streets.
for (const notch of [2, 3]) {
  const got = [];
  for (let i = 0; i < Number(count); i++) {
    const s = startNearSomething();
    const r = s && trial(s, notch);
    if (r) got.push(r);
  }
  const free = got.filter((r) => r.free);
  const quick = free.filter((r) => r.seconds < 6);
  const avg = (l, k) => (l.reduce((s, r) => s + r[k], 0) / Math.max(1, l.length)).toFixed(1);
  const share = (l) => `${l.length} (${Math.round((l.length * 100) / Math.max(1, got.length))}%)`;
  console.log(`${id} at ${NOTCHES[notch]} km/h: ${got.length} hits; free ${share(free)}, within 6 s ${share(quick)}; ${avg(free, 'seconds')} s and ${avg(got, 'taps')} taps on average; ${avg(got, 'hits')} hits counted per bump`);
  if (trace) for (const r of got.filter((g) => !g.free).slice(0, 3)) console.log(JSON.stringify(r.start), '\n  ' + r.trail.join('\n  '));
}
