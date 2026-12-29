import { N } from './numbers.js';
export { KNOWN, OWN } from './numbers.js';
export { make, step } from './rules.js';
export { bot } from './bot.js';
export { hud, scene } from './view.js';
export const LEVEL = 'Part';
const armed = (i) => i.hero.weapon && i.hero.weapon !== 'none';
export const hands = (i) => ({ stick: 'free', buttons: [...(armed(i) ? [{ id: 'a', label: ['staff', 'wand'].includes(i.hero.weapon) ? 'fire' : 'strike' }] : []), ...(i.foes.length ? [{ id: 'b', label: 'dash' }] : [])] });
export const how = (i) => ({ touch: `Tap to walk there, or drag to steer.${armed(i) ? ' Tap a foe and he strikes.' : ''}${i.foes.length ? ' The arrows dash.' : ''}`, keys: `Arrows or W A S D, or click where to go.${armed(i) ? ' Space strikes,' : ''}${i.foes.length ? ' Shift dashes.' : ''}` });
export const whole = (i) => { i.foes = i.foes ?? []; return i; };
export const keep = (s) => ({ hearts: s.hearts, score: s.score });
export const best = (s) => ({ id: 'score', is: s.score });
export const bestLine = (b) => (b.score ? `Best: ${b.score}` : '');
export const rows = (s, sum) => [['star', `${s.score} points`], ['moon', `${Math.floor(sum.time / 60)}:${String(Math.floor(sum.time % 60)).padStart(2, '0')}`]];
export const arms = (raw) => ((raw.foes ?? [1]).some((f) => f.mood !== 'flee') ? { weapon: 'sword' } : {}); // a hero with foes and no word of a weapon has a sword
const some = (n) => (n.endsWith('s') ? n : n === 'berry' ? 'berries' : n + 's');
export const words = (i) => { const k = i.goal.kind ?? 'gather', catching = i.foes.some((f) => f.mood === 'flee'); return { kind: k, say: k === 'gather' ? (catching ? `Catch every ${i.foes.find((f) => f.mood === 'flee').name ?? 'one'}!` : `Find the ${some(i.thing ?? 'star')}, then the door.`) : k === 'fell' ? `Fell ${i.goal.count ?? 5} of them!` : k === 'last' ? `Last ${i.goal.seconds} seconds!` : 'Find the door!', won: 'Well done.', lost: 'Once more?' }; };
export const BASE = { run: N.walk, foe: N.foe.run, flee: N.flee.run, size: N.foe.size };
