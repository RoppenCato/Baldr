// The test ground (Robin, 2026-11-21: "make a driving range you can go to through the menu, to test your vehicles";
// 2026-12-22: "its better if the map is one of those classic racing maps where you go in a big arena with some
// longer paths, some turns, some ramps", and "you start offroad. You should start on the road"): a made-up place of
// its own, not on any map, so a new game can feel every vehicle on its first day. A racing circuit in a walled arena
// 840 m across: a start straight of 500 m with stands beside it, a fast bend, a chicane, a long back stretch, two
// hairpins, esses and a wide last bend, 2.6 km round, on grass. Inside it, by the start, a paved yard with its own
// road for the ramps. No traffic, nobody about. It is built here as a town's data, so the game drives on it as on any
// town. Two layouts: the circuit with jumps on it, and the yard's ramps (small, big, a huge one with a landing, a
// row of bumps). He starts on the road in each. Pure.
import { makeRamp } from './ramps.js';
import { makeTerrain } from './terrain.js';

export const RANGE_ID = 'range';
export const RANGE_LAYOUTS = { race: 'Circuit', ramps: 'Ramps' };
/** The layout of a saved setting; the circuit when it names none. */
export const rangeLayout = (l) => (Object.hasOwn(RANGE_LAYOUTS, l || '') ? l : 'race');

// The circuit's corners, clockwise from the start straight (x east, z south). A smooth closed line is drawn
// through them.
const CORNERS = [
  [-320, 250], [-320, 120], [-320, 0], [-320, -120], [-320, -240], // the start straight, northward
  [-290, -325], [-200, -352], // the first bend, fast, to the east
  [-90, -350], [-10, -350], // a short straight
  [50, -314], [115, -352], // the chicane
  [200, -355], [300, -330], [350, -240], // the long right-hander
  [352, -120], [352, 0], [352, 110], // the back stretch, southward
  [345, 185], [305, 235], [240, 235], [202, 185], // the first hairpin, back north
  [198, 90], [198, -30], [196, -130], // up the infield
  [172, -200], [118, -228], [62, -200], [38, -130], // the second hairpin, back south
  [32, -40], [-12, 40], [30, 120], [-12, 205], // the esses
  [-40, 290], [-120, 345], [-230, 345], [-300, 310], // the wide last bend, onto the start straight
];
const YARD = -195; // the yard's road, x; its ramps stand on it and to its left and right

/** A smooth closed line through points: [[x, z], ...], `per` steps a stretch (Catmull-Rom). */
function loop(points, per = 8) {
  const out = [];
  const n = points.length;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [points[(i + n - 1) % n], points[i], points[(i + 1) % n], points[(i + 2) % n]];
    for (let k = 0; k < per; k++) {
      const t = k / per;
      const at = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
      out.push([Math.round(at(0) * 10) / 10, Math.round(at(1) * 10) / 10]);
    }
  }
  return out;
}

/** The circuit's middle line, closed: [[x, z], ...] from the start straight's south end, clockwise. */
export function rangeCircuit() {
  return loop(CORNERS);
}

/** A place on the circuit, `metres` along it from the line's first point: { x, z, heading }. */
export function onCircuit(metres) {
  const c = rangeCircuit();
  let left = metres;
  for (let i = 0; ; i = (i + 1) % c.length) {
    const [a, b] = [c[i], c[(i + 1) % c.length]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= d) return { x: a[0] + ((b[0] - a[0]) * left) / d, z: a[1] + ((b[1] - a[1]) * left) / d, heading: Math.atan2(b[0] - a[0], -(b[1] - a[1])) };
    left -= d;
  }
}

/** How far along the circuit the place nearest (x, z) is, in metres. */
export function circuitAt(x, z) {
  const c = rangeCircuit();
  let best = 0;
  let bestD = Infinity;
  let run = 0;
  for (let i = 0; i < c.length; i++) {
    const d = Math.hypot(c[i][0] - x, c[i][1] - z);
    if (d < bestD) [bestD, best] = [d, run];
    const b = c[(i + 1) % c.length];
    run += Math.hypot(b[0] - c[i][0], b[1] - c[i][1]);
  }
  return best;
}

/** Where he starts in a layout, on a road and along it: the circuit's start line, or the yard's road. */
export function rangeSpawn(layout = 'race') {
  if (rangeLayout(layout) === 'race') return { x: -320, z: 200, heading: 0, road: 'Start straight' };
  return { x: YARD, z: 246, heading: 0, road: 'Ramp road' };
}

