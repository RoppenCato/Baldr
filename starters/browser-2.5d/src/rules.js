/* RULES: every number the game plays by, in one place (the Survival game's rule: balancing is editing numbers, not code).
   A system reads its numbers from here; a test prints them; an editor may write them to browser storage under 'game.rules'
   and the game reads that over these defaults (Rules.load). Loads in the browser (a global RULES) and in Node (module.exports). */
var RULES = {
  view: { w: 400, h: 250, px: 3 },        // the logical size in units, and the pixels a unit the game is judged at (Robin: 1200 by 750)
  camera: { lag: 0.12, lead: 24 },        // how softly the camera follows, and how far ahead of the hero it looks
  hero: { walk: 78, sprint: 130, accel: 900, r: 8, h: 39 },   // units a second (a unit is 4.6 cm in the Survival game: a hero 39 tall)
  world: { w: 2400, h: 1600, trees: 60, rocks: 20, seed: 7 },
  creature: { boar: { speed: 48, r: 10, wander: 120, notice: 140, hp: 20 } },
  prompt: { reach: 40 },                   // how near a thing must be for its E prompt
  save: { every: 10, version: 1 },         // autosave seconds; bump version when the save's shape changes and add a migration in Save
  log: { spikeMs: 50, keep: 1200 },         // a frame over spikeMs writes a SPIKE line; lines kept per log
  sound: { master: 0.5, pitch: 0.03 }       // the master gain, and how much a variation's rate may jitter
};
var Rules = {
  load: function (storage) {                /* numbers tuned in an editor, kept in the browser, laid over the defaults */
    try { var t = storage && storage.getItem('game.rules'); if (!t) return RULES; var o = JSON.parse(t); for (var k in o) { if (RULES[k] && typeof o[k] === 'object') { for (var j in o[k]) RULES[k][j] = o[k][j]; } else RULES[k] = o[k]; } } catch (e) {}
    return RULES;
  },
  text: function () { return JSON.stringify(RULES, null, 1); }   /* for an editor's "settings as text" box */
};
if (typeof module !== 'undefined') module.exports = { RULES: RULES, Rules: Rules };
