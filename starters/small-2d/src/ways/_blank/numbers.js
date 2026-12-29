// A way of your own begins here: copy this folder (README, "A way of your own"). What it plays now: a thing swings over a ring, press when it is in it.
// Lengths in units, the short side of the window is 360; times in seconds.
export const N = {
  over: 1.7, quicker: 0.95, level: 0.12, // seconds for once over and back; so much of it is left after each hit; each level begins so much quicker
  span: 130, high: 210, ring: 24,        // how far it swings to each side, how high over the ground, how much beside the middle still counts
  ground: 110, hearts: 3, again: 0.16,   // where the ground lies from below; how long after a press the next one counts
  hold: { hit: 0.045, miss: 0.08 },      // a blow stops time for a moment
};
// An idea with next to nothing in it takes these. Every word here is only this example's: an idea of its own never speaks them.
export const OWN = {
  name: 'Swing and Stop', line: 'It swings over the ring and gets quicker each time. Press when it is in it.', world: { kind: 'meadow', hour: 16.5 },
  hero: { body: 'man', tint: '#3f7fb0', hat: 'cap' }, thing: 'star', levels: 3, goal: { kind: 'gather', count: 8, say: 'Press when it is in the ring!', won: 'What an eye.', lost: 'Once more?' },
};
export const KNOWN = ['thing']; // the fields of game.json that only this way knows; another one is named in the console
