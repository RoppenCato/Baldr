// The towns of the game for a tool in Node: read as the game reads them.
import { readdirSync, readFileSync } from 'node:fs';
import { readMap } from '../../src/sim/mapfile.js';
import { RANGE_ID, rangeTown } from '../../src/sim/range.js';

const TOWNS = new URL('../../public/towns/', import.meta.url);
/** Every town in public/towns, and the test ground. */
export const townIds = () => [...readdirSync(TOWNS).filter((f) => f.endsWith('.json') && f !== 'index.json').map((f) => f.slice(0, -5)), RANGE_ID];
export const openTown = (id) => (id === RANGE_ID ? rangeTown() : readMap(JSON.parse(readFileSync(new URL(`${id}.json`, TOWNS), 'utf8')), { id }).map);
