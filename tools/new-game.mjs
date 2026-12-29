#!/usr/bin/env node
// Sets a new game up from Baldr (GUIDE.md, B 4): the root brief, the three studios, the starter and the pages into the game's folder, the
// placeholders filled, the names written into names.md and a line into CHANGELOG.md; then it says what to do next. Run from anywhere:
//
//   node "C:\dev\Baldr\tools\new-game.mjs" --game "The Name" --folder "C:\dev\The Name" --gd Arthur --ad Henry --sd Walter \
//        --starter godot-3d [--port 5190] [--repo https://github.com/...] [--from "C:\dev\concepts\the-idea"] [--date 2026-12-29]
//
// --starter: one of those in starters/README.md, or none.   --from: a concept's folder (tools/concept.mjs) is taken instead of the
// bare starter.   --port: the web starters' own dev port, one no other game holds.   --no-record: names.md and CHANGELOG.md stay as they are (a trial).
// A file that is already in the game's folder is left alone unless --force is given, so it can be run again after a stop.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const HOME = existsSync('C:\\dev\\Baldr') ? 'C:\\dev\\Baldr' : TEMPLATE; // what the game's pages point at
const args = parseArgs(process.argv.slice(2));
const need = ['game', 'folder', 'gd', 'ad', 'sd'];
for (const k of need) if (!args[k]) fail(`--${k} is needed. Usage is in the header of this script.`);

const vite = (port) => ['npm install', 'npm test', 'npm run build', `npm run dev   (then open http://localhost:${port}/?mute=1 at the size he judges on)`];
const STARTERS = {
  'godot-3d': { words: 'a computer, a Godot 4.8 program', engine: 'godot.md', platform: 'computer.md', next: ['sh tools/check.sh   (every script parses)', 'read README.md: its tests, its pictures, and Play.bat for Robin'] },
  'web-3d': { words: 'a computer and a phone, in the browser, 3D', engine: 'three.md', platform: 'both.md', config: 'vite.config.js', next: vite(5173) },
  'driving-3d': { words: 'a phone and a computer, in the browser; low-poly 3D', engine: 'three.md', platform: 'both.md', config: 'vite.config.js', next: [...vite(5173), "read README.md, then MAPS.md for the game's own town and EXPAND.md for what to add"] },
  'phone-pwa': { words: 'a phone, in the browser, installable', engine: 'phaser.md', platform: 'phone.md', config: 'vite.config.ts', next: ['npm install', 'npm test', 'npm run typecheck', 'npm run build', 'npm run dev   (then open http://localhost:5173/?mute=1 at 412 by 915)'] },
  'browser-2.5d': { words: 'a computer, in the browser', engine: 'canvas.md', platform: 'computer.md', serves: { with: 'python', port: 8791 }, next: ['npm test', 'the launch config in .claude\\launch.json serves the page; walk with WASD'] },
  'side-scroller': { words: 'a computer and a phone, in the browser, seen from the side', engine: 'canvas.md', platform: 'both.md', serves: { with: 'node', port: 5212 }, next: ['npm test', 'read README.md: how it runs, its levels, its numbers'] },
  'small-2d': { words: 'a computer and a phone, in the browser', engine: 'canvas.md', platform: 'both.md', serves: { with: 'node', port: 5211 }, next: ['npm test', 'read README.md: how it runs, and how the ways to play that are not used are cut away'] },
  none: { words: '(to decide)', engine: 'README.md', platform: 'README.md', next: ['one room, one figure, one light on the screen in the first hour; then the rest'] },
};
const from = args.from ? resolve(args.from) : null;
if (from && !existsSync(join(from, 'concept.json'))) fail(`no concept.json in ${from}: --from takes a folder made by tools/concept.mjs`);
const platform = args.starter ?? args.platform ?? (from ? JSON.parse(readFileSync(join(from, 'concept.json'), 'utf8')).starter : 'none');
const PLATFORMS = STARTERS;
if (!PLATFORMS[platform]) fail(`--starter must be one of ${Object.keys(PLATFORMS).join(', ')}`);
const date = args.date ?? new Date().toISOString().slice(0, 10);
const game = args.game;
const folder = resolve(args.folder);
if (inside(folder, TEMPLATE)) { console.error('not inside Baldr itself: give the game a folder of its own, say C:\\dev\\the-game'); process.exit(1); }
const force = !!args.force;
const fills = {
  GAME: game,
  GAME_FOLDER: folder,
  GD_NAME: args.gd,
  AD_NAME: args.ad,
  SD_NAME: args.sd,
  PLATFORM: PLATFORMS[platform].words,
  REPO: args.repo ?? '(no repo yet)',
  DATE: date,
  STARTER: platform,
  ENGINE_PAGE: join(HOME, 'engines', PLATFORMS[platform].engine),
  PLATFORM_PAGE: join(HOME, 'platforms', PLATFORMS[platform].platform),
};

