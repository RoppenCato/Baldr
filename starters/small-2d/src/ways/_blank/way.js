// What src/main.js asks of a way. The first nine it needs; the rest may be left out.
export { KNOWN, OWN } from './numbers.js';
export { make, step } from './rules.js';
export { bot } from './bot.js';
export { hud, scene } from './view.js';
export const hands = () => ({ stick: 'none', buttons: [] });
export const how = () => ({ touch: 'Tap when it is in the ring.', keys: 'Space or a click when it is in the ring.' });
export const LEVEL = 'Round';
export const keep = (s) => ({ hearts: s.hearts, score: s.score });
export const best = (s) => ({ id: 'score', is: s.score });
export const bestLine = (b) => (b.score ? `Best: ${b.score}` : '');
export const rows = (s) => [['star', `${s.score} points`]];
export const words = (i) => ({ kind: 'gather', say: `Stop the ${i.thing ?? 'star'} in the ring!`, won: 'Well done.', lost: 'Once more?' });
