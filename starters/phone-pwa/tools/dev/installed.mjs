#!/usr/bin/env node
// The installed game after a publish. Builds the game several times over, each with file names of its own, serves them from a small
// host that behaves like Cloudflare Pages (host.mjs), and opens the installed copy in a browser nobody sees (browser.mjs).
//
//   npm run installed                        everything, about two minutes
//   npm run installed -- --only update,gone  some of it: the names stand at `const TESTS` below
//   npm run installed -- --out C:/folder     with a picture of each
//   npm run installed -- --url https://the-game.pages.dev/     only looks at a page online: does it keep itself, is all of it there?
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { sleep, startBrowser } from './browser.mjs';
import { startHost } from './host.mjs';

process.chdir(resolve(import.meta.dirname, '..', '..'));
const args = process.argv.slice(2);
const opt = (name, other) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : other);
const PORT = Number(opt('port', 4195));
const out = opt('out', '');
if (out) mkdirSync(out, { recursive: true });
const temp = mkdtempSync(join(tmpdir(), 'baldr-builds-'));
const KINDS = ['json', 'jpg', 'webp', 'ogg', 'mp3', 'wav', 'woff2', 'glb', 'txt'];

/** The game built as publish `mark`: every file has another name than in any other publish, as when all of them have changed. */
async function publish(mark, { offline = true } = {}) {
  process.env.OFFLINE = offline ? '1' : '0';
  const names = (dir) => ({ entryFileNames: `${dir}/[name]-${mark}[hash].js`, chunkFileNames: `${dir}/[name]-${mark}[hash].js`, assetFileNames: `${dir}/[name]-${mark}[hash][extname]` });
  // One small file of every kind a game may hold: the offline copy must have them all.
  const kinds = { name: 'kinds', generateBundle() { for (const k of KINDS) this.emitFile({ type: 'asset', fileName: `kinds/${mark}.${k}`, source: `${k} of ${mark}` }); } };
  await build({ configFile: 'vite.config.ts', logLevel: 'error', define: { __BUILT__: JSON.stringify(mark) }, build: { outDir: join(temp, mark), rollupOptions: { output: names('assets') } }, plugins: [kinds] });
  return join(temp, mark);
}
const filesOf = (dir) => readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(dir.length + 1).replaceAll('\\', '/'));

let faults = 0;
const check = (ok, words) => {
  if (!ok) faults += 1;
  console.log(`  ${ok ? 'ok   ' : 'FAULT'} ${words}`);
};

// What the page says of itself: its build, and whether every picture and sound is a real one.
const LOOK = `(() => { const d = window.dev, t = d.phaser.textures, a = d.phaser.cache.audio;
  const size = (k) => { const s = t.exists(k) && t.get(k).getSourceImage(); return s ? s.width * s.height : 0; };
  return { built: d.built, pictures: size('ground') > 1e5 && size('things') > 1e5 && t.get('things').frameTotal > 50, sounds: a.getKeys().length, errors: d.log.errorCount,
    kept: !!navigator.serviceWorker?.controller, gold: d.holder.me.gold, said: document.getElementById('note').hidden ? '' : document.getElementById('note').innerText }; })()`;

let browser;
let site;
/** Open the game as he does, by its icon: a new tab, until the game stands. Gives what it looks like, how long it took, how often it loaded. */
async function open(name, { url = site.url, ms = 40000, meanwhile } = {}) {
  const tab = await browser.open();
  const from = Date.now();
  site && (site.wrong.length = 0);
  await tab.go(`${url}?mute=1`);
  if (meanwhile) await meanwhile(tab);
  const up = await tab.until('window.dev?.ready()', ms);
  const took = (Date.now() - from) / 1000;
  await sleep(400);
  const look = up ? await tab.eval(LOOK) : { built: 'none', pictures: false, sounds: 0, said: await tab.eval('document.body.innerText').catch(() => '') };
  if (out) await tab.shot(join(out, `${name}.png`));
  return { ...look, tab, took, loads: tab.loads, wrong: site ? [...site.wrong] : [] };
}
const whole = (g) => g.pictures && g.sounds > 5 && g.errors === 0 && g.wrong.length === 0;
const words = (g) => `build ${g.built}, pictures ${g.pictures ? 'whole' : 'EMPTY'}, ${g.sounds} sounds, loaded ${g.loads} time(s), ${g.took.toFixed(1)} s${g.wrong.length ? `, answered with the page: ${g.wrong.slice(0, 3).join(' ')}` : ''}${g.errors ? `, ${g.errors} errors` : ''}`;
const KEPT = `(async () => { const r = await navigator.serviceWorker.getRegistration(); return !!r?.active; })()`;

