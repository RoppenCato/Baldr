#!/usr/bin/env node
// Builds a game made with Baldr and gives it to others: a page anybody with the link can open, or a zip. How to choose: platforms/online.md.
//
//   node C:\dev\Baldr\tools\publish.mjs --to <where> [--folder "C:\dev\The Name"]            says what it would do. Nothing is built or sent.
//   ... --build                                                                              builds, packs and checks on this computer. Nothing is sent.
//   ... --yes                                                                                does all of it. ONLY after Robin asked for it in his own words, each time.
//
//   --to cloudflare --project the-name [--branch house] [--password]     https://the-name.pages.dev (a branch: https://house.the-name.pages.dev)
//   --to github                                                          --build writes the workflow (a file here); from then on every push to main puts the game online
//   --to itch --page robin/the-name [--channel html5] [--version 0.3]    a zip for itch.io, sent with butler when butler is here
//   --to zip                                                             a zip: a browser game for any host, or a Godot game to unpack and start
//   --as engine|windows|web|android                                      a Godot game only. engine: Godot's own program beside the game's data, needs no export templates
//   --with <folder>       a folder laid beside a Godot program as well (what a .gdignore keeps out of the pack), may be given several times
//   --skip-tests          only when they were run just now
//   --check <address>     waits, a minute at most, until the page online is the one built last, every script the same to the letter (reads only)
//
// It never signs in for anybody, makes no account and no project, and stops at the first thing that is wrong.
import { spawnSync } from 'node:child_process';
import { copyFileSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findGodot, templatesFolder } from './publish/godot.mjs';
import { zip } from './publish/zip.mjs';
import { openOnce } from './publish/open.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const MB = 1024 * 1024;
// Read on the hosts' own pages on 2026-12-29 (the addresses are in platforms/online.md).
const LIMITS = {
  cloudflare: { name: 'Cloudflare Pages', files: 20000, file: 25 * MB },
  github: { name: 'GitHub Pages', all: 1024 * MB },
  itch: { name: 'itch.io', files: 1000, file: 200 * MB, all: 500 * MB, path: 240 },
};
// What must never be given out with a game: speech and saves, keys, and working files no game needs.
const PRIVATE = /(^|\/)(reports|saves|trial_saves|node_modules|\.git|\.env[^/]*)(\/|$)|\.(blend1?|keystore|pem|psd)$/i;

const args = parse(process.argv.slice(2));
if (args.help || (!args.to && !args.check)) stop(readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').filter((l, i, all) => i > 0 && l.startsWith('//') && i < all.findIndex((x) => x.startsWith('import'))).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'), 0);
const does = args.yes ? 'yes' : args.build ? 'build' : 'say';
const game = findGame(resolve(args.folder ?? '.'));
if (args.check) await checkOnline(args.check);
else {
  const to = args.to;
  if (!['cloudflare', 'github', 'itch', 'zip'].includes(to)) stop(`--to ${to}: it is cloudflare, github, itch or zip`);
  console.log(`${game.name}: ${game.words}, in ${game.at}`);
  if (to === 'github' && args.yes) stop('--to github sends nothing by itself: --build writes the workflow, and the push that follows is the publish.');
  console.log({ say: 'A dry run: this is what would be done. Nothing is built, written or sent.\n', build: 'Built and checked here; nothing is sent.\n', yes: 'Built, checked and SENT.\n' }[does]);
  if (to === 'github') toGithub();
  else {
    const made = make(to);
    if (made.web && does !== 'say') {
      const o = await openOnce(made.at, { base: to === 'cloudflare' ? '/' : '/the-game/', seconds: game.kind === 'godot' ? 15 : 6 });
      if (o.wrong.length) stop(`Not given out: opened in a hidden browser,\n  ${o.wrong.slice(0, 20).join('\n  ')}`);
      console.log(`  ${o.note[0].toUpperCase()}${o.note.slice(1)}`);
    }
    if (to === 'cloudflare') await toCloudflare(made);
    if (to === 'itch') toItch(made);
    if (to === 'zip') toZip(made);
  }
  if (does === 'say') console.log('\nTo build and check it here: the same command with --build. To send it, when Robin has asked for that: --yes.');
}

// ---- the game: what kind it is, and how it is built ------------------------------------------------------------------

function findGame(folder) {
  for (const at of [folder, join(folder, 'Game Developer')]) {
    for (const p of [join(at, 'game'), at]) {
      if (existsSync(join(p, 'project.godot'))) {
        const m = readFileSync(join(p, 'project.godot'), 'utf8').match(/^config\/name="(.*)"/m);
        return { kind: 'godot', words: 'a Godot game', at, project: p, name: m?.[1] || basename(folder) };
      }
    }
    const pkg = join(at, 'package.json');
    if (!existsSync(pkg)) continue;
    const p = JSON.parse(readFileSync(pkg, 'utf8'));
    if ({ ...p.devDependencies, ...p.dependencies }.vite) return { kind: 'vite', words: 'a browser game built with Vite', at, name: p.name, scripts: p.scripts ?? {} };
    if (p.site) { // no build step: package.json's "site" names the files and folders that go out
      const m = existsSync(join(at, 'release.js')) && readFileSync(join(at, 'release.js'), 'utf8').match(/name: '([^']*)'/);
      return { kind: 'plain', words: 'a browser game with no build step', at, name: m?.[1] ?? p.name, scripts: p.scripts ?? {}, site: p.site };
    }
  }
  return stop(`No game found in ${folder}: neither project.godot, nor a package.json with Vite in it or a list "site" of what goes out (a page with no build step: add it, as "site": ["index.html", "src", "data", ...]; the starter it came from has one), there or in its "Game Developer" folder.`);
}

