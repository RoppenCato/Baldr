// The one door for data/game.json, the idea the game begins from. What is left out gets the starter's own value; what is not known or cannot be is said in plain
// words (in `notes`, once in the log) and the game goes on. The form: README.md, "The idea".
import { ALSO, WORLDS } from '../data/worlds.js';
import { SAME, WEAPONS } from '../data/weapons.js';
import { FOES, LIKE } from '../data/foes.js';
import { HERO } from '../data/hero.js';

export const CAN = ['strike', 'guard', 'jump', 'dodge', 'sprint', 'sneak', 'shoot'];
const KNOWN = {
  '': ['name', 'line', 'starter', 'view', 'world', 'look', 'hero', 'can', 'foes', 'goal', 'sound', 'kit', 'note'],
  world: ['kind', 'seed', 'hour', 'day_minutes', 'weather', 'models'], model: ['file', 'at', 'turn', 'size', 'solid'],
    look: ['light', 'sky', 'mist', 'ground', 'leaf'], hero: ['name', 'weapon', 'shield', 'hp', 'run', 'tint', 'wear'],
  foe: ['name', 'body', 'hp', 'blow', 'run', 'size', 'tint', 'count', 'again', 'after', 'at', 'mood', 'see'],
    goal: ['kind', 'what', 'count', 'at', 'hp', 'seconds', 'say', 'won', 'lost', 'tint'], sound: ['music', 'place'],
};
export const WEAR = ['leather', 'rags', 'tunic', 'mail', 'dress'];
const WEATHER = ['clear', 'cloudy', 'rain', 'snow'];