/** The first visit, until the copy is kept, with a game begun in it. */
async function install(name) {
  const g = await open(name);
  check(whole(g) && !g.kept, `the first visit: ${words(g)}`);
  check(await g.tab.until(KEPT, 15000), 'it is kept on this device');
  await g.tab.eval(`for (const to of ['b1', 'b2', 'c2']) dev.holder.actNow({ type: 'move', player: 'local', to })`);
  const gold = await g.tab.eval('dev.holder.me.gold');
  return { ...g, gold };
}

const TESTS = {
  async update() {
    console.log('A publish: the installed copy opens as the new build, whole');
    site.dir = await publish('A');
    const first = await install('update-1-first');
    const errors = (await first.tab.send('Page.getInstallabilityErrors')).installabilityErrors;
    check(errors.length === 0, `the browser would install it${errors.length ? `: no, ${JSON.stringify(errors)}` : ''}`);
    const kept = await first.tab.eval(`(async () => { const all = []; for (const n of await caches.keys()) for (const r of await (await caches.open(n)).keys()) all.push(new URL(r.url).pathname); return all; })()`);
    const missing = filesOf(site.dir).filter((f) => f !== 'sw.js' && !kept.includes(`/${f}`));
    check(missing.length === 0, `all ${filesOf(site.dir).length - 1} files are in the offline copy, of the kinds ${[...new Set(kept.map((f) => f.split('.').pop()))].sort().join(' ')}${missing.length ? `; MISSING ${missing.join(' ')}` : ''}`);
    await first.tab.close();
    const again = await open('update-2-again');
    check(again.kept && whole(again) && again.loads === 1, `opened again, from its own copy: ${words(again)}`);
    await again.tab.close();
    site.dir = await publish('B');
    const now = await open('update-3-published');
    check(now.built === 'B' && whole(now) && now.loads === 2, `after the publish: ${words(now)}`);
    check(now.gold === first.gold, `his game came along: ${now.gold} gold`);
    await now.tab.close();
    const later = await open('update-4-later');
    check(later.built === 'B' && later.loads === 1, `and the time after that it does not load twice: ${words(later)}`);
    await later.tab.close();
  },

  async offline() {
    console.log('No network');
    site.dir = await publish('A');
    await (await install('offline-1-first')).tab.close();
    await site.down();
    await browser.restart();
    const none = await open('offline-2-none');
    check(whole(none) && none.took < 6, `the phone was off, and there is no network: ${words(none)}`);
    await none.tab.close();
    await site.up();
    site.never = /./;
    const deaf = await open('offline-3-no-answer');
    check(whole(deaf) && deaf.took < 9, `a network that never answers: ${words(deaf)}`);
    await deaf.tab.close();
    site.never = null;
  },

  async slow() {
    console.log('A new build that does not come down');
    site.dir = await publish('A');
    await (await install('slow-1-first')).tab.close();
    site.dir = await publish('B');
    site.never = /things|won_/;
    const tired = await open('slow-2-waited', { meanwhile: async (tab) => {
      check(await tab.until(`document.getElementById('note').innerText.includes('Getting the new version')`, 8000), 'it says that a new version is being fetched');
      if (out) await tab.shot(join(out, 'slow-2-waiting.png'));
    } });
    check(tired.built === 'A' && whole(tired) && tired.took < 27, `it stops waiting and plays the old one, whole: ${words(tired)}`);
    await tired.tab.close();
    const pressed = await open('slow-3-pressed', { meanwhile: async (tab) => {
      await tab.until(`document.querySelector('#note button')`, 9000);
      await tab.eval(`document.querySelector('#note button').click()`);
    } });
    check(pressed.built === 'A' && whole(pressed) && pressed.took < 10, `"Play the one I have" does so at once: ${words(pressed)}`);
    await pressed.tab.close();
    // The network is well again. What hung is cut, as a phone does when it changes networks.
    site.never = null;
    await site.down();
    await site.up();
    let got = await open('slow-4-well');
    if (got.built !== 'B') got = await open('slow-5-well');
    check(got.built === 'B' && whole(got), `the network is well again: ${words(got)}`);
    await got.tab.close();
  },

  async half() {
    console.log('Opened in the middle of a publish: the new pictures are not there yet, and the host answers with the page');
    site.dir = await publish('A');
    await (await install('half-1-first')).tab.close();
    site.dir = await publish('B');
    site.missing = /things-B/;
    const mid = await open('half-2-middle');
    check(mid.built === 'A' && mid.pictures && mid.errors === 0, `the half build is refused, the old one plays whole: ${words({ ...mid, wrong: [] })}`);
    await mid.tab.close();
    site.missing = null;
    const done = await open('half-3-done');
    check(done.built === 'B' && whole(done), `the publish is done: ${words(done)}`);
    await done.tab.close();
  },

  async gone() {
    console.log('A picture that is not there, and no copy to fall back on');
    site.dir = await publish('A');
    for (const [what, file] of [['a picture', /ground-/], ["a sheet's data", /things-.*json/]]) {
      site.missing = file;
      const g = await open(`gone-${what.split(' ')[1]}`, { ms: 4000 });
      check(g.said.includes('did not come'), `${what}: it says "${g.said.replace(/\s+/g, ' ').trim()}"`);
      await g.tab.close();
    }
    site.missing = /coins_/;
    const g = await open('gone-sound');
    check(g.pictures && g.said.includes('sounds did not come'), `a sound: it plays on, and says "${g.said.replace(/\s+/g, ' ').trim()}"`);
    await g.tab.close();
    site.missing = null;
  },

  async playing() {
    console.log('A publish while he plays, seen when he comes back to the game after ten minutes');
    site.dir = await publish('A');
    await (await install('playing-1-first')).tab.close();
    const g = await open('playing-2');
    site.dir = await publish('B');
    await g.tab.eval(`{ const now = Date.now; Date.now = () => now() + 11 * 60000; document.dispatchEvent(new Event('visibilitychange')); }`);
    check(await g.tab.until(`document.getElementById('note').innerText.includes('A new version is here')`, 8000), 'it says that a new version is here');
    if (out) await g.tab.shot(join(out, 'playing-3-note.png'));
    await sleep(1500);
    const still = await g.tab.eval(LOOK);
    check(still.built === 'A' && still.pictures && g.tab.loads === 1, 'and leaves him alone until he presses');
    await g.tab.eval(`document.querySelector('#note button').click()`);
    const taken = await g.tab.until(`window.dev?.built === 'B' && dev.ready()`, 9000);
    const now = taken && (await g.tab.eval(LOOK));
    check(taken && now.pictures && now.gold === g.gold && g.tab.loads === 2, `pressed: build ${now?.built}, his game with it`);
    await g.tab.close();
  },

  async endless() {
    console.log('A host that has something newer at every ask');
    site.dir = await publish('A');
    await (await install('endless-1-first')).tab.close();
    site.changes = true;
    const g = await open('endless-2');
    await sleep(6000);
    check(whole(g) && g.tab.loads === 2, `one reload and no more: loaded ${g.tab.loads} times in ${(g.took + 6.4).toFixed(0)} s`);
    await g.tab.eval('location.reload()').catch(() => undefined);
    await g.tab.until('window.dev?.ready()');
    await sleep(3000);
    check(g.tab.loads === 3, 'loaded again by hand within the minute: it does not reload itself');
    await g.tab.close();
    site.changes = false;
  },

  async net() {
    console.log('A game that is online only (data/app.json, "offline": false)');
    site.dir = await publish('A', { offline: false });
    await (await install('net-1-first')).tab.close();
    site.dir = await publish('B', { offline: false });
    const now = await open('net-2-published');
    check(now.built === 'B' && whole(now), `after a publish: ${words(now)}`);
    await now.tab.close();
    await site.down();
    const none = await open('net-3-none', { ms: 5000 });
    check(none.said.includes('needs the net'), `with no network it says so: "${none.said.replace(/\s+/g, ' ').trim()}"`);
    await none.tab.close();
    await site.up();
  },

  async folder() {
    console.log('In a folder of a site, as on GitHub Pages');
    const root = site;
    site = await startHost({ port: PORT + 1, dir: await publish('A'), folder: '/the-game/' });
    await (await install('folder-1-first')).tab.close();
    site.dir = await publish('B');
    const now = await open('folder-2-published');
    check(now.built === 'B' && whole(now) && now.loads === 2, `after a publish: ${words(now)}`);
    const { url, data } = await now.tab.send('Page.getAppManifest');
    const start = new URL(JSON.parse(data).start_url, url).href;
    check(start === site.url, `the icon opens ${start}`);
    await now.tab.close();
    await site.down();
    const none = await open('folder-3-none');
    check(whole(none), `with no network: ${words(none)}`);
    await none.tab.close();
    site = root;
  },

  async move() {
    console.log('A save goes from one address to another by its link');
    site.dir = await publish('A');
    const here = await install('move-1-from');
    await here.tab.eval(`dev.phaser.scene.getScene('play').scene.isActive()`);
    await here.tab.tap(336, 740);
    const link = await here.tab.until(`document.querySelector('.sheet textarea')?.value`, 4000);
    if (out) await here.tab.shot(join(out, 'move-2-board.png'));
    // The same server under another name is another address to the browser, with a store of its own.
    const there = await browser.open(String(link).replace('localhost', '127.0.0.1'));
    await there.until('window.dev?.ready()');
    await sleep(600);
    const look = await there.eval(LOOK);
    if (out) await there.shot(join(out, 'move-3-there.png'));
    check(look.gold === here.gold && look.said.includes('moved here'), `${look.gold} gold there, ${here.gold} here; it says "${look.said.replace(/\s+/g, ' ').trim()}"`);
    check((await there.eval('location.hash')) === '', 'the address is clean afterwards');
    await there.close();
    await here.tab.close();
  },
};

