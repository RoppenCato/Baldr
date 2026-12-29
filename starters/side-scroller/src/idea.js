/* Idea: the one door for data/game.json (the form: concepts/examples/README.md in Baldr). What is left out gets this starter's own
   value; what is not known or cannot be is said in plain words in `notes` (shown once in the log) and the game goes on.
   Idea.read(json, RULES) gives { name, line, world, look, hero, can, foes, take, goal, sound, levels, notes }. Loads in Node. */
var Idea = (function () {
  function need(name, file, key) { if (typeof module !== 'undefined' && typeof require === 'function') { const m = require(file); return key ? m[key] : m; } return window[name]; }
  const Level = need('Level', './level.js'), Reach = need('Reach', './reach.js'), WORLDS = need('WORLDS', './worlds.js', 'WORLDS'), ALSO = need('WORLDS_ALSO', './worlds.js', 'ALSO');
  const KNOWN = {
    '': ['name', 'line', 'starter', 'view', 'world', 'look', 'hero', 'can', 'foes', 'take', 'goal', 'sound', 'level', 'levels', 'note'],
    world: ['kind', 'seed', 'hour', 'weather', 'day_minutes'], look: ['light', 'sky', 'mist', 'ground', 'leaf', 'soil', 'stone'], hero: ['name', 'weapon', 'hp', 'run', 'tint', 'wear', 'hair', 'skin', 'shield'],
    foe: ['name', 'body', 'hp', 'blow', 'run', 'size', 'tint', 'count', 'again', 'after', 'at', 'weapon', 'wear', 'see'], take: ['name', 'body', 'tint', 'stays'], goal: ['kind', 'what', 'count', 'seconds', 'at', 'say', 'then', 'won', 'lost'], sound: ['music', 'place'], level: ['name', 'map', 'seed', 'length', 'things']
  };
  const CAN = ['strike', 'shoot', 'jump', 'climb'], WEAR = ['hood', 'hat', 'cap', 'hair', 'helm'], THINGS = ['lamp', 'coin', 'fruit', 'gem', 'flower'], WEATHER = ['clear', 'snow', 'rain', 'dust', 'leaves', 'fireflies', 'pollen'];
  const MUSIC = ['journey', 'village', 'danger'], MUSIC_ALSO = { calm: 'village', day: 'village', town: 'village', road: 'journey', mountain: 'journey', battle: 'danger', cave: 'danger', night: 'village', dark: 'danger', title: 'journey', none: 'none' };
  const PLACES = ['birds', 'wind', 'forest', 'town', 'none'], PLACES_ALSO = { city: 'town', meadow: 'birds', village: 'birds', desert: 'wind', snow: 'wind', mountain: 'wind', night: 'forest', dark_forest: 'forest', cave: 'wind' };

  function read(json, RULES) {
    const notes = [], note = (s) => { if (!notes.includes(s)) notes.push(s); }, isObject = (o) => o && typeof o === 'object' && !Array.isArray(o);
    const j = isObject(json) ? json : (note('the idea is not a JSON object: the starter\'s own values stand'), {});
    const strange = (o, where) => { for (const k of Object.keys(o || {})) if (!KNOWN[where].includes(k)) note((where ? where + '.' : '') + k + ' is not something this starter knows'); };
    const num = (v, or, lo, hi, what) => { if (v === undefined || v === null || v === '') return or; const n = Number(v); if (!Number.isFinite(n)) { note(what + ' should be a number, not "' + v + '"'); return or; } if (n < lo || n > hi) note(what + ' is ' + n + ': kept between ' + lo + ' and ' + hi); return Math.min(hi, Math.max(lo, n)); };
    const text = (v, or) => (typeof v === 'string' && v ? v : or), cap = (s) => s[0].toUpperCase() + s.slice(1);
    const colour = (v, what) => { if (v === undefined || v === '' || v === null) return null; if (/^#[0-9a-f]{6}$/i.test(v)) return v; note(what + ' should be a colour like #7a3b2a, not "' + v + '"'); return null; };
    const pick = (v, list, also, or, what) => { const k = String(text(v, or)).toLowerCase().replace(/[ -]/g, '_'); if (list.includes(k)) return k; if (also && also[k]) return also[k]; note(what + ' "' + v + '" is not here: ' + or + ' stands in (there are ' + list.join(', ') + ')'); return or; };
    const run = (v, or, what) => { const n = num(v, or, 0.2, 300, what); if (n === or || n >= 15) return n; const u = Math.round(n * 90 / 4.4); note(what + ' ' + n + ' is read as metres a second, as in the 3D starters: ' + u + ' units'); return u; };   /* 4.4 m a second there is the run of 90 here */
    ['world', 'look', 'hero', 'take', 'goal', 'sound', 'level'].forEach((k) => { if (j[k] !== undefined && !isObject(j[k])) note(k + ' should be { ... }'); else strange(j[k], k); }); strange(j, '');
    const w = isObject(j.world) ? j.world : {}, L = isObject(j.look) ? j.look : {}, h = isObject(j.hero) ? j.hero : {}, G = isObject(j.goal) ? j.goal : {}, T = isObject(j.take) ? j.take : {}, S = isObject(j.sound) ? j.sound : {};
    if (j.view !== undefined && j.view !== 'side') note('view "' + j.view + '": this starter is seen from the side');

    const kind = pick(w.kind, Object.keys(WORLDS), ALSO, 'meadow', 'world.kind'), I = { name: text(j.name, 'New game'), line: text(j.line, '') };
    I.world = { kind: kind, seed: Math.round(num(w.seed, 7, -1e9, 1e9, 'world.seed')), hour: num(w.hour, 9.5, 0, 24, 'world.hour') % 24, weather: w.weather ? pick(w.weather, WEATHER, { cloudy: 'clear', storm: 'rain' }, 'clear', 'world.weather') : '' };
    I.look = {}; for (const k of KNOWN.look) { const c = colour(L[k], 'look.' + k); if (c) I.look[k] = c; }

    const weapons = Object.keys(RULES.weapons), can = Array.isArray(j.can) ? j.can.map(String) : CAN;
    for (const c of can) if (!CAN.includes(c)) note('can "' + c + '" is not built in this starter (there are ' + CAN.join(', ') + ')');
    I.can = { jump: !Array.isArray(j.can) || can.includes('jump') || !can.length, strike: can.includes('strike') || can.includes('shoot') };
    I.hero = { name: text(h.name, ''), weapon: pick(h.weapon, weapons, RULES.sameWeapon, 'sword', 'hero.weapon'), hp: num(h.hp, RULES.hero.hp, 1, 1e5, 'hero.hp'), walk: run(h.run, RULES.hero.walk, 'hero.run'), tint: colour(h.tint, 'hero.tint') || '#a8443a', wear: pick(h.wear, WEAR, { leather: 'hood', cloak: 'hood', tunic: 'hair', rags: 'hair', mail: 'helm', dress: 'hair' }, 'hood', 'hero.wear'), hair: colour(h.hair, 'hero.hair'), skin: colour(h.skin, 'hero.skin') };
    if (h.shield) note('hero.shield is not built in this starter');
    if (can.includes('shoot') && !can.includes('strike') && !RULES.weapons[I.hero.weapon].speed) note('he can only shoot, and a ' + I.hero.weapon + ' does not fly: it strikes');

    const list = Array.isArray(j.foes) ? j.foes : j.foes === undefined ? [{ name: 'Blob', body: 'blob', count: 5 }, { name: 'Boar', body: 'boar', count: 3 }] : (note('foes should be a list'), []);
    if (list.length > 9) note('only nine kinds of foes: a map has the marks 1 to 9');
    I.foes = list.slice(0, 9).map((f0, i) => {
      const f = isObject(f0) ? f0 : {}, q = 'foes[' + i + '].'; strange(f, 'foe');
      const body = pick(f.body === undefined ? f.name : f.body, Object.keys(RULES.bodies), RULES.sameBody, 'blob', q + 'body'), B = RULES.bodies[body];
      return { name: text(f.name, cap(body)), body: body, like: String(f.body || body).toLowerCase(), hp: num(f.hp, B.hp, 1, 1e6, q + 'hp'), blow: num(f.blow, B.blow, 0, 1e5, q + 'blow'), run: run(f.run, B.run, q + 'run'), size: num(f.size, 1, 0.5, 3, q + 'size'), tint: colour(f.tint, q + 'tint'),
        count: Math.round(num(f.count, 3, 0, 40, q + 'count')), again: num(f.again, 0, 0, 1e5, q + 'again'), after: num(f.after, 0, 0, 1e5, q + 'after'), at: f.at === 'far' ? 'far' : 'round', see: num(f.see, B.see, 0, 600, q + 'see'), weapon: pick(f.weapon, weapons, RULES.sameWeapon, 'axe', q + 'weapon'), wear: pick(f.wear, WEAR, null, 'helm', q + 'wear') };
    });

    let g = pick(G.kind, ['reach', 'fell', 'gather', 'last'], null, 'reach', 'goal.kind');
    I.goal = { kind: g, what: text(G.what, ''), count: Math.round(num(G.count, g === 'reach' || g === 'last' ? 0 : 8, 0, 999, 'goal.count')), seconds: num(G.seconds, g === 'last' ? 90 : 0, 0, 36000, 'goal.seconds'), then: text(G.then, ''), won: text(G.won, 'Well done.'), lost: text(G.lost, 'Not this time.') };
    if (g === 'fell' && I.goal.what && !I.foes.some((f) => f.name === I.goal.what)) { note('goal.what "' + I.goal.what + '" is none of the foes (' + I.foes.map((f) => f.name).join(', ') + '): any foe counts'); I.goal.what = ''; }
    const guess = { lamp: /lamp|light|lantern|candle|spark/i, coin: /coin|gold|silver|money/i, gem: /gem|stone|crystal|shard/i, flower: /flower|herb|bloom|rose/i }, named = T.name || (g === 'gather' ? I.goal.what : ''), by = THINGS.find((k) => guess[k] && guess[k].test(named || '')) || 'fruit';
    I.take = { stays: T.stays === true, name: text(named, 'apple'), body: T.body === undefined ? by : pick(T.body, THINGS, { berry: 'fruit', apple: 'fruit', lantern: 'lamp', crystal: 'gem' }, 'fruit', 'take.body'), tint: colour(T.tint, 'take.tint') };

    /* the levels: drawn by hand or from a seed. A seed nobody can walk through is passed over for the next */
    const from = Array.isArray(j.levels) && j.levels.length ? j.levels : [isObject(j.level) ? j.level : {}];
    I.levels = from.map((l0, i) => {
      const l = isObject(l0) ? l0 : {}, q = from.length > 1 ? 'level ' + (i + 1) + ': ' : 'the level: '; if (i || Array.isArray(j.levels)) strange(l, 'level');
      if (Array.isArray(l.map)) {
        const got = Level.read(l.map, I.foes.length); got.faults.concat(got.stage ? Reach.says(got.stage, RULES, { walk: I.hero.walk }).faults : []).forEach((s) => note(q + s));
        if (got.stage && got.stage.holds.length) return { name: text(l.name, ''), map: l.map };
        note(q + 'it cannot be stood in, so one from a seed stands in');
      }
      const seed = Math.round(num(l.seed, I.world.seed + i * 101, -1e9, 1e9, 'level.seed')), length = num(l.length, 150, 60, 600, 'level.length'), things = num(l.things, g === 'gather' ? Math.max(I.goal.count + 2, Math.ceil(I.goal.count * 1.25)) : 8, 0, 99, 'level.things');
      let map = null; for (let k = 0; k < 12; k++) { map = Level.fromSeed(seed + k * 1009, length, I.foes.length, things); if (!Reach.says(Level.read(map, I.foes.length).stage, RULES, { walk: I.hero.walk }).faults.length) break; }
      return { name: text(l.name, ''), map: map, seed: seed };
    });
    const stages = I.levels.map((l) => Level.read(l.map, I.foes.length).stage), count = (f) => stages.reduce((s, st) => s + f(st), 0);
    if (g === 'gather') { const n = Math.max(...stages.map((st) => st.things.filter((t) => t.kind === 'thing').length)); if (!n) { note('the goal is to gather and there is nothing to take (*): reach the way out instead'); I.goal.kind = g = 'reach'; } else if (I.goal.count > n) { note('the goal asks for ' + I.goal.count + ' and the level holds ' + n + ': ' + n + ' are asked for'); I.goal.count = n; } }
    if (g === 'fell' && !I.foes.length) { note('the goal is to fell foes and there are none: reach the way out instead'); I.goal.kind = g = 'reach'; }
    if (g === 'fell') { const rows = I.foes.map((f, i) => ({ f: f, n: f.again ? 1e9 : count((st) => st.marks.filter((m) => m.kind === i).length) || f.count })).filter((r) => !I.goal.what || r.f.name === I.goal.what), n = rows.reduce((s, r) => s + r.n, 0); if (n < I.goal.count) { note('the goal asks for ' + I.goal.count + ' and only ' + n + ' ever come (give a foe "again"): ' + n + ' are asked for'); I.goal.count = n; } }
    if (g === 'reach' && stages.some((st) => !st.out)) note('the goal is to reach the way out and a level has none (!): its far end counts');
    const s1 = (n, one) => n + ' ' + one + (n === 1 ? '' : 's');
    I.goal.say = text(G.say, { reach: 'To the end of the road.', fell: 'Fell ' + (I.goal.what ? s1(I.goal.count, I.goal.what) : I.goal.count + ' of them') + '.', gather: (!I.take.stays ? 'Gather ' : I.take.body === 'lamp' ? 'Light ' : 'Wake ') + s1(I.goal.count, I.take.name) + '.', last: 'Hold out for ' + Math.round(I.goal.seconds) + ' seconds.' }[g]);
    I.sound = { music: S.music === '' ? 'none' : pick(S.music, MUSIC.concat('none'), MUSIC_ALSO, 'journey', 'sound.music'), place: S.place === '' ? 'none' : pick(S.place, PLACES, PLACES_ALSO, WORLDS[kind].place, 'sound.place') };
    I.notes = notes; return I;
  }
  return { read: read, CAN: CAN, WEAR: WEAR, THINGS: THINGS, WEATHER: WEATHER, MUSIC: MUSIC, PLACES: PLACES };
})();
if (typeof module !== 'undefined') module.exports = Idea;
