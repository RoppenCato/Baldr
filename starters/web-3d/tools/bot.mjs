// The game played through by rules, many times, with numbers: the first look at whether an idea is fair. No picture, a second or two for all of it.
//
//   npm run bot                              data/game.json, 16 games at each of four skills, and by two who play only half of it
//   npm run bot -- path/to/idea.json         another idea
//   npm run bot -- --seeds 40 --skill 0.5    more games, one skill
//   npm run bot -- --weapons                 every weapon against every foe, one against one: seconds and what it cost him
//   npm run bot -- --all                     every idea in Baldr's concepts/examples that begins from this starter
//
// The aim (mine): a careless hand (0) wins about half, a good one (0.9) nearly always, and the two who play half the game lose: one only strikes, one never does. Where
// one of them wins there is no choice in it. The bot knows only what a player can see or hear (src/rules/bot.js). It never explores: a person is slower.
import { readFileSync, readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { WEAPONS } from '../src/data/weapons.js';
import { FOES } from '../src/data/foes.js';
import { readSpec } from '../src/rules/spec.js';
import { makeLand } from '../src/rules/land.js';
import { STEP, makeGame, step } from '../src/rules/game.js';
import { makeBot } from '../src/rules/bot.js';

/** One whole game. Gives how it ended, how long it took, and what it cost him. half: 'strikes' or 'never' (src/rules/bot.js). */
export function play(spec, land, seed, skill, most = 900, half = null) {
  const G = makeGame(spec, { land, seed: spec.world.seed * 1000 + seed }), bot = makeBot({ seed, skill, half }); let harm = 0, least = 1;
  while (G.goal.state === 'on' && G.t < most) {
    step(G, bot(G), STEP); for (const e of G.events) if (e.k === 'ouch') harm += e.d; G.events.length = 0; least = Math.min(least, G.hero.hp / G.hero.max);
  }
  return { state: G.goal.state, t: G.t, harm, least, felled: G.felled, thing: G.thing ? G.thing.hp / G.thing.max : null };
}

const args = process.argv.slice(2), opt = (n, or) => (args.includes(`--${n}`) ? Number(args[args.indexOf(`--${n}`) + 1]) : or), root = new URL('..', import.meta.url);
const seeds = opt('seeds', 16), skills = args.includes('--skill') ? [opt('skill', 0.6)] : [0, 0.3, 0.6, 0.9];
const mean = (l) => l.reduce((s, v) => s + v, 0) / Math.max(1, l.length), pad = (v, n) => String(v).padStart(n), won = (g) => g.filter((r) => r.state === 'won').length;

function table(file) {
  const { spec, notes } = readSpec(JSON.parse(readFileSync(file, 'utf8'))), land = makeLand(spec.world.W, spec.world.seed),
    many = spec.foes.map((f) => `${f.count} ${f.name}`).join(', ');
  console.log(`\n${spec.name}: ${spec.goal.say}  (${spec.hero.weapon}${spec.hero.shield ? ' and shield' : ''}, ${many})`);
  for (const n of notes) console.log(`  note: ${n}`);
  console.log(`  skill            won  seconds   harm  least health  felled${spec.goal.kind === 'guard' ? '  left of it' : ''}`);
  const rows = [...skills.map((s) => [s, s, null]), ['only strikes', 0.9, 'strikes'], ['never strikes', 0.9, 'never']];
  for (const [name, skill, half] of rows) {
    const g = Array.from({ length: seeds }, (_, i) => play(spec, land, i + 1, skill, half ? 400 : 900, half)), per = (k) => `${(mean(g.map((r) => r[k])) * 100).toFixed(0)} %`;
    console.log(`  ${String(name).padEnd(13)}  ${pad(`${won(g)}/${seeds}`, 5)}  ${pad(mean(g.map((r) => r.t)).toFixed(0), 7)}  ${pad(mean(g.map((r) => r.harm)).toFixed(0), 5)}  ${pad(per('least'), 12)}  `
      + `${pad(mean(g.map((r) => r.felled)).toFixed(1), 6)}${g[0].thing === null ? '' : `  ${pad(per('thing'), 10)}`}${half && won(g) > seeds / 4 ? '   <- half the game is enough' : ''}`);
  }
}

function weapons() {
  const skill = opt('skill', 0.6), bodies = Object.keys(FOES); let land = null;
  console.log(`One against one on flat ground, skill ${skill}, ${seeds} fights each: seconds / harm to him / won\n${' '.repeat(10)}${bodies.map((f) => f.padStart(15)).join('')}`);
  for (const weapon of Object.keys(WEAPONS)) console.log(weapon.padEnd(10) + bodies.map((body) => {
    const foes = [{ body, count: 1, at: [0, 100], mood: 'hunts' }],
      { spec } = readSpec({ name: 'x', world: { kind: 'flat', seed: 3 }, hero: { weapon }, foes, goal: { kind: 'fell', count: 1 } });
    land ||= makeLand(spec.world.W, 3); const g = Array.from({ length: seeds }, (_, i) => play(spec, land, i + 1, skill, 120));
    return `${mean(g.map((r) => r.t)).toFixed(0)}/${mean(g.map((r) => r.harm)).toFixed(0)}/${won(g)}`.padStart(15);
  }).join(''));
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  if (args.includes('--weapons')) weapons();
  else if (args.includes('--all')) {
    const dir = new URL('../../concepts/examples/', root);
    for (const f of readdirSync(dir)) if (f.endsWith('.json') && (JSON.parse(readFileSync(new URL(f, dir), 'utf8')).starter || 'web-3d') === 'web-3d') table(new URL(f, dir));
  } else table(args.find((a, i) => a.endsWith('.json') && !args[i - 1]?.startsWith('--')) || new URL('data/game.json', root));
}
