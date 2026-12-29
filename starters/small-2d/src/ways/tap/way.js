export { KNOWN, OWN } from './numbers.js';
export { make, step } from './rules.js';
export { bot } from './bot.js';
export { hud, scene } from './view.js';
export const LEVEL = 'Round';
export const anyEnd = true; // also a lost game can be the best yet
export const hands = () => ({ stick: 'none', buttons: [] });
export const how = (i) => (i.take === 'tap' ? { touch: 'Tap the right ones, leave the ringed ones.', keys: 'Click the right ones; or arrows to choose and Space to take.' } : { touch: 'Slide a finger and he runs under it.', keys: 'Arrows or A D to run, or hold the mouse.' });
export const whole = (i) => { if (i.thing && !i.things?.some((q) => q.thing === i.thing)) i.things = [{ thing: i.thing }, ...(i.things ?? [])]; return i; };
export const keep = (s) => ({ hearts: s.hearts, score: s.score });
export const best = (s) => ({ id: 'score', is: s.score });
export const bestLine = (b) => (b.score ? `Best: ${b.score}` : '');
export const rows = (s) => [['star', `${s.score} points`], ['crown', `${s.best} in a row`]];
export const words = (i) => { const good = (i.things ?? []).find((q) => !q.bad)?.thing ?? 'star', k = i.goal.kind ?? 'gather'; return { kind: k, say: k === 'gather' ? `Take ${i.goal.count ?? 15}, the ${good} above all!` : k === 'last' ? `Hold out for ${i.goal.seconds} seconds!` : 'As many as you can!', won: 'Well done.', lost: 'Once more?' }; };
