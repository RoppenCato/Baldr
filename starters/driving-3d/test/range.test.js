// The test ground (sim/range.js) and its panel's groups (ui/range.js).
import { describe, expect, it } from 'vitest';
import { RANGE_ID, RANGE_LAYOUTS, circuitAt, onCircuit, rangeCircuit, rangeLayout, rangeRamps, rangeSpawn, rangeTown } from '../src/sim/range.js';
import { RANGE_GROUPS, rangeGroup, rangeGroupOf } from '../src/ui/range.js';
import { CARS, CAR_CLASSES, CAR_BY_ID, physicsOf } from '../src/data/cars.js';
import { rampHeight } from '../src/sim/ramps.js';
import { readMap } from '../src/sim/mapfile.js';
import { buildWorld } from '../src/sim/world.js';
import { buildRoadGraph } from '../src/sim/roads.js';
import { newCar, stepCar, CAR } from '../src/sim/car.js';

describe('the test ground', () => {
  const town = rangeTown();
  const world = buildWorld(town);

  it('is a town like any other: the door every map goes through takes it', () => {
    const { map, problems } = readMap(structuredClone(town), { id: RANGE_ID });
    expect(problems).toEqual([]);
    expect(map.roads.length).toBe(town.roads.length);
    expect(town.range).toBe(true);
    expect(buildRoadGraph(town.roads).edges.length).toBeGreaterThan(2);
  });

  it('has a circuit and a paved yard on flat ground, grass between, and a wall that stops a car', () => {
    for (const [x, z] of [[-320, 0], [352, -60], [-200, 100]]) {
      expect(world.onRoad(x, z), `${x},${z}`).toBe(true);
      expect(world.collide(x, z, 2).hit).toBe(false);
      expect(world.heightAt(x, z)).toBeCloseTo(0, 5);
    }
    expect(world.onRoad(100, 60)).toBe(false);
    expect(world.collide(420, 0, 2).hit).toBe(true);
  });

  it('nothing stands on the yard\'s paving but the ramps: no tree, no lamp, no parked car', () => {
    expect(world.trees.length).toBeGreaterThan(20);
    for (const t of [...world.trees, ...world.parked, ...world.props]) expect(t.x > -286 && t.x < -100 && t.z > -40 && t.z < 280, `${t.k || t.kind || t.m} ${t.x},${t.z}`).toBe(false);
  });

  it('the circuit is a closed lap with a long straight and bends a car can take, and never meets itself', () => {
    const c = rangeCircuit();
    let length = 0;
    let longest = 0;
    let run = 0;
    for (let i = 0; i < c.length; i++) {
      const [p, q, r] = [c[i], c[(i + 1) % c.length], c[(i + 2) % c.length]];
      const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
      length += d;
      expect(world.onRoad(p[0], p[1])).toBe(true);
      let turn = Math.abs(Math.atan2(r[0] - q[0], r[1] - q[1]) - Math.atan2(q[0] - p[0], q[1] - p[1]));
      if (turn > Math.PI) turn = 2 * Math.PI - turn;
      if (turn > 1e-3) expect(d / turn, `bend at ${q}`).toBeGreaterThan(20);
      run = turn < 0.01 ? run + d : 0;
      longest = Math.max(longest, run);
    }
    expect(length).toBeGreaterThan(2500);
    expect(length).toBeLessThan(4000);
    expect(longest).toBeGreaterThan(200);
    for (let i = 0; i < c.length; i++) for (let j = i + 14; j < c.length; j++) {
      if (c.length - j + i < 14) continue;
      expect(Math.hypot(c[i][0] - c[j][0], c[i][1] - c[j][1])).toBeGreaterThan(40);
    }
  });

  it('he starts on the road and along it in every layout, clear of the ramps', () => {
    for (const l of Object.keys(RANGE_LAYOUTS)) {
      const s = rangeTown(l).spawn;
      expect(s).toEqual(rangeSpawn(l));
      for (const d of [0, 5, 15, 30]) for (const side of [-2, 2]) expect(world.onRoad(s.x + side, s.z - d), `${l} ${d}`).toBe(true);
      expect(rampHeight(rangeRamps(l), s.x, s.z)).toBe(0);
    }
    for (const l of [undefined, 'open', 'toString']) expect(rangeLayout(l)).toBe('race'); // a setting it does not know
  });

  it('every car steered along the circuit goes round the whole lap without leaving the road', () => {
    const c = rangeCircuit();
    for (const entry of CARS) {
      const P = physicsOf(entry, CAR);
      let car = newCar(town.spawn);
      const seen = new Set();
      let off = 0;
      for (let i = 0; i < 60 * 400 && seen.size < c.length; i++) {
        // Aim at the line 14 m ahead; 45 km/h.
        const m = circuitAt(car.x, car.z);
        const aim = onCircuit(m + 14);
        let want = Math.atan2(aim.x - car.x, -(aim.z - car.z)) - car.heading;
        while (want > Math.PI) want -= 2 * Math.PI;
        while (want < -Math.PI) want += 2 * Math.PI;
        car = stepCar(car, { steer: Math.max(-1, Math.min(1, want * 2.5)), gas: car.speed < 12.5 ? 0.7 : 0 }, 1 / 60, world, P);
        if (!world.onRoad(car.x, car.z)) off++;
        let best = 0;
        for (let k = 1; k < c.length; k++) if (Math.hypot(c[k][0] - car.x, c[k][1] - car.z) < Math.hypot(c[best][0] - car.x, c[best][1] - car.z)) best = k;
        seen.add(best);
      }
      expect(seen.size, entry.id).toBeGreaterThan(c.length * 0.95);
      expect(off, entry.id).toBe(0);
      expect(car.crash, entry.id).toBe(0);
    }
  });

  it('the start straight is long enough for every car to get up to speed', () => {
    for (const entry of CARS) {
      const P = physicsOf(entry, CAR);
      let car = newCar(town.spawn);
      for (let i = 0; i < 60 * 6; i++) car = stepCar(car, { steer: 0, gas: 1 }, 1 / 60, world, P);
      expect(car.speed, entry.id).toBeGreaterThan(P.maxSpeed * 0.5);
      expect(car.crash, entry.id).toBe(0);
    }
  });

  it('the circuit\'s jumps stand on it and along it; the yard\'s on the paving, the first straight ahead', () => {
    const race = rangeRamps('race');
    expect(race.length).toBeGreaterThanOrEqual(5);
    for (const r of race) {
      expect(world.onRoad(r.x, r.z)).toBe(true);
      expect(Math.abs(Math.cos(r.heading - onCircuit(circuitAt(r.x, r.z)).heading))).toBeGreaterThan(0.95);
    }
    const yard = rangeRamps('ramps');
    expect(yard.length).toBeGreaterThan(8);
    expect(Math.max(...yard.map((r) => r.h))).toBeGreaterThanOrEqual(3);
    const s = rangeSpawn('ramps');
    for (const r of yard) {
      expect(world.onRoad(r.x + r.fx * r.len, r.z + r.fz * r.len)).toBe(true);
      expect(Math.hypot(r.x - s.x, r.z - s.z)).toBeGreaterThan(15);
    }
    let found = 0;
    for (let d = 10; d < 80; d += 0.5) if (rampHeight(yard, s.x, s.z - d) > 0.2) found++;
    expect(found).toBeGreaterThan(2);
  });
});

describe('the test ground\'s vehicle picker', () => {
  const all = CARS.map((c) => ({ id: c.id, name: c.name, cls: c.cls, owned: c.id === 'pip' }));

  it('every class of vehicle is in exactly one group, so every vehicle can be found', () => {
    const cls = RANGE_GROUPS.flatMap((g) => g[2] || []);
    expect(new Set(cls).size).toBe(cls.length);
    expect([...cls].sort()).toEqual(Object.keys(CAR_CLASSES).sort());
    let n = 0;
    for (const [g] of RANGE_GROUPS.slice(1)) n += rangeGroup(all, g).length;
    expect(n).toBe(all.length);
  });

  it('"Mine" holds what he owns, beside its own group', () => {
    expect(rangeGroup(all, 'mine').map((v) => v.id)).toEqual(['pip']);
    expect(rangeGroupOf(CAR_BY_ID.pip)).toBe('daily');
    expect(rangeGroupOf(CAR_BY_ID.arrow)).toBe('sport');
  });
});
