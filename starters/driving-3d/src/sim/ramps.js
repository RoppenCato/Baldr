// Ramps: wedges on the ground. `rampHeight` adds a ramp's height to the ground under the wheels, and what drives up
// one and off its high end is in the air (the flight is the view's own: view/playerCar.js). Nothing here is a wall,
// but a ramp's back and sides are a ledge that stops what rolls into them. Where they stand is the caller's: the
// test ground's are in sim/range.js; a town's own would be found the same way (EXPAND.md, "Ramps and stunts").
// Pure: the same for every player.

/** A ramp's height over its foot at `t` (0 its foot .. 1 its high end), as a share of its height. */
export function profileAt(profile, t) {
  if (t < 0 || t > 1) return 0;
  if (profile === 'quarter') return t * t; // a quarter pipe: flat at the foot, steep at the lip
  if (profile === 'box') return t < 1 / 3 ? t * 3 : t > 2 / 3 ? (1 - t) * 3 : 1; // up, across, down
  return t; // a kicker
}

/** The height a ramp adds at (x, z), metres: the highest of those that cover the point, 0 beside them all. */
export function rampHeight(ramps, x, z) {
  let best = 0;
  for (const r of ramps) {
    const dx = x - r.x;
    const dz = z - r.z;
    if (Math.abs(dx) > r.reach || Math.abs(dz) > r.reach) continue;
    const along = dx * r.fx + dz * r.fz;
    if (along < 0 || along > r.len) continue;
    const across = dx * -r.fz + dz * r.fx;
    if (Math.abs(across) > r.w / 2) continue;
    const h = r.h * profileAt(r.profile, along / r.len);
    if (h > best) best = h;
  }
  return best;
}

/** A step up higher than this, steeper than a wall's lean, is a ledge: nothing rolls up it. */
export const LEDGE = 0.3;

/** True when going from (x0, z0) to (x1, z1) on the ground would climb a ledge of a ramp. */
export function rampLedge(ramps, x0, z0, x1, z1) {
  const rise = rampHeight(ramps, x1, z1) - rampHeight(ramps, x0, z0);
  if (rise <= LEDGE) return false;
  const d = Math.hypot(x1 - x0, z1 - z0);
  return rise > d * 3;
}

/** A ramp: its foot's middle at (x, z), going up along `heading` for `len` metres, `w` wide, `h` high. */
export function makeRamp(x, z, heading, len, w, h, profile = 'kicker') {
  return { x, z, heading, fx: Math.sin(heading), fz: -Math.cos(heading), len, w, h, profile, reach: len + w };
}

// ---- For a rider (a board, a bicycle): nothing in the starter calls these yet --------------------------------------
// Three rules that made a skate park feel right (Robin, 2026-12-22: "It should be from the velocity, angles etc", and
// of the quarter pipes: "more like in a skategame where you swing up in the air and can do a trick, then land back
// down in the ramp"): a slope takes speed going up and gives it back going down; a rider who reaches a quarter
// pipe's lip goes straight up from it with the speed he came with, turns in the air and comes down into the same
// ramp. How MrDriver wires them: EXPAND.md, "Ramps and stunts". Cut from here down if the game has no riders.

/** How steeply the ramps rise along `heading` at (x, z): metres up a metre forward, 0 on the flat, at most 1.2. */
export function rampSlope(ramps, x, z, heading, d = 0.2) {
  const fx = Math.sin(heading);
  const fz = -Math.cos(heading);
  const s = (rampHeight(ramps, x + fx * d, z + fz * d) - rampHeight(ramps, x - fx * d, z - fz * d)) / (2 * d);
  return Math.max(-1.2, Math.min(1.2, s));
}

/** What a slope does to a rider's speed along his heading in a second, m/s²: gravity's share down the slope. */
export function slopePull(slope, g = 9.81) {
  return (-g * slope) / Math.hypot(1, slope);
}

/** How much of a rider's speed up a quarter pipe sends him up off its lip, and the most it can be (m/s). */
export const LIP_SHARE = 0.62;
export const LIP_MAX = 5.5;

/**
 * The quarter pipe whose lip a rider at (x, z) moving along `way` (the heading he moves in) has reached: on it,
 * within `near` metres of its top, and going up it. `{ ramp, along, across }` or null.
 */
export function lipOf(ramps, x, z, way, near = 0.5) {
  for (const r of ramps) {
    if (r.profile !== 'quarter') continue;
    const dx = x - r.x;
    const dz = z - r.z;
    const along = dx * r.fx + dz * r.fz;
    if (along < r.len - near || along > r.len) continue;
    const across = dx * -r.fz + dz * r.fx;
    if (Math.abs(across) > r.w / 2) continue;
    if (Math.sin(way) * r.fx + -Math.cos(way) * r.fz < 0.3) continue; // along the lip or down it: no
    return { ramp: r, along, across };
  }
  return null;
}

/**
 * A rider's flight off a quarter pipe's lip, from the speed and the way he came with: `up` m/s straight up,
 * `side` m/s along the lip (he drifts that way in the air), `out` the heading he comes down with (his way turned
 * back in the ramp, as a ball off a wall), `seconds` in the air under gravity `g`.
 */
export function lipFlight(ramp, way, speed, g = 9.81 * 1.25) {
  const dx = Math.sin(way);
  const dz = -Math.cos(way);
  const f = dx * ramp.fx + dz * ramp.fz;
  // (Robin, 2026-12-22: "The quarter pipes throw you too high": 0.62 of the speed, was 0.95, and never more than
  // 5.5 m/s, which is 1.2 m over the lip.)
  const up = Math.min(LIP_MAX, Math.max(1.6, Math.abs(speed) * f * LIP_SHARE));
  const side = Math.abs(speed) * (dx * -ramp.fz + dz * ramp.fx);
  const ox = dx - 2 * f * ramp.fx;
  const oz = dz - 2 * f * ramp.fz;
  return { up, side, out: Math.atan2(ox, -oz), seconds: (2 * up) / g };
}
