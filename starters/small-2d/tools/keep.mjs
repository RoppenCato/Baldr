// The concept is liked and grows: node tools/keep.mjs top      takes the other ways to play away, for good (keep a copy first if in doubt).
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(fileURLToPath(import.meta.url), '..', '..'), ways = join(root, 'src', 'ways'), all = readdirSync(ways).filter((d) => existsSync(join(ways, d, 'way.js'))), keep = process.argv[2];
if (!all.includes(keep)) { console.error(`which one to keep: ${all.join(', ')}`); process.exit(1); }
if (existsSync(join(root, '..', '..', 'principles.md'))) { console.error('this is the starter inside Baldr: copy it first (tools/concept.mjs)'); process.exit(1); }
for (const d of all) if (d !== keep) rmSync(join(ways, d), { recursive: true });
writeFileSync(join(ways, 'index.js'), `import * as ${keep} from './${keep}/way.js';\nexport const WAYS = { ${keep} };\n`);
if (keep !== 'car') rmSync(join(root, 'src', 'look', 'car.js'), { force: true }); // the gallery does without it
const ig = join(root, '.gitignore'); if (existsSync(ig)) writeFileSync(ig, readFileSync(ig, 'utf8').split('\n').filter((l) => !l.startsWith('sounds/')).join('\n')); // from now on the recordings belong to the game
console.log(`kept "${keep}"; taken away: ${all.filter((d) => d !== keep).join(', ')}. npm test says whether all still holds.`);