/** Tests and builds the game for this host. Gives back { at: the folder that is given out, web: true for a page }. */
function make(to) {
  if (!args['skip-tests'] && game.kind !== 'godot' && game.scripts.test) run('The tests', 'npm test');
  if (game.kind === 'vite') {
    // Under a folder's address (itch.io, GitHub) every path of the page must be relative; at the root of a domain Vite's own "/" is right.
    run('The build', to === 'cloudflare' ? 'npx vite build' : 'npx vite build --base=./');
    return looked({ at: join(game.at, 'dist'), web: true }, to);
  }
  if (game.kind === 'plain') {
    const at = join(game.at, 'build', 'site');
    step(`The game alone, with no Admin board, into ${at}`, () => {
      fresh(at);
      for (const f of game.site) if (!existsSync(join(game.at, f))) stop(`package.json, "site": ${f} is not there`); else cpSync(join(game.at, f), join(at, f), { recursive: true });
      const r = join(at, 'release.js');
      if (existsSync(r)) writeFileSync(r, readFileSync(r, 'utf8').replace('admin: true', 'admin: false'));
    });
    return looked({ at, web: true }, to);
  }
  return makeGodot(to);
}

function makeGodot(to) {
  const godot = findGodot(game.at) ?? stop('Godot was not found: set GODOT to its _console.exe, or lay it in engine/ (node tools/doctor.mjs says from where).');
  const have = (f) => existsSync(join(templatesFolder(), f));
  const web = to === 'cloudflare' || (to === 'itch' && !/win|linux|mac|android/.test(args.channel ?? 'html5'));
  const as = args.as ?? (web ? 'web' : have('windows_release_x86_64.exe') ? 'windows' : 'engine');
  const file = slug(game.name);
  const at = join(game.at, 'build', as === 'web' ? 'web' : as === 'android' ? 'android' : file);
  const needs = { windows: 'windows_release_x86_64.exe', web: 'web_nothreads_release.zip', android: 'android_release.apk' }[as];
  if (!needs && as !== 'engine') stop(`--as ${as}: it is engine, windows, web or android`);
  presets();
  const left = kept(game.project);
  const beside = [args.with ?? []].flat().map((f) => resolve(game.at, f));
  if (left.length && as !== 'web') console.log(`  Kept out of the pack by a .gdignore: ${left.map((f) => relative(game.at, f)).join(', ')}. The game must look for such files beside the program (engines/godot.md, "Exporting"); --with <folder> lays them there.`);
  if (left.length && as === 'web') console.log(`  NOTE: kept out of the pack by a .gdignore, so missing on the page: ${left.map((f) => relative(game.at, f)).join(', ')}`);
  if (needs && !have(needs)) {
    const says = `The export template ${needs} is not in ${templatesFolder()} (node tools/doctor.mjs says from where; 1.4 GB, Robin's yes first).${as === 'windows' ? ' Without them: --as engine.' : as === 'web' ? ' Without them: --to github, where GitHub’s own computer exports it.' : ''}`;
    if (does === 'say') console.log(`  MISSING: ${says}`);
    else stop(says);
  }
  step(`A fresh folder ${at}`, () => { fresh(at); writeFileSync(join(game.at, 'build', '.gdignore'), ''); });
  const g = (words, how, preset, out) => run(words, `"${godot.replace(/\\/g, '/')}" --headless --path "${game.project}" ${how} ${preset} "${out}"`, game.at);
  whole('Every script read, every model and sound brought in', `"${godot.replace(/\\/g, '/')}" --headless --path "${game.project}" --import`);
  if (as === 'engine') {
    g("The game's data", '--export-pack', 'Windows', join(at, `${file}.pck`));
    step(`Godot's own program beside it, by the same name (${file}.exe finds ${file}.pck by itself)`, () => copyFileSync(godot.replace(/_console(?=\.exe$)/, ''), join(at, `${file}.exe`)));
  } else if (as === 'windows') g('The program', '--export-release', 'Windows', join(at, `${file}.exe`));
  else if (as === 'web') g('The page', '--export-release', 'Web', join(at, 'index.html'));
  else g('The Android app, to try on a phone (signed with the debug key)', '--export-debug', 'Android', join(at, `${file}.apk`));
  for (const f of beside) step(`${relative(game.at, f)} laid beside it`, () => cpSync(f, join(at, basename(f)), { recursive: true }));
  if (as === 'engine' || as === 'windows') whole('Started once with no window, as a friend would', `"${join(at, `${file}.exe`)}" --headless --quit-after 300 -- quiet=1`);
  return looked({ at, web: as === 'web', file }, to);
}

