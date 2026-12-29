#!/usr/bin/env node
// Throws up a playable concept from an idea written as a file (concepts/README.md, concepts/examples/README.md):
//
//   node "C:\dev\Baldr\tools\concept.mjs" --spec idea.json --folder "C:\dev\concepts\the-idea" [--starter web-3d] [--port 5190] [--force]
//
// It copies the starter, lays the idea in as the starter's data/game.json (the two 3D starters begin from it), keeps it as concept.json, gives the
// folder a short CLAUDE.md, and says how to run it. The other starters are copied and the idea is there to be built from. No studios, no plan, no git.
// Several at once: one folder and one port each.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, statSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const BALDR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = {};
for (let i = 2; i < process.argv.length; i++) {
  const a = process.argv[i], next = process.argv[i + 1];
  if (!a.startsWith('--')) fail(`unexpected: ${a}`);
  if (next === undefined || next.startsWith('--')) args[a.slice(2)] = true;
  else { args[a.slice(2)] = next; i++; }
}
if (!args.spec || !args.folder) fail('--spec <idea.json> and --folder <where> are needed; examples in concepts/examples/');

let idea;
try { idea = JSON.parse(readFileSync(resolve(args.spec), 'utf8')); } catch (e) { fail(`cannot read ${args.spec}: ${e.message}`); }
if (!idea.name || !idea.line) fail('the idea needs at least "name" and "line" (one sentence: who does what, where, and why it is fun)');
const starter = args.starter ?? idea.starter ?? 'web-3d';
const from = join(BALDR, 'starters', starter);
if (!existsSync(join(from, 'README.md'))) fail(`no starter "${starter}"; there are: ${readdirSync(join(BALDR, 'starters')).filter((d) => existsSync(join(BALDR, 'starters', d, 'README.md'))).join(', ')}`);
idea.starter = starter;

const folder = resolve(args.folder);
if (inside(folder, BALDR)) fail('not inside Baldr itself: give a folder of its own, say C:\\dev\\concepts\\the-idea');
// Notes and the idea's own file may lie there already; what the starter would overwrite may not.
const inTheWay = existsSync(folder) ? readdirSync(folder).filter((n) => existsSync(join(from, n)) || n === 'concept.json' || n === 'CLAUDE.md') : [];
if (inTheWay.length && !args.force) fail(`${folder} holds ${inTheWay.slice(0, 5).join(', ')} already; another folder, or --force to lay the starter over it`);
const port = args.port === undefined ? null : Number(args.port); // looked at before anything is copied
if (port !== null && !(Number.isInteger(port) && port >= 2024 && port <= 65535)) fail('--port must be a whole number from 2024 to 65535');
if (port !== null && !['vite.config.js', 'vite.config.ts', 'tools/serve.mjs'].some((f) => existsSync(join(from, f)))) fail(`--port is for the starters that run in a browser with a server of their own, not for ${starter}`);
if (port !== null && await taken(port)) fail(`something answers on port ${port} already (another concept, another game): take another`);
mkdirSync(folder, { recursive: true });
let n = 0;
copy(from, folder);

// The idea into the starter's data.
const text = JSON.stringify(idea, null, 2) + '\n';
writeFileSync(join(folder, 'concept.json'), text);
const game = find(folder, 'game.json');
if (game) writeFileSync(game, text);
// A page opened off the disk cannot read json: some starters keep a copy as a script, laid by a tool of their own.
const lay = ['lay.mjs', 'idea.js'].map((f) => join(folder, 'tools', f)).find(existsSync);

