// Finds where a drivable road is blocked by something solid: real map data puts a house's corner, a wall or a gate over
// a road now and then, and he finds it by driving into it. Walks the middle of every drivable road and says where a
// car's body hits, on what kind of road, and for how far.
//
//   npm run blocked                                   every town in public/towns, and the test ground
//   npm run blocked -- gridby -200 -200 200 200       one town, inside a box (minX minZ maxX maxZ)
import { buildWorld } from '../../src/sim/world.js';
import { openTown, townIds } from './open-town.mjs';

const RADIUS = 1; // how wide a body is tried: about a car's half width, so what stands at the kerb is no block
const STEP = 1.5;
const [one, x0 = -1e9, z0 = -1e9, x1 = 1e9, z1 = 1e9] = process.argv.slice(2);

for (const id of one ? [one] : townIds()) {
  const town = openTown(id);
  const world = buildWorld(town);
  const runs = [];
  let tried = 0;
  for (const road of town.roads) {
    if (!road.d) continue;
    const p = road.p;
    let run = null;
    for (let i = 2; i < p.length; i += 2) {
      const len = Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]);
      for (let d = 0; d <= len; d += STEP) {
        const x = p[i - 2] + ((p[i] - p[i - 2]) * d) / len;
        const z = p[i - 1] + ((p[i + 1] - p[i - 1]) * d) / len;
        if (x < +x0 || x > +x1 || z < +z0 || z > +z1) continue;
        tried++;
        if (!world.collide(x, z, RADIUS).hit) {
          run = null;
          continue;
        }
        if (!run) runs.push((run = { road, x, z, metres: 0, house: world.solidAt(x, z) !== null }));
        run.metres += STEP;
      }
    }
  }
  console.log(`${id}: ${tried} points on drivable roads, ${runs.length} blocked stretches`);
  for (const r of runs) console.log(`  (${r.x.toFixed(1)}, ${r.z.toFixed(1)}) ${r.road.k} "${r.road.n || ''}" ${r.road.w} m wide${r.road.b ? ', a bridge' : ''}${r.road.t ? ', a tunnel' : ''}: ${r.metres.toFixed(0)} m, ${r.house ? 'inside a building' : 'a wall, a tree, a parked car or water'}`);
}
