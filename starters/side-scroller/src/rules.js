/* RULES: every number the game plays by. Balancing is editing here (or in data/game.json for one idea), never in the code.
   Units: the picture is 250 units high, the hero 22 tall and 9 wide, a square of a level is 16.
   FELT means Robin has played with the number (in FapleGlory, 2026-11-04) and said so; his words stand beside it. "not felt" means nobody has.
   Loads in the page (a global RULES) and in Node. */
var RULES = {
  loop: { hz: 120, most: 12 },               // steps a second, always the same; at most this many in one picture (a page that slept does not run an hour)
  view: { h: 250, phone: 190, wMin: 300, wMax: 640, dpr: 2 },   // units from top to bottom on a computer (FELT) and on a phone on its side (nearer, not felt); the width follows the window
  camera: { lag: 0.08, lead: 0, lagY: 0.22, band: 46 },   // FELT "better": right behind him, no lead ("disorienting" with one). Up and down: only when he has landed higher or leaves the band (not felt)

  hero: {
    walk: 90, accel: 1400,                   // FELT "works well": a screen of 400 in 4.4 s
    jump: 230, gravity: 720, fall: 420,      // FELT "better" (it was 215 and too low): 36.7 units high, 0.64 s in the air
    buffer: 0.12, coyote: 0.1, edge: 4,      // asked for by Robin, never tried by him: a jump pressed this long before landing counts; this long after an edge too; the feet may hang so far over
    w: 9, h: 22, hp: 50, heal: 0.6,          // heal: health a second, always; FELT as a whole
    knock: 70, hop: 90, grace: 1.0,          // FELT "works well": a bump throws him back, then a second in which nothing can touch him
    climb: 62, pit: 10,                      // up a ladder; what a fall into a gap costs (he is set back where he last stood). Not felt
    pause: 0.05                              // he and what he struck stand still this long at a blow. Not felt; never shake the picture instead
  },

  /* What is in the hand. A row with `speed` flies. dmg is from, to; every: seconds between two; push: how far the struck one is thrown. */
  weapons: {
    sword: { reach: 21, dmg: [6, 10], every: 0.35, push: 70, sound: 'swish', hit: 'hit', look: 'sword' },     // a blow of 20 far, 6 to 10, each 0.35 s stood in FapleGlory
    axe: { reach: 19, dmg: [11, 16], every: 0.55, push: 120, sound: 'swish_heavy', hit: 'hit_axe', look: 'axe' },
    spear: { reach: 31, dmg: [7, 11], every: 0.5, push: 95, sound: 'swish', hit: 'hit', look: 'spear' },
    fists: { reach: 12, dmg: [4, 7], every: 0.24, push: 45, sound: 'swish', hit: 'hit', look: 'none' },
    whip: { reach: 26, dmg: [5, 9], every: 0.4, push: 40, sound: 'swish', hit: 'hit', look: 'whip' },
    staff: { speed: 240, range: 150, dmg: [7, 12], every: 0.4, push: 40, w: 7, h: 5, band: 5, sound: 'cast', hit: 'spell', look: 'staff', shot: 'bolt' },   // FELT "works well" (his first hero threw bolts)
    bow: { speed: 330, range: 250, dmg: [9, 14], every: 0.55, push: 55, w: 9, h: 2, band: 5, drop: 60, sound: 'bow', hit: 'hit', look: 'bow', shot: 'arrow' },
    gun: { speed: 420, range: 220, dmg: [9, 14], every: 0.5, push: 60, w: 6, h: 2, band: 5, rounds: 6, back: 1.2, sound: 'shot', hit: 'hit', look: 'gun', shot: 'round' }   // six, and one back each 1.2 s
  },
  sameWeapon: { blade: 'sword', knife: 'sword', dagger: 'sword', club: 'axe', hammer: 'axe', mace: 'axe', lance: 'spear', pike: 'spear', hands: 'fists', wand: 'staff', magic: 'staff', crossbow: 'bow', pistol: 'gun', revolver: 'gun', rifle: 'gun' },

  /* What meets him. One row a body, one habit a row: that is what one remembers it by. An idea changes name, hp, blow, run, size, tint. */
  bodies: {
    blob: { habit: 'hop', hp: 24, run: 22, blow: 5, w: 15, h: 12, again: 0, see: 0 },                        // FELT "works well" as numbers (three blows, slow, a bump of 5)
    beetle: { habit: 'scurry', hp: 24, run: 34, blow: 5, w: 15, h: 10, dash: [0.4, 0.7], wait: [0.5, 1.0], see: 0 },
    boar: { habit: 'charge', hp: 40, run: 20, rush: 128, blow: 9, w: 24, h: 15, see: 120, warn: 0.5, rest: 0.9, legs: 'boar' },
    wolf: { habit: 'charge', hp: 34, run: 34, rush: 150, blow: 8, w: 25, h: 16, see: 135, warn: 0.36, rest: 0.6, legs: 'wolf' },
    flyer: { habit: 'swoop', hp: 14, run: 30, rush: 118, blow: 6, w: 13, h: 10, see: 115, warn: 0.42, rest: 1.1, up: 44 },
    man: { habit: 'fight', hp: 46, run: 38, blow: 9, w: 9, h: 22, see: 130, warn: 0.45, rest: 0.75, reach: 21 }
  },
  sameBody: { slime: 'blob', jelly: 'blob', mushroom: 'blob', scarab: 'beetle', crab: 'beetle', spider: 'beetle', bug: 'beetle', beast: 'boar', pig: 'boar', bull: 'boar', bear: 'boar', dog: 'wolf', fox: 'wolf',
    bat: 'flyer', bird: 'flyer', crow: 'flyer', jackdaw: 'flyer', moth: 'flyer', wasp: 'flyer', ghost: 'flyer', raider: 'man', bandit: 'man', guard: 'man', soldier: 'man', skeleton: 'man', knight: 'man' },

  spikes: { blow: 10 },
  things: { heart: 15 },                     // what a heart gives back
  sound: { master: 0.8, music: 0.35, place: 0.5, pitch: 0.03 },   // the music under the blows: 0.35 as in FapleGlory
  save: { version: 1 },
  log: { spikeMs: 50, keep: 1200 }
};
if (typeof module !== 'undefined') module.exports = RULES;
