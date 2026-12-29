// Things fall, take the right ones. By finger ("take": "tap") or with a basket ("take": "catch"). Lengths in units, the short side of the window is 360.
export const N = {
  ground: 84, r: 20,                        // how high the ground lies, how large a thing is
  finger: 15,                               // so much beside it still counts
  every: [0.95, 0.42], speed: [105, 235], ramp: 55, // seconds between two, how fast they fall: from, to, after so many seconds
  level: 0.16,                              // each level begins and ends so much quicker
  hero: { run: 330, gain: 3600, finger: 900, wide: 27, high: 46, forgive: 9 }, // the basket: a thing that just misses its edge is caught
  row: 5, most: 5,                          // so many in a row for the next times-so-many
  hearts: 3, hold: { take: 0.022, bad: 0.07, great: 0.04 },
};
export const OWN = {
  name: 'Orchard Evening', line: 'The wind shakes the last apples down: catch them before the grass does, and let the wasps go by.', play: 'tap', take: 'catch',
  world: { kind: 'meadow', hour: 17.6 }, hero: { body: 'man', tint: '#c98a2e', wear: 'apron', hat: 'straw' },
  things: [{ thing: 'apple', points: 1, often: 6 }, { thing: 'pear', points: 2, often: 2 }, { thing: 'bee', bad: true, often: 2, sway: 34 }],
  levels: 3, goal: { kind: 'gather', count: 18, say: 'Fill the basket!', won: 'Pie for the whole street.', lost: 'Stung! Once more?' },
};
export const KNOWN = ['take', 'fall', 'miss', 'pace', 'thing'];
