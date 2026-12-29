// Lays data/game.json into data/game.js, for a page opened off the disk (a browser does not let such a page read a file beside it, but it
// runs a script). Play.bat, npm start and npm test do this first.   node tools/lay.mjs [--check]  (--check: says whether they agree)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), from = join(root, 'data', 'game.json'), to = join(root, 'data', 'game.js');
let idea; try { idea = JSON.parse(readFileSync(from, 'utf8')); } catch (e) { console.error('data/game.json cannot be read: ' + e.message); process.exit(1); }
// the name is written in two pieces while it is still the starter's own, so that a copy whose idea was changed is known by the page
const name = JSON.stringify(idea.name || '').replace('{{', '{" + "{'), text = '/* Made from data/game.json by tools/lay.mjs: change that one, never this. */\nwindow.__IDEA_OF = ' + name + ';\nwindow.__IDEA = ' + JSON.stringify(idea) + ';\n';
const same = existsSync(to) && readFileSync(to, 'utf8') === text;
if (process.argv.includes('--check')) { console.log(same ? 'data/game.js is the idea as it stands' : 'data/game.js is older than data/game.json: node tools/lay.mjs'); process.exit(same ? 0 : 1); }
if (!same) writeFileSync(to, text); console.log((same ? 'the idea lies ready: ' : 'laid the idea anew: ') + (idea.name || 'no name'));
