// The recordings the game plays: files under public/audio/, names and numbers from Baldr's library
// (C:/dev/Baldr/library/sounds/driving: 20 engines and 19 road sounds). One more: copy its files here, its entry out of
// the library's set.json, and its line into public/audio/CREDITS.md. Every loop is an OGG exactly one round long.

// The engines (audio/engine.js plays them): the revs standing still and at the top of a gear, and the loops with the
// revs each was recorded at; `load` 'on' pulling, 'off' coasting, left out for both. Which car has which: data/cars.js.
export const ENGINE_SETS = {
  // an old petrol four with a carburettor (lovretta): a small car
  old_four: {
    idle: 780,
    redline: 5800,
    layers: [
      { file: 'engines/old_four_1.ogg', rpm: 768, gain: 0.9 },
      { file: 'engines/old_four_2.ogg', rpm: 2445 },
      { file: 'engines/old_four_3.ogg', rpm: 3531 },
    ],
  },
  // a loud petrol four at idle, low, middle and high revs (Pól): a sports car
  rally_four: {
    idle: 900,
    redline: 7200,
    layers: [
      { file: 'engines/rally_four_1.ogg', rpm: 800, gain: 0.9 },
      { file: 'engines/rally_four_2.ogg', rpm: 2256, load: 'off' },
      { file: 'engines/rally_four_3.ogg', rpm: 2256, load: 'on' },
      { file: 'engines/rally_four_4.ogg', rpm: 3306 },
    ],
  },
  // a diesel four at four speeds (GiocoSound): a pickup, a van
  diesel: {
    idle: 840,
    redline: 4300,
    layers: [
      { file: 'engines/diesel_1.ogg', rpm: 840, gain: 0.9 },
      { file: 'engines/diesel_2.ogg', rpm: 1476 },
      { file: 'engines/diesel_3.ogg', rpm: 2010 },
      { file: 'engines/diesel_4.ogg', rpm: 2550 },
    ],
  },
};

// The road's sounds: a loop, or a hit (one of its files by chance).
export const ROAD_SOUNDS = {
  starter: { files: ['road/starter.ogg'] },
  gear: { files: ['road/gear_1.ogg', 'road/gear_2.ogg'] },
  backfire: { files: ['road/backfire.ogg'] },
  tyres_squeal: { files: ['road/tyres_squeal.ogg'], loop: true },
  tyres_howl: { files: ['road/tyres_howl.ogg'], loop: true },
  gravel: { files: ['road/gravel.ogg'], loop: true },
  wind: { files: ['road/wind.ogg'], loop: true },
  landing: { files: ['road/landing.ogg'] },
  crash_small: { files: ['road/crash_small_1.ogg', 'road/crash_small_2.ogg', 'road/crash_small_3.ogg'] },
  crash_middle: { files: ['road/crash_middle_1.ogg', 'road/crash_middle_2.ogg', 'road/crash_middle_3.ogg'] },
  crash_large: { files: ['road/crash_large_1.ogg', 'road/crash_large_2.ogg'] },
  glass: { files: ['road/glass.ogg'] },
  horn_small: { files: ['road/horn_small.ogg'] },
  horn_big: { files: ['road/horn_big.ogg'] },
};
