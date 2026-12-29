// The idea, data/game.json, made whole: what it leaves out takes the way's own value, what nobody here knows is said once and passed over.
import { WAYS } from './ways/index.js';
const COMMON = ['name', 'line', 'how', 'starter', 'view', 'play', 'world', 'look', 'hero', 'can', 'foes', 'things', 'goal', 'sound', 'levels', 'hearts', 'rounds'];
const PARTS = { world: ['kind', 'seed', 'hour', 'weather', 'day_minutes', 'props'], look: ['light', 'shadow', 'ink', 'mist', 'sky', 'ground', 'earth', 'leaf', 'air', 'accent', 'trunk', 'stone', 'dark', 'font', 'panel'], hero: ['name', 'body', 'weapon', 'shield', 'hp', 'run', 'size', 'jump', 'tint', 'wear', 'hat', 'hatTint', 'hair', 'skin', 'cape', 'beard', 'scarf', 'pack', 'long', 'legs', 'boots', 'force'], goal: ['kind', 'what', 'count', 'seconds', 'say', 'won', 'lost', 'at'], sound: ['music', 'place', 'step'] };
export const said = [];
export const say = (text) => { if (!said.includes(text)) { said.push(text); console.info('game.json: ' + text); } };
const over = (a, b) => { if (b === undefined || b === null) return a; if (Array.isArray(b) || typeof b !== 'object' || Array.isArray(a) || typeof a !== 'object' || a === null) return b; const r = { ...a }; for (const k in b) r[k] = over(a[k], b[k]); return r; };

// Ideas written for the 3D starters give metres a second and a hundred of health; both are taken: under 3 is "so many times the usual", under 15
// metres a second (4.4 is the usual run), more is units; health over 12 is counted twenty to a heart.
function measure(idea, B) {
  const run = (v, usual) => (v === undefined ? v : v < 3 ? v * usual : v < 15 ? (v / 4.4) * B.run : v), hp = (v) => (v > 12 ? Math.max(1, Math.round(v / 20)) : v), h = idea.hero;
  if (h.hp !== undefined) h.hp = Math.min(10, hp(h.hp)); if (!B) return;
  if (h.run !== undefined) h.run = run(h.run, B.run); if (h.jump !== undefined && h.jump < 6) h.jump *= B.jump ?? 1;
  idea.foes = (idea.foes ?? []).map((f) => ({ ...f, ...(f.run !== undefined && { run: run(f.run, f.mood === 'flee' ? B.flee ?? B.foe : B.foe) }), ...(f.size !== undefined && f.size < 6 && { size: f.size * B.size }), ...(f.hp !== undefined && { hp: hp(f.hp) }) }));
}
export function fill(raw = {}, want) {
  const names = Object.keys(WAYS);
  let play = want && WAYS[want] ? want : raw.play;
  if (!WAYS[play]) { if (raw.play) say(`no way to play called "${raw.play}"; there are: ${names.join(', ')}`); play = names.includes('side') ? 'side' : names[0]; }
  const way = WAYS[play], mine = raw.play === play || !raw.play, own = structuredClone(way.OWN), told = mine && (raw.goal || raw.thing || raw.things || raw.foes || raw.hero);
  if (told) { own.goal = { kind: own.goal.kind, count: own.goal.count, seconds: own.goal.seconds }; if (raw.goal?.kind && raw.goal.kind !== own.goal.kind) own.goal = {}; } // an idea of its own never speaks this one's words
  if (mine && raw.hero) own.hero = { body: 'man', ...(way.arms?.(raw) ?? {}) }; // nor wears its clothes
  if (mine && raw.world?.kind && raw.world.kind !== own.world?.kind) { own.look = {}; own.world = {}; }
  const idea = over(over({ play, world: { seed: 7 }, look: {}, hero: {}, goal: {}, sound: {} }, own), mine ? raw : {}); // ?play=top on another idea shows that way's own example
  if (told) idea.goal = { ...way.words?.(idea), ...idea.goal };
  if (mine) for (const k in raw) if (!COMMON.includes(k) && !way.KNOWN.includes(k)) say(`"${k}" is not known to the way "${play}"`);
  for (const p in PARTS) for (const k in raw[p] ?? {}) if (!PARTS[p].includes(k)) say(`"${p}.${k}" is not known`);
  if (idea.rounds !== undefined && idea.rounds !== 'one' && idea.rounds !== 'on') { say('"rounds" is "one" (a board after each, then the next) or "on" (they run on)'); idea.rounds = 'on'; }
  idea.play = play; measure(idea, way.BASE);
  return way.whole ? way.whole(idea) : idea;
}
