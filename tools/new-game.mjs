#!/usr/bin/env node
// Sets a new game up from the template (GUIDE.md step 3): copies the root files, the three studios, the starter for
// the platform and the pages into the game's folder, fills the placeholders, names the package, records the names in
// the template's names.md and a line in its CHANGELOG.md, and prints what to do next. Run from anywhere:
//
//   node "C:\dev\2D game template\tools\new-game.mjs" --game "The Name" --folder "C:\dev\The Name" \
//        --gd Arthur --ad Henry --sd Walter --platform phone-pwa [--repo https://github.com/...] [--date 2026-11-04]
//
// --platform is phone-pwa, browser-2.5d or none. The script refuses to overwrite a file that already exists in the game
// folder unless --force is given, so it can be run again after a partial run.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEMPLATE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = parseArgs(process.argv.slice(2));
const need = ['game', 'folder', 'gd', 'ad', 'sd'];
for (const k of need) if (!args[k]) fail(`--${k} is needed. Usage is in the header of this script.`);

const PLATFORMS = {
  'phone-pwa': { words: 'a phone, in the browser, installable (Android first)', doc: 'phone-pwa.md', next: ['npm install', 'npm test', 'npm run typecheck', 'npm run build', 'npm run dev   (then open http://localhost:5173/?mute=1 at 412 by 915)'] },
  'browser-2.5d': { words: 'a computer, in the browser', doc: 'browser-desktop.md', next: ['npm test', 'the launch config in .claude\\launch.json serves the page; open it at Robin\'s size (docs\\platform.md), walk with WASD'] },
  none: { words: '(platform to decide)', doc: null, next: ['write the smallest page that draws one screen (platforms\\other.md)'] },
};
const platform = args.platform ?? 'none';
if (!PLATFORMS[platform]) fail(`--platform must be one of ${Object.keys(PLATFORMS).join(', ')}`);
const date = args.date ?? new Date().toISOString().slice(0, 10);
const game = args.game;
const folder = resolve(args.folder);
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
};

mkdirSync(folder, { recursive: true });
const copied = [];

// 1. The root: CLAUDE.md, the brief, .gitignore.
copyFile(join(TEMPLATE, 'root', 'CLAUDE.md'), join(folder, 'CLAUDE.md'));
copyFile(join(TEMPLATE, 'root', 'brief.md'), join(folder, `${game}-brief.md`));
copyFile(join(TEMPLATE, 'root', '.gitignore'), join(folder, '.gitignore'));

// 2. The three studios, whole.
for (const studio of ['Game Developer', 'Art Director', 'Sound Director']) copyTree(join(TEMPLATE, 'studios', studio), join(folder, studio));

// 3. The starter into the Game Developer folder, and the platform's doc.
if (PLATFORMS[platform].doc) {
  copyTree(join(TEMPLATE, 'starters', platform), join(folder, 'Game Developer'));
  copyFile(join(TEMPLATE, 'platforms', PLATFORMS[platform].doc), join(folder, 'Game Developer', 'docs', 'platform.md'));
}
// The browser pane reads .claude\launch.json in the chat's folder, and the Game Developer's chat keeps the game's root
// (FapleGlory, 2026-11-04): a root config that serves the Game Developer folder.
if (platform === 'browser-2.5d') writeText(join(folder, '.claude', 'launch.json'), JSON.stringify({ version: '0.0.1', configurations: [{ name: 'game', runtimeExecutable: 'python', runtimeArgs: ['-m', 'http.server', '8791', '--directory', 'Game Developer'], port: 8791 }] }, null, 2) + '\n');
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
const start = join(folder, 'START_HERE.md');
if (existsSync(start)) rmSync(start);

// 7. The names and the changelog in the template.
recordNames();
appendLine(join(TEMPLATE, 'CHANGELOG.md'), `- ${date} · ${game} · Set up from the template (${platform}); ${args.gd}, GD; ${args.ad}, AD; ${args.sd}, SD.`);

// 8. What was done and what comes next.
console.log(`${game} set up in ${folder} from ${TEMPLATE}`);
console.log(`  ${copied.length} files copied, ${filled} filled in; ${args.gd}, GD; ${args.ad}, AD; ${args.sd}, SD; platform ${platform}.`);
if (leftover.length) {
  console.log('  Placeholders left (fill by hand):');
  for (const l of leftover) console.log(`    ${l}`);
}
console.log('Next, in the Game Developer folder:');
for (const n of PLATFORMS[platform].next) console.log(`  ${n}`);
console.log('Then GUIDE.md step 4: the questions.');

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
    copyFile(file, join(to, rel));
  }
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === '.git' || name === 'dist') continue;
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
  writeFileSync(file, lines.join('\n'));
}