try {
  browser = await startBrowser();
  if (opt('url', '')) {
    const url = opt('url', '').replace(/[?#].*$/, '');
    const g = await open('online', { url });
    check(g.pictures && g.errors === 0, `${url}: ${words(g)}`);
    check(await g.tab.until(KEPT, 60000), 'it keeps itself for playing with no network');
  } else {
    const wanted = opt('only', Object.keys(TESTS).join(',')).split(',');
    for (const name of wanted) {
      if (!TESTS[name]) throw new Error(`no test "${name}"; there are ${Object.keys(TESTS).join(', ')}`);
      // Each on an address with nothing kept: a browser of its own would be cleaner and three seconds slower.
      site = await startHost({ port: PORT, dir: temp });
      await TESTS[name]();
      await site.down().catch(() => undefined);
      const blank = await browser.open();
      for (const origin of [`http://localhost:${PORT}`, `http://localhost:${PORT + 1}`, `http://127.0.0.1:${PORT}`]) await blank.send('Storage.clearDataForOrigin', { origin, storageTypes: 'all' });
      await blank.close();
    }
  }
} catch (e) {
  faults += 1;
  console.log(`  FAULT ${e.stack}`);
} finally {
  await browser?.close();
  rmSync(temp, { recursive: true, force: true });
}
console.log(faults ? `${faults} FAULT(S)` : 'all as it should be');
process.exit(faults ? 1 : 0);
