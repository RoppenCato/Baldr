// node -r ./tools/seedrand.js tests/play.js     Math.random from a seed (RSEED=5), so that a rare thing in a test can be played again. The starter's own world and
// foes do not need it (World.rng); it is for what you add with Math.random.
let a = (+process.env.RSEED || 1) >>> 0;
Math.random = function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
