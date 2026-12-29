// A level looked at as text, and what is wrong with it in words.
//   node tools/level.mjs                      the levels of data/game.json
//   node tools/level.mjs other/idea.json      of another idea
//   node tools/level.mjs --seed 7 --length 150    draws one from a seed: copy it into "level": { "map": [ ... ] } and change it by hand
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const need = createRequire(import.meta.url), RULES = need('../src/rules.js'), Level = need('../src/level.js'), Reach = need('../src/reach.js'), Idea = need('../src/idea.js');
const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const file = args[0] && !args[0].startsWith('--') ? args[0] : new URL('../data/game.json', import.meta.url);
let maps, kinds = 3;
if (opt('seed')) maps = [{ map: Level.fromSeed(Number(opt('seed')), Number(opt('length', 150)), 3, 8) }];
else { const idea = Idea.read(JSON.parse(readFileSync(file, 'utf8')), RULES); idea.notes.forEach((n) => console.log('note: ' + n)); maps = idea.levels; kinds = idea.foes.length; }
let bad = 0;
maps.forEach((l, i) => {
  const { stage, faults } = Level.read(l.map, kinds), ways = stage ? Reach.says(stage, RULES) : { faults: [] };
  console.log('\nlevel ' + (i + 1) + (l.name ? ' "' + l.name + '"' : '') + ': ' + stage.cols + ' squares long, ' + stage.things.filter((t) => t.kind === 'thing').length + ' things to take, ' + stage.marks.length + ' foes marked' + (ways.way ? ', ' + ways.way.length + ' steps from the start to the way out' : ''));
  console.log(opt('seed') ? l.map.map((r) => '      ' + JSON.stringify(r)).join(',\n') : l.map.map((r) => r).join('\n'));
  for (const f of faults.concat(ways.faults)) { bad++; console.log('!! ' + f); }
});
console.log(bad ? '\n' + bad + ' fault(s)' : '\nnothing wrong with it');
process.exit(bad ? 1 : 0);
