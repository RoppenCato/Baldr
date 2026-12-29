#!/usr/bin/env node
// Plays the built game with real touches at a phone's size, in a browser nobody sees, and takes pictures to be looked at at full size.
//
//   npm run play -- --out C:/folder                             the build in dist/ (npm run build first)
//   npm run play -- --out C:/folder --url http://localhost:5173/   a game that is running
import { existsSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { sleep, startBrowser } from './browser.mjs';
import { startHost } from './host.mjs';

const args = process.argv.slice(2);
const opt = (name, other) => (args.includes(`--${name}`) ? args[args.indexOf(`--${name}`) + 1] : other);
const out = resolve(opt('out', 'pictures'));
mkdirSync(out, { recursive: true });
const dist = resolve(import.meta.dirname, '..', '..', 'dist');
if (!opt('url', '') && !existsSync(join(dist, 'index.html'))) throw new Error('no dist/: npm run build first');
const site = opt('url', '') ? null : await startHost({ port: Number(opt('port', 4195)), dir: dist });
const url = opt('url', site?.url);

let faults = 0;
const check = (ok, words) => {
  if (!ok) faults += 1;
  console.log(`  ${ok ? 'ok   ' : 'FAULT'} ${words}`);
};
const browser = await startBrowser();
try {
  const tab = await browser.open(`${url}?mute=1&seed=tide`);
  check(await tab.until('window.dev?.ready()', 30000), 'the game stands');
  await sleep(400);
  await tab.shot(join(out, '1-board.png'));

  // The board, by its squares' middles (scenes/PlayScene.ts), until it is won: round the edge, then again.
  const at = (id) => ({ x: 88 + 118 * (id.charCodeAt(0) - 97), y: 288 + 118 * (Number(id[1]) - 1) });
  await tab.tap(at('c3').x, at('c3').y);
  check((await tab.eval('dev.holder.me.space')) === 'a1' && (await tab.eval('dev.sounds.played.no')) === 1, 'a square that is not beside him: refused, with a sound');
  const round = ['b1', 'c1', 'c2', 'c3', 'b3', 'a3', 'a2', 'a1'];
  for (let i = 0; i < 60 && !(await tab.eval('dev.holder.state.won')); i++) {
    const { x, y } = at(round[i % 8]);
    await tab.tap(x, y);
    if (i === 2) {
      await sleep(230);
      await tab.shot(join(out, '2-found.png'));
    }
    await sleep(120);
  }
  await sleep(700);
  await tab.shot(join(out, '3-won.png'));
  check(await tab.eval('dev.holder.state.won'), `won by touch: ${await tab.eval('dev.holder.me.gold')} in ${await tab.eval('dev.holder.state.moves')} steps`);

  // The practice yard: two thumbs at once.
  await tab.tap(206, 740);
  const yard = `dev.phaser.scene.getScene('thumbs')`;
  check(await tab.until(`dev.phaser.scene.isActive('thumbs')`, 3000), 'the practice yard opens');
  const where = async () => JSON.parse(await tab.eval(`JSON.stringify([${yard}.hero.x, ${yard}.hero.y, ${yard}.thumbs.pad.x, ${yard}.thumbs.pad.y])`));
  const [x0, y0] = await where();
  const thumb = { x: 100, y: 760, id: 1 };
  await tab.touch('touchStart', [thumb]);
  for (let i = 0; i < 8; i++) {
    thumb.y -= 8;
    await tab.touch('touchMove', [thumb]);
    await sleep(16);
  }
  await sleep(350);
  const [, y1, , py] = await where();
  check(y1 < y0 - 60 && py < -0.95, `the left thumb slides up: he goes up ${(y0 - y1).toFixed(0)} units`);
  await tab.shot(join(out, '4-yard.png'));
  // The right thumb hits while the left one steers; its lift does not let the left one go.
  const other = { x: 338, y: 756, id: 2 };
  await tab.touch('touchStart', [thumb, other]);
  await sleep(50);
  await tab.touch('touchEnd', [other]);
  await sleep(100);
  check((await where())[3] < -0.95 && (await tab.eval('dev.sounds.played.swing')) === 1, 'the right thumb hits meanwhile, and the left one still steers');
  // From up to right without lifting, far past the pad and over a button.
  for (let i = 0; i < 12; i++) {
    thumb.x += 20;
    thumb.y += 4;
    await tab.touch('touchMove', [thumb]);
    await sleep(16);
  }
  check((await where())[2] > 0.9, 'it slides on to the right without lifting, over a button, and he goes right');
  await tab.touch('touchEnd', []);
  await sleep(60);
  const [x2] = await where();
  await sleep(200);
  check((await where())[0] === x2 && x2 > x0, 'the thumb lifts: he stands at once');

  // The tell and the guard: beside the crab, once held and once tapped at its tell, once not at all.
  const told = () => tab.until(`${yard}.tell.on(${yard}.time.now) && ${yard}.tell.share(${yard}.time.now) < 0.2`, 6000);
  const count = async () => JSON.parse(await tab.eval(`JSON.stringify(${yard}.count)`));
  await tab.eval(`${yard}.hero.setPosition(206, 410); 1`);
  await told();
  let was = await count();
  const guard = { x: 236, y: 812, id: 3 };
  await tab.touch('touchStart', [guard]);
  await sleep(300);
  // The thumb wobbles off the button: it still holds.
  await tab.touch('touchMove', [{ ...guard, x: 150 }]);
  await sleep(300);
  await tab.shot(join(out, '5-tell.png'));
  await sleep(500);
  check((await count()).blocked === was.blocked + 1, 'a guard held, the thumb slid off the button: the blow is stopped');
  await tab.touch('touchEnd', []);
  await told();
  was = await count();
  await sleep(600);
  await tab.tap(guard.x, guard.y, 50);
  await sleep(450);
  check((await count()).blocked === was.blocked + 1, 'a guard tapped a quarter of a second before the blow: stopped');
  await told();
  was = await count();
  await tab.tap(guard.x, guard.y, 50);
  await sleep(1100);
  check((await count()).hurt === was.hurt + 1, 'tapped too early: it hurts');
  // Two presses close together: the second comes while he swings, a little early.
  await tab.eval('dev.sounds.played.swing = 0');
  await tab.tap(338, 756, 30);
  await sleep(250);
  await tab.tap(338, 756, 30);
  await sleep(500);
  check((await tab.eval('dev.sounds.played.swing')) === 2, 'a press a little too early is kept, and becomes a second swing');
  await tab.tap(62, 36);
  check(await tab.until(`dev.phaser.scene.isActive('play')`, 3000), 'and back to the board');
  await sleep(200);
  check((await tab.eval('dev.log.errorCount')) === 0 && tab.errors.length === 0, `no errors${tab.errors.length ? `: ${tab.errors.slice(0, 3).join(' | ')}` : ''}`);
  await tab.close();

  // Time by hand: exact however slow the page is.
  const slow = await browser.open(`${url}?mute=1&seed=tide&drive=1`);
  await slow.until('window.dev?.ready()', 30000);
  await sleep(300);
  await slow.eval(`dev.phaser.scene.getScene('play').scene.start('thumbs'); dev.step(1)`);
  const still = await slow.eval(`${yard}.time.now`);
  await sleep(500);
  check((await slow.eval(`${yard}.time.now`)) === still, '?drive=1: time stands still by itself');
  const ran = await slow.eval(`(() => { const a = ${yard}.time.now; dev.step(120); return ${yard}.time.now - a; })()`);
  check(Math.abs(ran - 2000) < 20, `dev.step(120) is two seconds: ${ran.toFixed(0)} ms`);
  await slow.close();
} catch (e) {
  faults += 1;
  console.log(`  FAULT ${e.stack}`);
} finally {
  await browser.close();
  await site?.down();
}
console.log(`${faults ? `${faults} FAULT(S)` : 'all as it should be'}; pictures in ${out}: look at them at full size`);
process.exit(faults ? 1 : 0);
