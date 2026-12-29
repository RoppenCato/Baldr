// How a ramp is met and ridden (sim/ramps.js).
import { describe, expect, it } from 'vitest';
import { lipFlight, lipOf, makeRamp, profileAt, rampHeight, rampLedge, rampSlope, slopePull } from '../src/sim/ramps.js';

const N = 0;
const quarter = makeRamp(0, 0, N, 3.2, 10, 1.6, 'quarter'); // foot at z 0, lip at z -3.2
const kicker = makeRamp(20, 0, N, 3, 3, 0.9);

describe('a ramp', () => {
  it('is a wedge: nothing beside it, its height at its lip, and the shapes differ', () => {
    expect(profileAt('kicker', 0.5)).toBeCloseTo(0.5);
    expect(profileAt('quarter', 0.5)).toBeCloseTo(0.25);
    expect(profileAt('box', 0.5)).toBe(1);
    expect(profileAt('box', 1)).toBeCloseTo(0);
    expect(profileAt('kicker', 1.2)).toBe(0);
    expect(rampHeight([kicker], 20, -1.5)).toBeCloseTo(0.45, 5);
    expect(rampHeight([kicker], 20, -3.1)).toBe(0); // past the lip: the ground again
    expect(rampHeight([kicker], 21.7, -1.5)).toBe(0); // beside it
  });

  it('has ledges for its back and sides; its foot and its slope are none', () => {
    expect(rampLedge([quarter], 0, -3.4, 0, -3.15)).toBe(true); // from behind, into its high end
    expect(rampLedge([kicker], 21.6, -2.5, 21.45, -2.5)).toBe(true); // from the side, near the top
    expect(rampLedge([kicker], 20, 0.1, 20, -0.1)).toBe(false); // onto its foot
    expect(rampLedge([kicker], 20, -1, 20, -1.2)).toBe(false); // up its slope
    expect(rampLedge([kicker], 20, -2.9, 20, -3.2)).toBe(false); // off its high end: a drop, not a ledge
  });
});

describe('a ramp under a rider', () => {
  it('takes speed going up and gives it going down, more the steeper it is', () => {
    expect(rampSlope([kicker], 20, -1.5, N)).toBeCloseTo(0.3, 2);
    expect(rampSlope([kicker], 20, -1.5, Math.PI)).toBeCloseTo(-0.3, 2);
    expect(rampSlope([kicker], 20, 5, N)).toBe(0);
    expect(slopePull(0.3)).toBeLessThan(-2);
    expect(slopePull(-0.3)).toBeGreaterThan(2);
    expect(Math.abs(slopePull(1))).toBeGreaterThan(Math.abs(slopePull(0.3)));
  });

  it('has a lip he reaches going up a quarter pipe; not along it, down it, beside it or on a kicker', () => {
    expect(lipOf([quarter, kicker], 0, -3, N)).toMatchObject({ ramp: quarter });
    expect(lipOf([quarter], 0, -1.5, N)).toBeNull();
    expect(lipOf([quarter], 0, -3, Math.PI)).toBeNull();
    expect(lipOf([quarter], 0, -3, Math.PI / 2)).toBeNull();
    expect(lipOf([quarter], 6, -3, N)).toBeNull();
    expect(lipOf([kicker], 20, -2.9, N)).toBeNull();
  });

  it('sends him up with the speed he came with, never high, and back into the same ramp', () => {
    const slow = lipFlight(quarter, N, 4);
    const fast = lipFlight(quarter, N, 8);
    expect(fast.up).toBeGreaterThan(slow.up * 1.8);
    expect(fast.seconds).toBeGreaterThan(0.7); // time for a trick
    expect((lipFlight(quarter, N, 20).up ** 2) / (2 * 9.81 * 1.25)).toBeLessThan(1.3); // metres over the lip
    expect(Math.cos(fast.out)).toBeCloseTo(-1, 6); // straight in, straight back
    const a = lipFlight(quarter, 0.5, 8);
    expect(a.side).toBeGreaterThan(3);
    expect(a.out).toBeCloseTo(Math.PI - 0.5, 6);
  });
});