/** Godot exports by a preset out of export_presets.cfg: a small one is written when the game has none. */
function presets() {
  const at = join(game.project, 'export_presets.cfg');
  if (existsSync(at)) return;
  step(`${at}: the presets Windows, Web and Android (there are none yet)`, () => copyFileSync(join(HERE, 'publish', 'export_presets.cfg'), at));
}

function kept(folder, found = []) {
  for (const e of readdirSync(folder, { withFileTypes: true })) {
    if (!e.isDirectory() || e.name.startsWith('.')) continue;
    const f = join(folder, e.name);
    if (existsSync(join(f, '.gdignore'))) found.push(f);
    else kept(f, found);
  }
  return found;
}

// ---- what is given out is looked at first ------------------------------------------------------------------------------

function looked(made, to) {
  if (does === 'say') {
    const l = LIMITS[to];
    if (l) console.log(`  Then the limits of ${l.name} are held against it: ${[l.files && `${l.files} files`, l.file && `${l.file / MB} MB a file`, l.all && `${l.all / MB} MB in all`].filter(Boolean).join(', ')}.`);
    console.log('  And it is searched for what must not go out: reports, saves, keys, names not filled in.');
    return made;
  }
  if (!existsSync(made.at)) stop(`${made.at} was not made`);
  const files = walk(made.at).map((f) => ({ f, name: relative(made.at, f).replace(/\\/g, '/'), size: statSync(f).size }));
  const all = files.reduce((n, x) => n + x.size, 0);
  const wrong = [];
  const l = LIMITS[to] ?? {};
  for (const x of files) {
    if (l.file && x.size > l.file) wrong.push(`${x.name} is ${mb(x.size)}; ${l.name} takes ${l.file / MB} MB a file${extname(x.name) === '.wasm' && to === 'cloudflare' ? " (Godot's engine is always too large for it: use --to github or --to itch)" : ''}`);
    if (l.path && x.name.length > l.path) wrong.push(`${x.name}: the path is longer than ${l.path} letters`);
    if (PRIVATE.test(x.name)) wrong.push(`${x.name} must not go out`);
    if (/\.(html|webmanifest|json|js)$/.test(x.name) && x.size < 5 * MB) {
      const text = readFileSync(x.f, 'utf8');
      const m = text.match(/\{\{[A-Z_]+\}\}/);
      if (m) wrong.push(`${x.name} still holds ${m[0]}`);
      if (to !== 'cloudflare' && made.web) {
        if (x.name === 'index.html' && /(src|href)="\/(?!\/)/.test(text)) wrong.push('index.html asks for files at the root ("/..."): the page lies in a folder there, so they must be relative');
        if (x.name.endsWith('.webmanifest') && /"(start_url|scope)":\s*"\/"/.test(text)) wrong.push(`${x.name}: start_url and scope are "/"; write './' in the Vite config, or the installed game opens the wrong page`);
      }
    }
  }
  if (made.web && !files.some((x) => x.name === 'index.html')) wrong.push('there is no index.html');
  if (l.files && files.length > l.files) wrong.push(`${files.length} files; ${l.name} takes ${l.files}`);
  if (l.all && all > l.all) wrong.push(`${mb(all)} in all; ${l.name} takes ${l.all / MB} MB`);
  console.log(`  ${files.length} files, ${mb(all)}. The largest: ${[...files].sort((a, b) => b.size - a.size).slice(0, 3).map((x) => `${x.name} ${mb(x.size)}`).join(', ')}`);
  if (wrong.length) stop(`Not given out:\n  ${wrong.slice(0, 20).join('\n  ')}${wrong.length > 20 ? `\n  and ${wrong.length - 20} more` : ''}`);
  console.log('  Nothing wrong found in it.');
  return made;
}

// ---- where it goes -----------------------------------------------------------------------------------------------------

async function toCloudflare(made) {
  if (!made.web) stop('Cloudflare Pages shows pages, not programs: --to itch or --to zip for a program.');
  const project = args.project ?? stop('--project is needed: the name in https://<project>.pages.dev. Robin picks it.');
  if (!/^[a-z0-9][a-z0-9-]{0,57}$/.test(project)) stop('--project: small letters, digits and hyphens');
  const branch = args.branch ?? 'main';
  let from = game.at;
  let site = made.at;
  if (args.password) {
    from = join(game.at, 'build', 'cloudflare');
    site = join(from, 'site');
    step(`The password door before the game, in ${from}`, () => {
      fresh(from);
      cpSync(made.at, site, { recursive: true });
      mkdirSync(join(from, 'functions'));
      copyFileSync(join(HERE, 'publish', 'password.js'), join(from, 'functions', '_middleware.js'));
    });
    console.log(`  The password itself is Robin's to type, once:  npx wrangler@4 pages secret put PASSWORD --project-name ${project}`);
  }
  console.log(`  Once a game, by Robin:  npx wrangler@4 login   then   npx wrangler@4 pages project create ${project} --production-branch main`);
  run('Send it to Cloudflare', `npx --yes wrangler@4 pages deploy "${site}" --project-name ${project} --branch ${branch} --commit-dirty=true`, from, 'yes');
  const address = branch === 'main' ? `https://${project}.pages.dev` : `https://${branch.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${project}.pages.dev`;
  console.log(`\nThe address: ${address}`);
  if (does === 'yes') await checkOnline(address);
  else console.log('Then it waits until that address gives out the new build, every script the same to the letter as here.');
  console.log('Then open it in the browser and look at the time of the build: a game without the cure of starters/phone-pwa (client/src/update.ts) shows the old build once more, so open it twice. And a line in the playtest book: the build, how fast it ran, what was not tried.');
}

function toGithub() {
  const root = out('git rev-parse --show-toplevel', game.at);
  if (!root) stop(`${game.at} is in no git repository.`);
  const remote = out('git remote get-url origin', game.at);
  const where = remote.match(/github\.com[/:]([^/]+)\/([^/]+?)(\.git)?$/);
  if (!where) stop('The repository has no remote on GitHub yet.');
  const dir = (relative(root, game.kind === 'godot' ? game.project : game.at) || '.').replace(/\\/g, '/');
  if (game.kind === 'godot') presets();
  if (game.kind === 'vite') {
    if (!existsSync(join(game.at, 'package-lock.json'))) stop('package-lock.json is missing: npm install writes it, and it belongs in git.');
    const config = ['vite.config.js', 'vite.config.ts'].map((f) => join(game.at, f)).find((f) => existsSync(f));
    if (config && /(start_url|scope): '\/'/.test(readFileSync(config, 'utf8'))) console.log(`  FIRST: in ${basename(config)} write start_url: './' and scope: './' (the page lies under /${where[2]}/).`);
  }
  const from = join(HERE, 'publish', `pages-${game.kind}.yml`);
  const at = join(root, '.github', 'workflows', 'pages.yml');
  if (existsSync(at)) console.log(`  NOTE: ${at} is there already and is left as it is; the new one is ${from}`);
  else step(`Write ${at}`, () => { mkdirSync(dirname(at), { recursive: true }); writeFileSync(at, readFileSync(from, 'utf8').replaceAll('%DIR%', dir)); });
  const stray = join(game.at, '.github', 'workflows');
  if (resolve(stray) !== resolve(dirname(at)) && existsSync(stray)) console.log(`  NOTE: GitHub reads workflows only at the root of the repository; those in ${stray} never run.`);
  console.log(`  Once, by Robin, on github.com/${where[1]}/${where[2]}: Settings, Pages, Source: "GitHub Actions". A private repository needs GitHub Pro for it, and its page is public all the same.`);
  console.log(`  Then commit and push: from that push on, EVERY push to main puts the game before anybody with the link.`);
  console.log(`\nThe address: https://${where[1].toLowerCase()}.github.io/${where[2]}/`);
}

function toItch(made) {
  const page = args.page ?? stop('--page is needed: the name of the page, as in robin/the-name. The account and the page are Robin’s to make.');
  const channel = args.channel ?? (made.web ? 'html5' : 'windows');
  const file = zipped(made, `${slug(game.name)}-${channel}.zip`);
  const butler = [process.env.BUTLER, join(game.at, 'engine', 'butler', 'butler.exe'), out(process.platform === 'win32' ? 'where butler' : 'which butler').split(/\r?\n/)[0]].find((f) => f && existsSync(f));
  if (butler) run('Send it to itch.io', `"${butler}" push "${made.at}" ${page}:${channel}${args.version ? ` --userversion ${args.version}` : ''}`, game.at, 'yes');
  else console.log(`  butler (itch.io's own tool) is not here: Robin drags ${file} onto the page's "Upload files" (${made.web ? 'kind of project: HTML, "This file will be played in the browser"' : 'marked Windows'}).`);
  console.log('  Who sees it: the page is a Draft until it is changed, with a secret link to give to friends; "Restricted" with a password shuts it for everybody else.');
}

function toZip(made) {
  const file = zipped(made, `${slug(game.name)}.zip`);
  if (made.web) console.log(`  A page needs a server: it does not run by a double click unless the game was made for that (platforms/computer.md).`);
  else console.log(`  To give away by hand: unpack it, start ${made.file}.exe. Windows warns of an unknown maker the first time: "More info", "Run anyway".`);
  console.log(`  For friends: Robin adds ${basename(file)} to a Release of the game's repository (2 GB a file) or to an itch.io page.`);
}

function zipped(made, name) {
  const file = join(game.at, 'build', name);
  step(`Packed: ${file}`, () => console.log(`  ${mb(zip(made.at, file, made.web ? '' : `${basename(made.at)}/`))}`));
  return file;
}

/** Right after a publish the host still gives out the old page, or answers for the new script with the page itself (about ten seconds, MrDriver). */
async function checkOnline(address) {
  const site = [join(game.at, 'dist'), join(game.at, 'build', 'site'), join(game.at, 'build', 'web')].find((f) => existsSync(join(f, 'index.html'))) ?? stop('There is no build here to hold it against.');
  const page = readFileSync(join(site, 'index.html'), 'utf8');
  const named = [...page.matchAll(/(?:src|href)="(?!https?:|\/\/|data:|#)([^"?]+)"/g)].map((m) => m[1].replace(/^\.?\//, '')).filter((f) => /\.(js|css)$/.test(f) && existsSync(join(site, f)));
  const files = [...new Set(named)];
  const root = address.endsWith('/') ? address : `${address}/`;
  const until = Date.now() + (Number(args.wait) || 60) * 1000;
  for (let wrong; ; await new Promise((r) => setTimeout(r, 3000))) {
    wrong = await differs(root, files, site);
    if (wrong === 'door') return console.log(`${address} stands behind its password: look at it by hand.`);
    if (!wrong) return console.log(`${address} is this build: ${files.length} script${files.length === 1 ? '' : 's'} the same to the letter (${files.find((f) => /index|main/.test(f)) ?? files[0] ?? 'the page itself'}).`);
    if (Date.now() > until) { console.error(`${address} is NOT this build: ${wrong}`); process.exitCode = 1; return; }
  }
}

/** What is not as it was built, in words; null when all is. */
async function differs(root, files, site) {
  const get = async (f) => fetch(new URL(f, root), { headers: { 'User-Agent': 'baldr-publish-check', Accept: f ? '*/*' : 'text/html' }, cache: 'no-store' });
  try {
    const r = await get('');
    const text = await r.text();
    if (r.status === 401 && text.includes('name="word"')) return 'door';
    if (!r.ok) return `it answered ${r.status}`;
    for (const f of files) {
      if (!text.includes(f)) return `the page does not name ${f}: an older build`;
      const x = await get(f);
      const kind = x.headers.get('content-type') ?? '';
      if (!x.ok || (f.endsWith('.js') && !/javascript/.test(kind))) return `${f} came as ${x.status} ${kind}, not as a script`;
      if (!Buffer.from(await x.arrayBuffer()).equals(readFileSync(join(site, f)))) return `${f} is another than the one here`;
    }
    return files.length || text.trim() === readFileSync(join(site, 'index.html'), 'utf8').trim() ? null : 'the page is another';
  } catch (e) { return `it did not answer (${e.cause?.code ?? e.message})`; }
}

// ---- small things ------------------------------------------------------------------------------------------------------

/** One thing done: said in a dry run, done from the mode `from` on ("build" or "yes"). */
function step(words, act, from = 'build') {
  const now = does === 'yes' || (does === 'build' && from === 'build');
  console.log(`${now ? '•' : '○'} ${words}`);
  if (now) act();
}

function run(words, command, cwd = game.at, from = 'build') {
  step(`${words}:  ${command}`, () => {
    const r = spawnSync(command, { cwd, shell: true, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 64 * MB });
    const said = `${r.stdout}${r.stderr}`.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/).filter((l) => l.trim());
    if (r.status !== 0) stop(`That failed (${r.status ?? r.signal}):\n  ${said.slice(-25).join('\n  ')}`);
    if (from === 'yes') console.log(`  ${said.slice(-4).join('\n  ')}`);
  }, from);
}

