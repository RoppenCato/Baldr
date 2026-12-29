// Run and jump, seen from the side. Lengths in units, 34 to a square; the hero is 44 high, so a unit is about 4 cm. The run, the jump and the
// forgiveness are FapleGlory's, which Robin liked, made twice as large for a hero twice as large; the numbers stand together: change one, run the test.
export const N = {
  tile: 34, w: 22, h: 41,
  run: 180, gain: 2800, air: 0.85,          // full speed after 0.06 s; in the air a little less is gained
  jump: 460, gravity: 1440, fall: 840,      // 73 high, 0.64 s in the air: two squares up, three across
  cut: 0.45,                                // the button let go early: a low jump (mine; 1 turns it off)
  buffer: 0.12, edge: 0.10,                 // a press this early is kept, one this late after the edge still counts
  nudge: 7, step: 6,                        // a head or a foot that just catches a corner is helped round it
  spring: 690,
  hop: { x: 140, y: 190 }, grace: 1.0,      // hurt: he hops back, and nothing bites for a second
  hearts: 3,
  stomp: { bounce: 300, high: 470 },        // off a foe's back; higher with the button held
  blow: { from: 0.05, to: 0.17, time: 0.3, keep: 0.3, reach: 42, push: 190 }, // a strike, if he has a weapon; it never slows his run
  hold: { blow: 0.055, kill: 0.065, hurt: 0.07 }, // the short stop of time
  camera: { lag: 0.08, upright: 0.8 },      // it follows without running ahead; on a phone held upright it stands farther off, to see ahead
  foe: { run: 46, size: 34, hp: 1, blow: 1, charge: { see: 150, tell: 0.45, k: 2.7, rest: 0.8 }, hop: 330 },
};
export const OWN = {
  name: 'The Lamplighter', line: 'Run and jump from roof to roof and bring back every spark the wind took from the lamps.', play: 'side',
  world: { kind: 'meadow', hour: 18.2 }, look: {},
  hero: { body: 'man', tint: '#b8433a', wear: 'coat', hat: 'none', scarf: true },
  thing: 'star', foes: [{ name: 'slime', body: 'slime', run: 42, tint: '#6fb04a' }, { name: 'boar', body: 'boar', run: 50, mood: 'charge' }, { name: 'bee', body: 'bee', mood: 'fly' }],
  levels: 3, long: 78, goal: { kind: 'reach', say: 'To the flag!', won: 'Every lamp is lit again.', lost: 'The wind has them. Once more?' },
};
export const KNOWN = ['thing', 'long', 'map'];
