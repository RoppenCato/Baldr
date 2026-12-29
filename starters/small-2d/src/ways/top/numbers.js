// Walk round, seen from above. Lengths in units, the hero 44 high; a square of the map is 40. The walk, the reach and the blow are what our games
// from above came to (Zite, Drok), the stop of time and the kept press are craft/fighting.md's.
export const N = {
  cell: 40, r: 11,
  walk: 172, gain: 2100,                    // at full speed after 0.08 s
  dash: { speed: 470, time: 0.16, again: 0.62, grace: 0.24 },
  blow: { lands: 0.1, time: 0.42, keep: 0.32, reach: 46, wide: 1.35, push: 280, slow: 1 }, // slow 1: a stroke never holds his walk
  shot: { speed: 430, reach: 250, again: 0.46 },
  hold: { blow: 0.055, kill: 0.065, last: 0.095, hurt: 0.07 },
  hearts: 5, grace: 1, back: 260,
  camera: { rate: 14, upright: 1, wide: 0.92 },
  take: 26,
  foe: { hp: 2, run: 92, size: 38, blow: 1, see: 190, reach: 30, tell: 0.5, lunge: 330, lungeTime: 0.17, rest: 0.95, atOnce: 2 }, // the warning lasts as long as the blow is on its way
  flee: { see: 120, run: 150 },
  shoot: { see: 240, tell: 0.6, speed: 165, rest: 1.7 },
};
export const OWN = {
  name: 'Hollow Wood', line: 'Walk the old wood, gather the lanterns the night left behind, and find the door before the boars find you.', play: 'top',
  world: { kind: 'dark_forest', hour: 12 }, hero: { body: 'man', tint: '#3d6fa5', wear: 'coat', cape: true, weapon: 'sword' }, thing: 'lantern',
  foes: [{ name: 'boar', body: 'boar', hp: 2, count: 5 }, { name: 'wolf', body: 'wolf', hp: 2, run: 112, count: 2 }], field: [26, 24], levels: 3,
  goal: { kind: 'gather', count: 6, say: 'Gather the lanterns, then find the door.', won: 'The wood is quiet, and lit again.', lost: 'The wood has you. Once more?' },
};
export const KNOWN = ['thing', 'field', 'map', 'door', 'blocks', 'walls'];
