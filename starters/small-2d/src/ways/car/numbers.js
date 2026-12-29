// Drive, seen from above. Lengths in units, a car is 48 long: about 11 to a metre. How the car holds the road comes from the driving game made from
// this template's grandfather; rivals, the handbrake and the things on the road are new and mine, and nobody has felt them yet.
export const N = {
  car: { long: 48, r: 15, tight: 70, wheel: 7, home: 11, brake: 360, coast: [40, 130], back: { top: 90, gas: 160 }, slow: 330 },
  road: { top: 310, gas: [250, 85], grip: 9, side: 310 },     // how fast, how it gains at a stand and near its top, how it holds, how hard it can turn
  grass: { top: 112, gas: [150, 100], grip: 3.5, side: 200 },
  hand: { grip: 1.9, turn: 1.55, brake: 120 },                 // the handbrake: the tail goes out
  boost: { time: 0.7, top: 1.24, gas: 420 },
  width: 120, edge: 9,
  track: { points: [11, 15], size: [430, 980], wobble: 0.7, stretch: [0.8, 1.3], straights: 0.3, step: 10, bendSpeed: 205, length: [3600, 6600], brakeBend: 260, apart: 1.65, ease: 0.35, easeMost: 60, tries: 40, straight: [140, 240] },
  laps: 3, gates: 8, count: 2.4, rivals: { n: 3, skill: [0.97, 0.93, 0.89, 0.85, 0.8], band: [0.05, 420] }, // skill: how much of the road's best each dares; band: they wait a little for one behind
  camera: { zoom: [1.12, 0.84], ahead: 0.45, most: 0.3, follow: 5, ease: 1.6, lift: 0.03 },
  hold: { crash: 0.05 },
};
export const OWN = {
  name: 'Harbour Mile', line: 'Three laps round the old harbour road before the shops open: hold the bends, and mind the baker\'s van.', play: 'car',
  world: { kind: 'meadow', hour: 7.4 }, look: {}, car: { kind: 'sport', tint: '#e2523a', stripe: true }, thing: 'coin', laps: 3,
  rivals: [{ kind: 'van', tint: '#f0e4cf' }, { kind: 'car', tint: '#4b8fb8' }, { kind: 'pickup', tint: '#6a9a56' }],
  goal: { kind: 'race', place: 1, say: 'Three laps. Go!', won: 'First home, and the bread still warm.', lost: 'They were quicker today. Once more?' },
};
export const KNOWN = ['car', 'thing', 'laps', 'rivals', 'engine', 'auto', 'long', 'road'];