// What is asked for is checked before anything is copied: a wrong port once left half a game behind.
const port = args.port === undefined ? null : Number(args.port);
if (port !== null && !(Number.isInteger(port) && port >= 2024 && port <= 65535)) fail('--port must be a whole number from 2024 to 65535');
const viteConfig = PLATFORMS[platform].config, serves = PLATFORMS[platform].serves;
if (port !== null && !viteConfig && !serves) fail('--port is for the web starters');

mkdirSync(folder, { recursive: true });
const copied = [];

// 1. The root: CLAUDE.md, the brief, .gitignore.
copyFile(join(TEMPLATE, 'root', 'CLAUDE.md'), join(folder, 'CLAUDE.md'));
copyFile(join(TEMPLATE, 'root', 'brief.md'), join(folder, `${game}-brief.md`));
copyFile(join(TEMPLATE, 'root', '.gitignore'), join(folder, '.gitignore'));

// 2. The three studios, whole.
for (const studio of ['Game Developer', 'Art Director', 'Sound Director']) copyTree(join(TEMPLATE, 'studios', studio), join(folder, studio));

// 3. The starter (or the concept he liked) into the Game Developer folder.
if (from) copyTree(from, join(folder, 'Game Developer'));
else if (platform !== 'none') copyTree(join(TEMPLATE, 'starters', platform), join(folder, 'Game Developer'));
// The browser pane reads .claude\launch.json in the chat's folder, and the Game Developer's chat keeps the game's root
// (FapleGlory, 2026-11-04): a root config that serves the Game Developer folder.
// The starters without a build are served by python or by their own tools/serve.mjs.
if (serves) {
  const at = port ?? serves.port, args = serves.with === 'python' ? ['-m', 'http.server', String(at), '--directory', 'Game Developer'] : ['Game Developer/tools/serve.mjs', '--port', String(at)];
  writeText(join(folder, '.claude', 'launch.json'), JSON.stringify({ version: '0.0.1', configurations: [{ name: 'game', runtimeExecutable: serves.with, runtimeArgs: args, port: at }] }, null, 2) + '\n');
}
// The Vite starters' dev server is `npm run dev` in the Game Developer folder; the root's
// config calls it from the root, on the game's own port when one is given (Drok, 2026-11-20: Zite's server held 5173).
if (viteConfig) {
  writeText(join(folder, '.claude', 'launch.json'), JSON.stringify({ version: '0.0.1', configurations: [{ name: 'game', runtimeExecutable: 'npm', runtimeArgs: ['--prefix', 'Game Developer', 'run', 'dev'], port: port ?? 5173 }] }, null, 2) + '\n');
  if (port !== null) {
    const vc = join(folder, 'Game Developer', viteConfig);
    let n = 0;
    writeFileSync(vc, readFileSync(vc, 'utf8').replace(/\bport:\s*(\d+)/g, () => `port: ${n++ === 0 ? port : port - 1000}`)); // the first is the dev server's, the second the preview's
    if (!n) fail(`no "port: ..." in ${vc}`);
    const lc = join(folder, 'Game Developer', '.claude', 'launch.json');
    if (existsSync(lc)) writeFileSync(lc, readFileSync(lc, 'utf8').replace(/"port":\s*\d+/, `"port": ${port}`));
  }
}
copyFile(join(TEMPLATE, 'communication', 'request-templates.md'), join(folder, 'Game Developer', 'docs', 'requests.md'));