// Its own port and name.
const serve = existsSync(join(folder, 'tools', 'serve.mjs')) ? `node tools/serve.mjs --port ${port ?? 5211}` : '';
const web = ['vite.config.js', 'vite.config.ts'].map((f) => join(folder, f)).find(existsSync);
if (port !== null) {
  let k = 0;
  if (web)   writeFileSync(web, readFileSync(web, 'utf8').replace(/\bport:\s*\d+/g, () => `port: ${k++ === 0 ? port : port - 1000}`));
  const lc = join(folder, '.claude', 'launch.json');
  if (existsSync(lc)) writeFileSync(lc, readFileSync(lc, 'utf8').replace(/"port":\s*\d+/, `"port": ${port}`).replace(/("--port",\s*")\d+/, `$1${port}`));
}
const pkg = join(folder, 'package.json');
if (existsSync(pkg)) {
  const p = JSON.parse(readFileSync(pkg, 'utf8'));
  p.name = idea.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'concept';
  writeFileSync(pkg, JSON.stringify(p, null, 2) + '\n');
}
// Godot keeps a game's saves in a folder of the project's name: two games of one name would share them.
const godot = join(folder, 'game', 'project.godot');
if (existsSync(godot)) writeFileSync(godot, readFileSync(godot, 'utf8').replace(/^config\/name=.*$/m, () => `config/name=${JSON.stringify(idea.name)}`));
for (const f of walk(folder)) if (/\.(md|json|js|mjs|ts|html|gd|godot|cmd|bat|sh|webmanifest)$/.test(f)) {
  const s = readFileSync(f, 'utf8');
  if (s.includes('{{GAME}}')) writeFileSync(f, s.split('{{GAME}}').join(idea.name));
}

if (lay) { const r = spawnSync(process.execPath, [lay], { cwd: folder, encoding: 'utf8' }); if (r.status) console.error(`${lay} failed:\n${r.stderr || r.stdout}`); }

writeFileSync(join(folder, 'CLAUDE.md'), `# ${idea.name}: a quick concept

${idea.line}

Made with Baldr (\`C:\\dev\\Baldr\`) from the starter \`${starter}\`; the idea stands in \`concept.json\`${game ? `, and the game begins from the same words in \`${game.slice(folder.length + 1).replace(/\\/g, '/')}\`` : ', to be built from'}.
\`README.md\` here says how it runs. **Follow \`C:\\dev\\Baldr\\concepts\\README.md\` from its step 5**: look at it at full size, mend what looks worst (light, ground, figure), spend the hour on the one thing the
line names, run it by script, show it. Stand-ins are welcome; the handling, a sound for the one thing and a light of its own are not left out.
Robin's words are marked "(Robin, date)", ours "mine". Sound off while testing. He likes it: \`tools/new-game.mjs --from\` in Baldr makes the full game of it.
`);

console.log(`${idea.name}: ${n} files from ${starter} in ${folder}`);
if (!game) console.log('This starter has no data/game.json: build the idea from concept.json.');
console.log('Next, there:');
const steps = web ? ['npm install', 'npm test', `npm run dev   (its address with ?mute=1${port ? `; port ${port}` : ''})`, 'Play.bat is for Robin: a double click'] : existsSync(join(folder, 'game', 'project.godot')) ? ['sh tools/check.sh', 'README.md: a picture from the command line, and Play.bat for Robin'] : [...(existsSync(pkg) ? ['npm test'] : []), ...(serve ? [`${serve}   (http://localhost:${port ?? 5211}/?mute=1)`] : []), 'README.md says how it runs; Play.bat opens it with a double click'];
for (const s of steps) console.log(`  ${s}`);

function fail(m) { console.error(m); process.exit(1); }
function taken(p) { return new Promise((ok) => { const c = connect({ port: p, host: 'localhost' }); c.on('connect', () => { c.destroy(); ok(true); }); c.on('error', () => ok(false)); setTimeout(() => { c.destroy(); ok(false); }, 700); }); }
/** Does `a` lie in `b`? By their true places: C:\\dev\\Baldr is only another name for the real folder, and C:\\dev\\Baldr-games is not in it. */
function inside(a, b) { let at = a; while (!existsSync(at) && dirname(at) !== at) at = dirname(at); const low = (x) => realpathSync(x).toLowerCase() + sep; return low(at).startsWith(low(b)); }
function skip(name) { return ['node_modules', '.git', 'dist', '.godot', 'reports', 'engine', 'standin', 'shots'].includes(name); }
function copy(a, b) {
  mkdirSync(b, { recursive: true });
  for (const name of readdirSync(a)) {
    if (skip(name)) continue;
    if (statSync(join(a, name)).isDirectory()) copy(join(a, name), join(b, name));
    else { cpSync(join(a, name), join(b, name)); n++; }
  }
}
function* walk(d) { for (const name of readdirSync(d)) { if (skip(name)) continue; const p = join(d, name); if (statSync(p).isDirectory()) yield* walk(p); else yield p; } }
function find(d, name) { for (const f of walk(d)) if (f.replace(/\\/g, '/').endsWith(`/data/${name}`)) return f; return null; }
