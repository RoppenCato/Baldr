/* Idea: the game begins from an idea written as a file, data/game.json (the form: C:/dev/Baldr/concepts/examples/README.md). A page opened
   from disk may not read a .json, so tools/idea.js writes the same words into data/game.js (npm start and npm test do it).
   Idea.lay(RULES, idea) lays it over the rules and gives { foes, goal, can, sound, look, name, line, unknown: [...] }: what this starter
   does not know is named in unknown, said once in the log, and the game goes on. Loads in Node. */
var Idea = (function () {
  var KNOWN = {
    '': ['name', 'line', 'starter', 'view', 'world', 'look', 'hero', 'can', 'foes', 'goal', 'sound', 'kit'], world: ['kind', 'seed', 'hour', 'day_minutes', 'weather'], look: ['light', 'mist', 'ground'],
    hero: ['name', 'weapon', 'shield', 'hp', 'run', 'tint'], can: ['strike', 'guard', 'dodge', 'sprint', 'gather'], sound: ['music', 'place'],
    foe: ['name', 'body', 'hp', 'blow', 'run', 'size', 'tint', 'count', 'again', 'after', 'at'], goal: ['kind', 'what', 'count', 'at', 'seconds', 'say', 'won', 'lost']
  };
  var WEAPONS = ['sword', 'axe', 'spear', 'staff', 'fists'], GOALS = ['fell', 'gather', 'reach', 'last'];
  function lay(R, idea, worlds) {
    idea = idea || {}; var un = [], w = idea.world || {}, h = idea.hero || {}, m = R.metre;
    function look(part, o, where) { for (var k in o) if (KNOWN[part].indexOf(k) < 0) un.push((where ? where + '.' : '') + k); }
    look('', idea); look('world', w, 'world'); look('look', idea.look || {}, 'look'); look('hero', h, 'hero'); look('sound', idea.sound || {}, 'sound'); if (idea.goal) look('goal', idea.goal, 'goal');
    if (idea.view && idea.view !== 'above') un.push('view "' + idea.view + '" (this starter sees from above)'); if (idea.kit) un.push('kit "' + idea.kit + '"');
    if (w.kind) { if (!worlds || worlds[w.kind]) R.world.kind = w.kind; else un.push('world.kind "' + w.kind + '"'); }
    if (w.weather && w.weather !== 'clear' && w.weather !== 'snow') un.push('world.weather "' + w.weather + '"');
    if (w.seed != null) R.world.seed = w.seed; if (w.hour != null) R.day.hour = w.hour; if (w.day_minutes != null) R.day.minutes = w.day_minutes;
    if (h.name) R.hero.name = h.name; if (h.hp) R.hero.hp = h.hp; if (h.tint) R.hero.tint = h.tint; if (h.shield != null) R.hero.shield = !!h.shield;
    if (h.run) { R.hero.sprint = h.run * m * R.hero.sprint / R.hero.walk; R.hero.walk = h.run * m; }   /* metres a second */
    if (h.weapon) { if (WEAPONS.indexOf(h.weapon) >= 0) R.hero.weapon = h.weapon; else un.push('hero.weapon "' + h.weapon + '"'); }
    var can = idea.can || KNOWN.can.slice(); can.forEach(function (k) { if (KNOWN.can.indexOf(k) < 0) un.push('can "' + k + '"'); }); if (idea.can) can = can.concat(['sprint', 'gather']);
    var foes = (idea.foes || []).map(function (f, i) { look('foe', f, 'foes[' + i + ']'); if (!R.foes[f.body]) un.push('foes[' + i + '].body "' + f.body + '"'); return foe(R, f); });
    var goal = idea.goal || null; if (goal && GOALS.indexOf(goal.kind) < 0) { un.push('goal.kind "' + goal.kind + '"'); goal = null; }
    return { name: idea.name || 'Game', line: idea.line || '', foes: foes, goal: goal, can: can, sound: idea.sound || {}, look: idea.look || {}, unknown: un };
  }
  function foe(R, f) {                      /* a short row (body, count, at ...) made whole with what its body has in RULES.foes */
    var K = R.foes[f.body] || R.foes.boar, o = {}, k; for (k in K) o[k] = K[k]; ['hp', 'blow', 'size', 'tint'].forEach(function (q) { if (f[q] != null && f[q] !== '') o[q] = f[q]; }); if (f.run) o.run = f.run * R.metre;
    o.name = f.name || f.body || 'boar'; o.r = K.r * (o.size || 1); o.reach = K.reach * (o.size || 1); o.count = f.count == null ? 1 : f.count; o.again = f.again || 0; o.after = f.after || 0; o.at = f.at || 'round'; return o;
  }
  return { lay: lay, foe: foe, KNOWN: KNOWN, WEAPONS: WEAPONS, GOALS: GOALS };
})();
if (typeof module !== 'undefined') module.exports = Idea;
