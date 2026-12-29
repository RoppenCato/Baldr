// The body over the ground: ramps, steps and kerbs, at a slow screen's pictures and a fast one's (view/playerCar.js).
import { describe, expect, it } from 'vitest';
import { createPlayerCar } from '../src/view/playerCar.js';
import { CAR_BY_ID, defaultLook } from '../src/data/cars.js';
import { makeRamp, rampHeight } from '../src/sim/ramps.js';
import { KERB, kerbLift } from '../src/view/town/roads.js';
import { roadIndex } from '../src/sim/geom.js';

/** Drives straight north at `kmh` over `ground`; how high over it the body got, how long it flew, how hard it landed. */
function over(ground, kmh, hz, id = 'pip', seconds = 5) {
  const body = createPlayerCar(null);
  body.setCar(CAR_BY_ID[id], defaultLook(CAR_BY_ID[id]));
  const v = kmh / 3.6;
  const out = { up: 0, air: 0, land: 0, nose: [0, 0] };
  for (let i = 1, z = 0; i < seconds * hz; i++) {
    z -= v / hz;
    out.land = Math.max(out.land, body.update({ x: 0, z, heading: 0, speed: v, steer: 0, crash: 0, drift: 0 }, 1 / hz, ground));
    out.up = Math.max(out.up, body.height - ground(0, z));
    if (body.flying) out.air += 1 / hz;
    out.nose = [Math.min(out.nose[0], body.pitch), Math.max(out.nose[1], body.pitch)];
  }
  return out;
}
const step = (h) => (x, z) => (z < -10 ? h : 0);
const kicker = (len, w, h) => (x, z) => rampHeight([makeRamp(0, -10, 0, len, w, h)], x, z);

describe('the body over the ground', () => {
  it('a step is stepped onto at any speed and on any screen: a kerb never throws the car into the air', () => {
    for (const id of ['pip', 'mule']) for (const hz of [60, 90, 144, 240]) for (const kmh of [10, 30, 50, 90, 140]) {
      for (const h of [KERB, 0.28]) {
        const r = over(step(h), kmh, hz, id);
        // (never higher over the ground than half the step, while the front wheels are up and the middle is not)
        expect(r.up, `${id} ${h} m at ${kmh} km/h, ${hz} pictures`).toBeLessThanOrEqual(h / 2 + 0.01);
        expect(r.air, `${id} ${h} m at ${kmh} km/h, ${hz} pictures`).toBe(0);
      }
    }
  });

  it('a ramp gives the same jump on a slow screen and a fast one, longer the faster he drives', () => {
    let last = 0;
    for (const kmh of [30, 50, 90]) {
      const [slow, fast] = [over(kicker(6, 6, 1.5), kmh, 60), over(kicker(6, 6, 1.5), kmh, 144)];
      expect(slow.air).toBeGreaterThan(0.5);
      expect(Math.abs(slow.air - fast.air)).toBeLessThan(0.05);
      expect(Math.abs(slow.up - fast.up)).toBeLessThan(0.1);
      expect(slow.air).toBeGreaterThan(last);
      last = slow.air;
      // Every landing is told, however short a picture is.
      expect(slow.land).toBeGreaterThan(4);
      expect(fast.land).toBeGreaterThan(4);
    }
  });

  it('off a ramp the nose goes up with the jump and tips forward on the way down, never sharply', () => {
    const r = over(kicker(6, 6, 1.5), 60, 60);
    expect(r.nose[1]).toBeGreaterThan(0.2);
    expect(r.nose[0]).toBeLessThan(-0.05);
    expect(r.nose[0]).toBeGreaterThan(-0.45);
  });
});

describe('the kerb', () => {
  const roads = [
    { k: 'street', w: 6, d: 1, p: [0, -200, 0, 200] },
    { k: 'street', w: 6, d: 1, p: [0, 0, 200, 0] },
    { k: 'service', w: 4, d: 1, p: [-100, -200, -100, 200] },
  ];
  const index = roadIndex({ roads });
  it('stands along a street, and not on the road, in a junction, along a service road or out on the grass', () => {
    expect(kerbLift(index, 3.5, 100)).toBe(KERB);
    expect(kerbLift(index, -4.4, 100)).toBe(KERB);
    expect(kerbLift(index, 2.5, 100)).toBe(0);
    expect(kerbLift(index, 5, 100)).toBe(0);
    expect(kerbLift(index, -3.5, 2)).toBe(0);
    expect(kerbLift(index, -102.5, 100)).toBe(0);
    expect(kerbLift(null, 3.5, 100)).toBe(0);
  });
});
