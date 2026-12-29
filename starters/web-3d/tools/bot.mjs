// The game played through by rules, many times, with numbers: the first look at whether an idea is fair. No picture, a second or two for all of it.
//
//   npm run bot                              data/game.json, 16 games at each of four skills
//   npm run bot -- path/to/idea.json         another idea
//   npm run bot -- --seeds 40 --skill 0.5    more games, one skill
//   npm run bot -- --weapons                 every weapon against every foe, one against one: seconds and what it cost him
//   npm run bot -- --all                     every idea in Baldr's concepts/examples that begins from this starter
//
// The aim (mine): a careless hand (0) wins about half, a good one (0.9) nearly always. The bot goes for the goal and never explores: a person is slower.
import { readFileSync, readdirSync } from 'node:fs';
import { WEAPONS } from '../src/data/weapons.js';
import { FOES } from '../src/data/foes.js';
import { readSpec } from '../src/rules/spec.js';
import { makeLand } from '../src/rules/land.js';
import { STEP, makeGame, step } from '../src/rules/game.js';
import { makeBot } from '../src/rules/bot.js';

const args = process.argv.slice(2), opt = (n, or) => (args.includes(`--${n}`) ? Number(args[args.indexOf(`--${n}`) + 1]) : or), root = new URL('..', import.meta.url);
const seeds = opt('seeds', 16), skills = args.includes('--skill') ? [opt('skill', 0.6)] : [0, 0.3, 0.6, 0.9];

/** One whole game. Gives how it ended, how long it took, and what it cost him. */
export function play(spec, land, seed, skill, most = 900) {
  const G = makeGame(spec, { land, seed: spec.world.seed * 1000 + seed }), bot = makeBot({ seed, skill }); let harm = 0, least = 1;
  while (G.goal.state === 'on' && G.t < most) { step(G, bot(G), STEP); for (const e of G.events) if (e.k === 'ouch') harm += e.d; G.events.length = 0; least = Math.min(least, G.hero.hp / G.hero.max); }
  return { state: G.goal.state, t: G.t, harm, least, felled: G.felled };
}
const mean = (l) => l.reduce((s, v) => s + v, 0) / Math.max(1, l.length), pad = (v, n) => String(v).padStart(n);
function table(file) {
  const { spec, notes } = readSpec(JSON.parse(readFileSync(file, 'utf8'))), land = makeLand(spec.world.W, spec.world.seed);
  console.log(`\n${spec.name}: ${spec.goal.say}  (${spec.hero.weapon}${spec.hero.shield ? ' and shield' : ''}, ${spec.foes.map((f) => `${f.count} ${f.name}`).join(', ')})`); for (const n of notes) console.log(`  note: ${n}`);
  console.log('  skill    won  seconds   harm  least health  felled');
  for (const skill of skills) { const g = Array.from({ length: seeds }, (_, i) => play(spec, land, i + 1, skill)); console.log(`  ${pad(skill, 5)}  ${pad(`${g.filter((r) => r.state === 'won').length}/${seeds}`, 5)}  ${pad(mean(g.map((r) => r.t)).toFixed(0), 7)}  ${pad(mean(g.map((r) => r.harm)).toFixed(0), 5)}  ${pad((mean(g.map((r) => r.least)) * 100).toFixed(0) + ' %', 12)}  ${pad(mean(g.map((r) => r.felled)).toFixed(1), 6)}`); }
}
if (args.includes('--weapons')) {
  console.log(`One against one on flat ground, skill ${opt('skill', 0.6)}, ${seeds} fights each: seconds / harm to him / won\n${' '.repeat(10)}${Object.keys(FOES).map((f) => f.padStart(15)).join('')}`);
  for (const weapon of Object.keys(WEAPONS)) {
    console.log(weapon.padEnd(10) + Object.keys(FOES).map((body) => {
      const { spec } = readSpec({ name: 'x', world: { kind: 'flat', seed: 3 }, hero: { weapon }, foes: [{ body, count: 1, at: [0, 100], mood: 'hunts' }], goal: { kind: 'fell', count: 1 } }), land = (table.flat ||= makeLand(spec.world.W, 3));
      const g = Array.from({ length: seeds }, (_, i) => play(spec, land, i + 1, opt('skill', 0.6), 120)); return `${mean(g.map((r) => r.t)).toFixed(0)}/${mean(g.map((r) => r.harm)).toFixed(0)}/${g.filter((r) => r.state === 'won').length}`.padStart(15);
    }).join(''));
  }
} else if (args.includes('--all')) {
  const dir = new URL('../../concepts/examples/', root); for (const f of readdirSync(dir)) if (f.endsWith('.json')) { const file = new URL(f, dir); if ((JSON.parse(readFileSync(file, 'utf8')).starter || 'web-3d') === 'web-3d') table(file); }
} else { const file = args.find((a, i) => a.endsWith('.json') && !args[i - 1]?.startsWith('--')); table(file || new URL('data/game.json', root)); }