/** Runs Godot and counts an error of a script as a failure: Godot itself goes on and says it went well. */
function whole(words, command) {
  step(`${words}:  ${command}`, () => {
    const r = spawnSync(command, { cwd: dirname(game.project), shell: true, encoding: 'utf8', maxBuffer: 64 * MB, timeout: 600000 });
    const bad = `${r.stdout}${r.stderr}`.replace(/\x1b\[[0-9;]*m/g, '').split(/\r?\n/).filter((l) => /SCRIPT ERROR|Parse Error|Cannot open file|Failed loading|No loader found/i.test(l));
    if (r.status !== 0 || bad.length) stop(`That went wrong (${r.status ?? r.signal}):\n  ${[...new Set(bad)].slice(0, 15).join('\n  ') || `${r.stderr}`.slice(-1500)}`);
  });
}

function out(command, cwd = process.cwd()) {
  const r = spawnSync(command, { cwd, shell: true, encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : '';
}

function fresh(folder) {
  rmSync(folder, { recursive: true, force: true });
  mkdirSync(folder, { recursive: true });
}

function walk(folder) {
  return readdirSync(folder, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(folder, e.name)) : [join(folder, e.name)]));
}

function parse(list) {
  const a = {};
  for (let i = 0; i < list.length; i++) {
    if (!list[i].startsWith('--')) stop(`${list[i]} is not understood; every word begins with --`);
    const k = list[i].slice(2);
    const v = list[i + 1] === undefined || list[i + 1].startsWith('--') ? true : list[++i];
    a[k] = k === 'with' && a.with ? [a.with, v].flat() : v;
  }
  return a;
}

function slug(s) { return s.replace(/[^\w -]/g, '').trim().replace(/ +/g, '-') || 'game'; }
function mb(n) { return n < MB ? `${Math.ceil(n / 1024)} kB` : `${(n / MB).toFixed(n < 10 * MB ? 1 : 0)} MB`; }
function stop(says, code = 1) { console[code ? 'error' : 'log'](says); process.exit(code); }
