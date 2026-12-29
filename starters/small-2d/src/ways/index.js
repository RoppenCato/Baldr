// The ways to play this game knows. `node tools/keep.mjs top` leaves only the one you go on with.
import * as car from './car/way.js';
import * as grid from './grid/way.js';
import * as side from './side/way.js';
import * as tap from './tap/way.js';
import * as top from './top/way.js';
export const WAYS = { side, top, tap, grid, car };