// 4. The pages into the studios' viewers.
copyFile(join(TEMPLATE, 'sites', 'listen.html'), join(folder, 'Sound Director', 'viewer', 'listen.html'));
copyFile(join(TEMPLATE, 'sites', 'moving.html'), join(folder, 'Art Director', 'viewer', 'moving.html'));
copyFile(join(TEMPLATE, 'sites', 'pick.html'), join(folder, 'Art Director', 'viewer', 'pick.html'));

// 5. The placeholders, in every text file of the game folder.
const TEXT = new Set(['.md', '.json', '.ts', '.js', '.mjs', '.cjs', '.html', '.css', '.rb', '.py', '.cmd', '.ps1', '.txt', '.yml', '.yaml', '.sh', '.svg', '.toml']);
let filled = 0;
const leftover = [];
for (const file of walk(folder)) {
  if (!TEXT.has(extname(file).toLowerCase())) continue;
  const before = readFileSync(file, 'utf8');
  let after = before;
  for (const [key, value] of Object.entries(fills)) {
    // A path inside JSON needs its backslashes doubled; everywhere else it is written as it is.
    const v = key === 'GAME_FOLDER' && extname(file).toLowerCase() === '.json' ? value.replace(/\\/g, '\\\\') : value;
    after = after.split(`{{${key}}}`).join(v);
  }
  if (after !== before) {
    writeFileSync(file, after);
    filled += 1;
  }
  const m = after.match(/\{\{[A-Z_]+\}\}/g);
  if (m) leftover.push(`${file}: ${[...new Set(m)].join(' ')}`);
}

// 6. The package's name, the save's key, and START_HERE.md, which the root CLAUDE.md replaces.
const pkg = join(folder, 'Game Developer', 'package.json');
if (existsSync(pkg)) {
  const p = JSON.parse(readFileSync(pkg, 'utf8'));
  p.name = slug(game);
  writeFileSync(pkg, JSON.stringify(p, null, 2) + '\n');
}
// The game's own name in its first rows, and in Godot, which keeps the saves in a folder of the project's name: two games of one name would share them.
const own = join(folder, 'Game Developer');
for (const f of ['data/game.json', 'src/data/game.json', 'game/data/game.json'].map((x) => join(own, x)).filter(existsSync)) writeFileSync(f, readFileSync(f, 'utf8').replace(/^(\s*"name":\s*)"(?:[^"\\]|\\.)*"/m, (_, k) => k + JSON.stringify(game)));
const project = join(own, 'game', 'project.godot');
if (existsSync(project)) writeFileSync(project, readFileSync(project, 'utf8').replace(/^config\/name=.*$/m, () => `config/name=${JSON.stringify(game)}`));
// Some starters keep the idea as a script too, so that the page opens off the disk: laid anew by a tool of their own.
for (const f of ['lay.mjs', 'idea.js']) if (existsSync(join(own, 'tools', f))) {
  const r = spawnSync(process.execPath, [join('tools', f)], { cwd: own, encoding: 'utf8' });
  if (r.status) console.error(`tools/${f} failed:\n${r.stderr || r.stdout}`);
}
// The starter's page is the game's own from now on.
const readme = join(own, 'README.md');
if (!from && platform !== 'none' && existsSync(readme)) writeFileSync(readme, readFileSync(readme, 'utf8').replace(/^# .*$/m, `# ${game}\n\nMade from Baldr's starter \`${platform}\` on ${date}; this page tells how that is built. Change it as the game becomes its own.`));
const start = join(folder, 'START_HERE.md');
if (existsSync(start)) rmSync(start);

// 7. The names and the changelog in the template.
const trial = inside(folder, tmpdir()); // a try in the computer's temporary folder is no game
if (!args['no-record'] && !trial) {
  recordNames();
  appendLine(join(TEMPLATE, 'CHANGELOG.md'), `- ${date} · ${game} · Set up from Baldr (${from ? 'a concept on ' : ''}${platform}); ${args.gd}, GD; ${args.ad}, AD; ${args.sd}, SD.`);
}

// 8. What was done and what comes next.
console.log(`${game} set up in ${folder} from ${HOME}`);
console.log(`  ${copied.length} files copied, ${filled} filled in; ${args.gd}, GD; ${args.ad}, AD; ${args.sd}, SD; starter ${platform}.`);
if (leftover.length) {
  console.log('  Placeholders left (fill by hand):');
  for (const l of leftover) console.log(`    ${l}`);
}
console.log('Next, in the Game Developer folder:');
for (const n of PLATFORMS[platform].next) console.log(`  ${port !== null ? n.replace(/localhost:\d+/, `localhost:${port}`) : n}`);
if (!inRepo(folder)) console.log('  in the game\'s folder: git init -b main, git add -A, git commit (the whole folder is one repository)');
if (viteConfig && port === null) console.log(`  (no --port given: if another game holds the starter's port, run again with --port and --force)`);
console.log('Then a picture into the chat, and GUIDE.md, B 6: the other questions, the brief, the plan.');

// ---- helpers ----------------------------------------------------------------------------------------------------

function parseArgs(list) {
  const out = {};
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a.startsWith('--')) fail(`unexpected argument ${a}`);
    const key = a.slice(2);
    const next = list[i + 1];
    if (next === undefined || next.startsWith('--')) out[key] = true;
    else {
      out[key] = next;
      i += 1;
    }
  }
  return out;
}