/** The test ground as a town's data (the form of a town file: MAPS.md). */
export function rangeTown(layout = 'race') {
  const R = 420;
  const c = rangeCircuit();
  const ring = [...c, c[0]].flat();
  const roads = [
    { k: 'major', w: 16, d: 1, n: 'Start straight', p: ring },
    // The yard's own road: from the start straight in, and north through the ramps. (Service roads: a street would
    // bring its kerbs, trees, lamps and parked cars in among the ramps.)
    { k: 'service', w: 8, d: 1, n: 'Pit road', p: [-320, 262, -280, 262, YARD, 262, -110, 262] },
    { k: 'service', w: 8, d: 1, n: 'Ramp road', p: [YARD, 262, YARD, 200, YARD, 100, YARD, 0, YARD, -30] },
  ];
  // The stands along the start straight, and a tower at the line (boxes: h metres, c a colour).
  const box = (x0, z0, x1, z1, h, col) => ({ h, c: col, p: [x0, z0, x1, z0, x1, z1, x0, z1] });
  const buildings = [];
  for (let i = 0; i < 5; i++) buildings.push(box(-372, 196 - i * 92, -348, 196 - i * 92 - 78, 9 + (i % 2) * 3, i % 2 ? 3 : 5));
  buildings.push(box(-300, 232, -288, 244, 16, 1));
  return {
    v: 1,
    id: RANGE_ID,
    name: 'Test ground',
    range: true,
    center: [0, 0],
    radius: 500,
    bounds: { minX: -500, maxX: 500, minZ: -500, maxZ: 500 },
    spawn: rangeSpawn(layout),
    roads,
    rails: [],
    buildings,
    areas: [
      // (The grass has a hole where the yard is, so no tree is planted among the ramps.)
      { k: 'park', p: [-R, -R, R, -R, R, R, -R, R], i: [[-290, -44, -96, -44, -96, 284, -290, 284]] },
      // (Paved as a car park: a plaza would get a market's fruit crates.)
      { k: 'parking', p: [-286, -40, -100, -40, -100, 280, -286, 280] },
    ],
    // The arena's wall, all the way round.
    barriers: [{ k: 'wall', p: [-R, -R, R, -R, R, R, -R, R, -R, -R] }],
    spots: [],
    landmarks: [],
    places: [],
    stats: { roads: roads.length, buildings: buildings.length },
    // Flat ground as a height grid, so the ground is painted like any town's.
    terrain: makeTerrain(-700, -700, 10, 141, 141, () => 0),
  };
}

/** The ramps of a layout (sim/ramps.js, `makeRamp`). */
export function rangeRamps(layout = 'race') {
  layout = rangeLayout(layout);
  const ramps = [];
  const N = 0; // a heading: north, the way he faces at the start
  const S = Math.PI;
  if (layout === 'race') {
    // On the circuit: a jump with a landing on the start straight (half the road wide, so it can be passed), a
    // big one on the back stretch, and three bumps before the esses.
    const put = (metres, len, w, h, side = 0, back = false) => {
      const p = onCircuit(metres);
      const rx = Math.cos(p.heading);
      const rz = Math.sin(p.heading);
      ramps.push(makeRamp(Math.round((p.x + rx * side) * 10) / 10, Math.round((p.z + rz * side) * 10) / 10, back ? p.heading + Math.PI : p.heading, len, w, h));
    };
    put(circuitAt(-320, 0), 6, 7, 1.4, 4);
    const jump = circuitAt(352, -90);
    put(jump, 10, 8, 2.6);
    put(jump + 10 + 34 + 11, 11, 8, 2, 0, true); // its landing: the high end toward the jump
    const bumps = circuitAt(198, 30);
    for (let i = 0; i < 3; i++) put(bumps + i * 14, 3, 12, 0.45);
  } else {
    // Straight ahead of the start, bigger and bigger: a small kicker, a big one, a huge one with a landing.
    ramps.push(makeRamp(YARD, 205, N, 2.8, 4, 0.8));
    ramps.push(makeRamp(YARD, 150, N, 6, 6, 1.5));
    ramps.push(makeRamp(YARD, 60, N, 11, 8, 3));
    ramps.push(makeRamp(YARD, 4, S, 12, 8, 2.4)); // the landing: its high end toward the jump
    // To the left a row of bumps; to the right a long box to drive over, and a ramp each way to jump across.
    for (let i = 0; i < 6; i++) ramps.push(makeRamp(YARD - 40, 200 - i * 16, N, 3, 5, 0.5));
    ramps.push(makeRamp(YARD + 44, 200, N, 18, 6, 1.1, 'box'));
    ramps.push(makeRamp(YARD + 44, 120, N, 7, 6, 1.8));
    ramps.push(makeRamp(YARD + 44, 78, S, 7, 6, 1.8));
    // And one big ramp on the start straight, for the fastest cars.
    ramps.push(makeRamp(-320, 60, N, 14, 10, 3.2));
  }
  return ramps;
}