export function readSpec(json) {
  const notes = [], note = (s) => { if (!notes.includes(s)) notes.push(s); };
  const j = json && typeof json === 'object' && !Array.isArray(json) ? json : (note('the idea is not a JSON object: the starter\'s own values stand'), {});
  const strange = (o, where) => {
    for (const k of Object.keys(o || {})) if (!KNOWN[where].includes(k)) note(`${where ? where + '.' : ''}${k} is not something this starter knows`);
  };
  const num = (v, or, lo, hi, what) => {
    if (v === undefined || v === null || v === '') return or; const n = Number(v);
    if (!Number.isFinite(n)) { note(`${what} should be a number, not "${v}"`); return or; }
    if (n < lo || n > hi) note(`${what} is ${n}: kept between ${lo} and ${hi}`); return Math.min(hi, Math.max(lo, n));
  };
  const text = (v, or) => (typeof v === 'string' && v ? v : or);
  const colour = (v, what) => {
    if (v === undefined || v === '' || v === null) return null; if (/^#[0-9a-f]{6}$/i.test(v)) return v;
    note(`${what} should be a colour like #7a3b2a, not "${v}"`); return null;
  };
  const row = (v, table, also, or, what) => {
    const k = text(v, or), key = String(k).toLowerCase().replace(/[ -]/g, '_'); if (table[key]) return key; if (also[key]) return also[key];
    note(`${what} "${k}" is not here: ${or} stands in (there are ${Object.keys(table).join(', ')})`); return or;
  };
  strange(j, ''); strange(j.world, 'world'); strange(j.look, 'look'); strange(j.hero, 'hero'); strange(j.goal, 'goal'); strange(j.sound, 'sound');

  const S = { name: /\{\{/.test(j.name) ? 'The green valley' : text(j.name, 'New game'), line: text(j.line, ''), view: 'behind' };
  if (j.view !== undefined) {
    if (['behind', 'eyes', 'above'].includes(j.view)) S.view = j.view; else note(`view "${j.view}" is not here: behind stands in (behind, eyes, above)`);
  }

  const w = j.world || {}, kind = row(w.kind, WORLDS, ALSO, 'meadow', 'world.kind'), W = { ...WORLDS[kind] };
  let weather = text(w.weather, 'clear'); if (!WEATHER.includes(weather)) { note(`world.weather "${weather}" is not here (${WEATHER.join(', ')})`); weather = 'clear'; }
  S.world = {
    kind, seed: Math.round(num(w.seed, 7, -1e9, 1e9, 'world.seed')), hour: num(w.hour, 16.5, 0, 24, 'world.hour') % 24,
    day: num(w.day_minutes, 12, 0, 600, 'world.day_minutes') * 60, weather, W
  };
  // models of his own: { file, at: [x, z], turn: degrees, size, solid: how far round it nobody comes, or [wide, deep] for a house }
  if (w.models !== undefined && !Array.isArray(w.models)) note('world.models should be a list');
  W.models = (Array.isArray(w.models) ? w.models : []).slice(0, 60).flatMap((m, i) => {
    strange(m, 'model'); const say = `world.models[${i}]`, at = Array.isArray(m?.at) && m.at.length === 2 ? m.at.map(Number) : [];
    if (!/^[\w-]+$/.test(m?.file || '') || !at.every(Number.isFinite) || !at.length) {
      note(`${say} needs "file" (a name in public/models, without .glb) and "at": [x, z]`); return [];
    }
    const size = num(m.size, 1, 0.05, 50, `${say}.size`), box = Array.isArray(m.solid);
    return [{
      file: m.file, at: at.map((v) => Math.min(150, Math.max(-150, v))), turn: num(m.turn, 0, -360, 360, `${say}.turn`) * Math.PI / 180, size,
      solid: box ? [0, 1].map((k) => num(m.solid[k], 2, 0.2, 60, `${say}.solid`) * size) : num(m.solid, 0, 0, 40, `${say}.solid`) * size
    }];
  });
  S.world.models = W.models;
  const L = j.look || {};
  for (const [k, to] of [['light', 'sun'], ['sky', 'skyTop'], ['mist', 'mistColour'], ['ground', 'ground'], ['leaf', 'leaf']]) {
    const c = colour(L[k], `look.${k}`); if (c) { W[to] = c; if (k === 'mist') W.skyLow = c; }
  }
  W.look = Object.keys(L).filter((k) => L[k]);

  const h = j.hero || {}, weapon = row(h.weapon, WEAPONS, SAME, 'sword', 'hero.weapon');
  let wear = text(h.wear, 'leather'); if (!WEAR.includes(wear)) { note(`hero.wear "${wear}" is not here (${WEAR.join(', ')})`); wear = 'leather'; }
  const shield = h.shield === undefined ? !WEAPONS[weapon].two && weapon === 'sword' : !!h.shield && !WEAPONS[weapon].two;
  if (h.shield && WEAPONS[weapon].two) note(`a ${weapon} takes both hands: no shield beside it`);
  S.hero = {
    name: text(h.name, ''), weapon, shield, wear, hp: num(h.hp, HERO.hp, 1, 100000, 'hero.hp'), run: num(h.run, HERO.run, 1, 14, 'hero.run'),
    tint: colour(h.tint, 'hero.tint')
  };

  const can = Array.isArray(j.can) ? j.can.map(String) : CAN;
  for (const c of can) if (!CAN.includes(c)) note(`can "${c}" is not built in this starter (there are ${CAN.join(', ')})`);
  S.can = Object.fromEntries(CAN.map((c) => [c, can.includes(c) || (!Array.isArray(j.can)) || c === 'sprint']));
  if (S.can.shoot) S.can.strike = true;

  const goal = j.goal || {}, kinds = ['fell', 'gather', 'reach', 'last', 'guard'], MOODS = ['hunts', 'guards', 'flees', ...(goal.kind === 'guard' ? ['raids'] : [])];
  let g = text(goal.kind, 'fell'); if (!kinds.includes(g)) { note(`goal.kind "${g}" is not here: fell stands in (${kinds.join(', ')})`); g = 'fell'; }

  const list = Array.isArray(j.foes) ? j.foes : j.foes === undefined ? [{ name: 'Wolf', body: 'wolf', count: 3, again: 20, at: 'round' }] : (note('foes should be a list'), []);
  S.foes = list.map((f, i) => {
    strange(f, 'foe');
    const body = row(f.body ?? f.name, FOES, LIKE, 'man', `foes[${i}].body`), B = FOES[body];
    let at = f.at ?? 'round';
    if (Array.isArray(at) ? at.length !== 2 || at.some((v) => !Number.isFinite(Number(v))) : typeof at !== 'string') {
      note(`foes[${i}].at should be "round", "far", a place's name or [x, z]`); at = 'round';
    }
    let mood = f.mood ?? (g === 'guard' ? 'raids' : g === 'last' ? 'hunts' : 'guards');
    if (!MOODS.includes(mood)) { note(`foes[${i}].mood "${mood}" is not here (${MOODS.join(', ')}; raids: with the goal guard)`); mood = 'guards'; }
    return { name: text(f.name, body[0].toUpperCase() + body.slice(1)), body, hp: num(f.hp, B.hp, 1, 1e6, `foes[${i}].hp`),
      blow: num(f.blow, B.blow, 0, 1e5, `foes[${i}].blow`), run: num(f.run, B.run, 0.2, 14, `foes[${i}].run`), size: num(f.size, 1, 0.3, 5, `foes[${i}].size`),
      tint: colour(f.tint, `foes[${i}].tint`), count: Math.round(num(f.count, 1, 0, 40, `foes[${i}].count`)),
        again: num(f.again, 0, 0, 1e5, `foes[${i}].again`), after: num(f.after, 0, 0, 1e5, `foes[${i}].after`),
        see: num(f.see, B.see, 1, 200, `foes[${i}].see`), at, mood };
  });

  const G = {
    kind: g, count: g === 'guard' && goal.count === undefined ? 0 : Math.round(num(goal.count, g === 'fell' ? 5 : g === 'gather' ? 6 : 1, 1, 999, 'goal.count')),
    seconds: num(goal.seconds, g === 'last' || (g === 'guard' && goal.count === undefined) ? 120 : 0, 0, 36000, 'goal.seconds'),
    at: goal.at ?? (g === 'guard' ? 'start' : 'far'), what: text(goal.what, ''), hp: num(goal.hp, 200, 1, 1e6, 'goal.hp'),
    tint: colour(goal.tint, 'goal.tint'), won: text(goal.won, 'Well done.'), lost: text(goal.lost, 'Not this time.')
  };
  if (g === 'fell' && G.what && !S.foes.some((f) => f.name === G.what)) {
    note(`goal.what "${G.what}" is none of the foes (${S.foes.map((f) => f.name).join(', ') || 'none'}): any foe counts`); G.what = '';
  }
  if (g === 'fell' && !S.foes.some((f) => f.count && (!G.what || f.name === G.what))) {
    note('the goal is to fell foes and there are none: reach the far place instead'); G.kind = 'reach';
  }
  if (g === 'guard') {
    if (!G.what) G.what = 'the banner';
    if (!G.count && !G.seconds) { note('to guard needs "seconds" to hold out or a "count" to fell: 120 seconds stand in'); G.seconds = 120; }
    if (!S.foes.some((f) => f.count && f.mood === 'raids')) { note('the goal is to guard, and no foe raids: all of them do now'); for (const f of S.foes) f.mood = 'raids'; }
  }
  if (g === 'fell' || (g === 'guard' && G.count)) {
    const f = S.foes.filter((q) => g === 'guard' || !G.what || q.name === G.what), n = f.reduce((s, q) => s + (q.again ? 1e9 : q.count), 0);
    if (n < G.count) { note(`the goal asks for ${G.count} and only ${n} ever come (give a foe "again"): ${n} are asked for`); G.count = n; }
  }
  if (g === 'gather' && !G.what) G.what = 'sheaf';
  G.say = text(goal.say, {
    fell: `Fell ${G.count}${G.what ? ` (${G.what})` : ''}.`, gather: `Gather ${G.count}.`, reach: 'Reach the fire at the far place.',
    last: `Hold out for ${Math.round(G.seconds)} seconds.`, guard: `Guard ${G.what}${G.count ? `: ${G.count} are coming` : ''}.`
  }[G.kind]);
  S.goal = G;
  S.sound = { music: text(j.sound?.music, 'calm'), place: text(j.sound?.place, W.hum) };
  return { spec: S, notes };
}