function inRepo(d) {
  for (let at = d; ; at = dirname(at)) { if (existsSync(join(at, '.git'))) return true; if (dirname(at) === at) return false; }
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function copyFile(from, to) {
  if (!existsSync(from)) fail(`missing in the template: ${from}`);
  if (existsSync(to) && !force) return;
  mkdirSync(dirname(to), { recursive: true });
  cpSync(from, to);
  copied.push(to);
}

function writeText(to, text) {
  if (existsSync(to) && !force) return;
  mkdirSync(dirname(to), { recursive: true });
  writeFileSync(to, text);
  copied.push(to);
}

function copyTree(from, to) {
  if (!existsSync(from)) fail(`missing in the template: ${from}`);
  for (const file of walk(from)) {
    const rel = file.slice(from.length + 1);
    if (rel.split(/[\\/]/).includes('node_modules')) continue;
    if (rel.replace(/\\/g, '/').startsWith('music/band/notes/')) continue; // 12 MB of recorded notes: the band reads them out of Baldr
    copyFile(file, join(to, rel));
  }
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === 'dist' || name === 'cache' || name === '.godot' || name === 'reports' || name === 'shots') continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

function slug(s) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new-game';
}

function appendLine(file, line) {
  const s = readFileSync(file, 'utf8');
  writeFileSync(file, s.replace(/\s*$/, '') + '\n' + line + '\n');
}

// Adds the three names to the "Used" table of names.md, before the "To pick from" heading.
function recordNames() {
  const file = join(TEMPLATE, 'names.md');
  const lines = readFileSync(file, 'utf8').split(/\r?\n/);
  const at = lines.findIndex((l) => l.startsWith('## To pick from'));
  if (at < 0) return;
  let end = at - 1;
  while (end > 0 && lines[end].trim() === '') end -= 1;
  const rows = [
    `| ${args.gd} | GD | ${game} (${folder}) | ${date} |`,
    `| ${args.ad} | AD | ${game} | ${date} |`,
    `| ${args.sd} | SD | ${game} | ${date} |`,
  ].filter((r) => !lines.includes(r));
  lines.splice(end + 1, 0, ...rows);
  // and out of the lists to pick from
  const pick = lines.findIndex((l) => l.startsWith('## To pick from'));
  for (let i = pick + 1; i < lines.length && !lines[i].startsWith('Pick one'); i++) for (const n of [args.gd, args.ad, args.sd]) lines[i] = lines[i].replace(new RegExp(`(^|: ?| )${n}(, ?|\\.$)`), '$1');
  writeFileSync(file, lines.join('\n'));
}

/** Does `a` lie in `b`? By their true places: C:\\dev\\Baldr is only another name for the real folder, and C:\\dev\\Baldr-games is not in it. */
function inside(a, b) { let at = a; while (!existsSync(at) && dirname(at) !== at) at = dirname(at); const low = (x) => realpathSync(x).toLowerCase() + sep; return low(at).startsWith(low(b)); }
