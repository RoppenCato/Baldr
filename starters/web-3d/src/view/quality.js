// Three levels of picture, and the watch that chooses one: `auto` begins from what the device is, goes down when pictures come too slowly and makes the picture itself smaller when
// the lowest level is not enough. (createAutoQuality and what it has learnt: MrDriver, 2026-12-11, "Its laggy like crazy on pc".) A frame may take 16 ms; on a phone aim at under 12.

export const QUALITY = {
  high: {
    name: 'high', say: 'High', shadows: true, shadowSize: 2048, shadowWide: 44, pixels: 2, antialias: true, clouds: 2048, tufts: 26000, grassNear: 34,
    tuftsFar: 42000, grassFar: 105, flowers: 6000, treesNear: 46, treesFar: 400, motes: 260, bodies: 6
  },
  medium: {
    name: 'medium', say: 'Medium', shadows: true, shadowSize: 1024, shadowWide: 32, pixels: 1.5, antialias: true, clouds: 1024, tufts: 11000, grassNear: 24,
    tuftsFar: 16000, grassFar: 64, flowers: 2600, treesNear: 26, treesFar: 320, motes: 120, bodies: 4
  },
  low: {
    name: 'low', say: 'Low', shadows: false, shadowSize: 512, shadowWide: 24, pixels: 1, antialias: false, clouds: 512, tufts: 4200, grassNear: 17,
    tuftsFar: 0, grassFar: 0, flowers: 500, treesNear: 12, treesFar: 240, motes: 40, bodies: 2
  },
};
export const LEVELS = ['high', 'medium', 'low'];
export const SCALES = [1, 0.8, 0.65, 0.5];
/** The next smaller size of the picture (the smallest stays). */
export const smaller = (k) => SCALES.find((s) => s < k - 0.001) ?? SCALES[SCALES.length - 1];
export const lower = (level) => LEVELS[Math.min(LEVELS.length - 1, LEVELS.indexOf(level) + 1)];
/** True when a program stands in for the graphics card (the browser's graphics acceleration is off): the name it gives says so. */
export const softwareGraphics = (name) => /swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(name || ''));
/** What a device begins with, before anything is measured. */
export const guess = ({ touch, cores = 8, software }) => (software ? 'low' : touch ? (cores >= 8 ? 'medium' : 'low') : 'high');

/**
 * Watches the frame times. frame(ms) gives 'down' when the picture should be made lighter, 'far' when it should go all the way at once, else null. A watch is 90 frames, or 2.5 seconds
 * of at least 8. `early` until it has once been fast enough: one slow watch decides then; later two in a row (another program may have taken the computer for a moment). It never stops watching.
 */
export function createAutoQuality({ slowMs = 24, farMs = 80 } = {}) {
  let samples = [], total = 0, skip = 30, settled = 0, slow = 0;
  const settle = () => { samples = []; total = 0; skip = 30; settled = 0; };
  const api = {
    last: null, watches: 0, early: true,
    reset() { settle(); slow = 0; api.early = true; },
    frame(ms) {
      if (skip > 0 && settled < 1500) { skip--; settled += ms; return null; }
      samples.push(ms); total += ms; if (samples.length < 90 && !(samples.length >= 8 && total >= 2500)) return null;
      const median = samples.slice().sort((a, b) => a - b)[samples.length >> 1]; api.last = median; api.watches++; samples = []; total = 0;
      if (median <= slowMs) { api.early = false; slow = 0; return null; }
      if (++slow < 2 && !api.early) return null;
      slow = 0; settle(); return median > farMs ? 'far' : 'down';
    },
  };
  return api;
}
