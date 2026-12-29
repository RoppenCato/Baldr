/* RULES: every number the game plays by, in one place (the Survival game's rule: balancing is editing numbers, not code).
   A unit is a unit of the world and of the picture alike; a grown man is 39 of them, so a metre is 21.7. The idea in
   data/game.json is laid over these (src/idea.js), and an editor may lay its own over that from browser storage ('game.rules').
   Loads in the browser (a global RULES) and in Node (module.exports). */
var RULES = {
  metre: 21.7,                              // units in a metre
  view: { h: 300, narrow: 400, wide: 720, tilt: 0.75 },   // the picture is always 300 units high; its width follows the window between these two. tilt: ground seen at a slant, so a step north is this much of a step east
  loop: { steps: 120, most: 0.1 },          // steps a second, always; and the longest a slow frame may count for (then the game goes slower, never in leaps)
  camera: { lag: 0.12, lead: 24, turn: 0.45 },   // seconds the eye is behind, units it looks ahead at a full run, seconds it takes to look the other way
  hero: {
    walk: 78, sprint: 130, wade: 0.6, accel: 900, turn: 16, r: 7, hp: 100, blow: 14, name: 'The hero',
    strike: 0.4, lands: 0.15, reach: 46, arc: 1.1, step: 34,      // a blow: seconds in all, when it lands, how far, how wide to each side (radians), how fast he steps into it
    dodge: 0.3, dodgeSpeed: 235, safe: 0.22, dodgeRest: 0.25,     // seconds rolling, its speed, seconds nothing touches him, seconds before the next
    guardWalk: 0.45, guardArc: 1.2, hurt: 0.22, knock: 120, mend: 2.5, mendAfter: 6   // mend: health a second once nothing has struck him for a while
  },
  fight: { pause: 0.045, killPause: 0.07 },   // the short stop when a blow lands: what makes it felt (never a shake of the picture)
  world: { w: 3200, h: 2400, seed: 7, kind: 'meadow' },           // the kinds are in src/world.js
  day: { hour: 10, minutes: 16 },           // the hour a new game begins, and minutes of play in a whole day (0: the sun stands still)
  foes: {                                   // speeds in units a second; notice, reach in units; warn: seconds between the sign and the blow; rest: seconds after it
    boar: { body: 'boar', hp: 40, blow: 12, walk: 26, run: 104, notice: 130, reach: 34, warn: 0.5, rest: 1.1, r: 11, size: 1 },
    wolf: { body: 'wolf', hp: 34, blow: 11, walk: 34, run: 122, notice: 190, reach: 38, warn: 0.34, rest: 0.9, r: 10, size: 1 },
    man: { body: 'man', hp: 60, blow: 14, walk: 40, run: 88, notice: 200, reach: 42, warn: 0.42, rest: 0.8, r: 8, size: 1, weapon: 'axe', tint: '#6d3b32' },
    deer: { body: 'deer', hp: 24, blow: 0, walk: 26, run: 150, notice: 150, reach: 0, warn: 0, rest: 0, r: 10, size: 1, shy: true }
  },
  prompt: { reach: 26 },                    // how near a thing must be for its E prompt
  ground: { ahead: 2, keep: 44 },           // milliseconds a frame spent painting ground that is not seen yet; pieces of it kept
  sheets: { rest: 45 },                     // seconds a clip is unused before its pictures are let go
  save: { every: 10, version: 1 },          // autosave seconds; raise version when the save's shape changes and add a step in game.js's Save.setup
  log: { spikeMs: 50, keep: 1200 },         // a frame over spikeMs writes a SPIKE line; lines kept per log
  sound: { master: 0.5, pitch: 0.03, music: 0.35, steps: 26 }     // the whole, how much a take's pitch may wander, the music's share, units between two steps heard
};
var Rules = {
  over: function (base, more) {             /* lays one table over another, as deep as they go; a list or a plain value replaces */
    for (var k in more) {
      if (more[k] && typeof more[k] === 'object' && !Array.isArray(more[k]) && base[k] && typeof base[k] === 'object') Rules.over(base[k], more[k]); else base[k] = more[k];
    }
    return base;
  },
  load: function (storage) {                /* numbers tuned in an editor, kept in the browser */
    try { var t = storage && storage.getItem('game.rules'); if (t) Rules.over(RULES, JSON.parse(t)); } catch (e) { /* not readable: the defaults stand */ }
    return RULES;
  }
};
if (typeof module !== 'undefined') module.exports = { RULES: RULES, Rules: Rules };
