// Begins this copy from an idea: npm run concept -- path/to/idea.json
//
//   checks the file and says in plain words what this starter does not know or had to change,
//   lays it in as data/game.json (the one before is kept as data/game.before.json), draws the icon in its colours, and plays it eight times by rules to see that it can be won.
//   --check    only reads it and plays it; nothing is written
// The form of the file: README.md, "The idea". Baldr's own tools/concept.mjs copies this whole starter first and lays the file in; run this one in the copy when the idea changes.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readSpec } from '../src/rules/spec.js';

const root = fileURLToPath(new URL('..', import.meta.url)), args = process.argv.slice(2), file = args.find((a) => !a.startsWith('--')), only = args.includes('--check');
if (!file) { console.error('Which idea? npm run concept -- path/to/idea.json   (Baldr has some in concepts/examples/)'); process.exit(1); }
let json; try { json = JSON.parse(readFileSync(resolve(file), 'utf8')); } catch (e) { console.error(`cannot read ${file}: ${e.message}`); process.exit(1); }
const { spec, notes } = readSpec(json);
console.log(`${spec.name}: ${spec.line || '(no line: one sentence of who does what, where, and why it is fun)'}`);
console.log(`  ${spec.world.kind}, ${spec.world.weather}, ${spec.world.hour} o'clock; seen from ${{ behind: 'behind him', eyes: 'his own eyes', above: 'above' }[spec.view]}; ${spec.hero.weapon}${spec.hero.shield ? ' and shield' : ''}`);
console.log(`  against ${spec.foes.map((f) => `${f.count} ${f.name}`).join(', ') || 'nobody'}; ${spec.goal.say}`);
for (const n of notes) console.log(`  note: ${n}`); if (!notes.length) console.log('  everything in it is known here');
if (!only) {
  const to = resolve(root, 'data/game.json'); if (existsSync(to) && resolve(file) !== to) copyFileSync(to, resolve(root, 'data/game.before.json'));
  writeFileSync(to, JSON.stringify(json, null, 2) + '\n'); console.log('  laid in data/game.json');
  spawnSync(process.execPath, [resolve(root, 'tools/make-icons.mjs')], { stdio: 'inherit' });
}
spawnSync(process.execPath, [resolve(root, 'tools/bot.mjs'), resolve(file), '--seeds', '8'], { stdio: 'inherit' });
if (!only) console.log('\nNow: npm run dev, and open the address it prints with ?mute=1');
