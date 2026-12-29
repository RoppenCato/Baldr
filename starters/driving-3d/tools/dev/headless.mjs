// The game's own loop, run in a browser nobody sees. The preview pane does not run frames while it is hidden, and
// `dev.step` draws one picture at a time: neither shows a judder, a slow frame or a button that does nothing. This
// opens the game, presses what it is told to, holds keys for a few seconds of real frames, and prints the frame times,
// the car, and every error; `--shot` saves a picture of what it drew.
//
//   npm run dev                                  in one terminal (the game on its port)
//   npm run headless                             in another: a phone's screen, W held for 5 seconds
//   npm run headless -- --size 1920x1080 --keys KeyW,KeyD --seconds 8 --shot shot.png
//   npm run headless -- --press "#rangeBtn"      a real press where the button stands: does it get it?
//   npm run headless -- --url "http://localhost:5173/?mute=1&town=range" --eval "dev.sky(20.2)" --shot dusk.png
//
// --keys     held the whole time (their `code`: KeyW, KeyA, KeyS, KeyD, Space, ArrowUp …); none: --keys ""
// --tap      pressed once, a second after the start (a gear up: ShiftLeft)
// --press    buttons pressed one after the other before the driving (selectors, with ; between)
// --eval     a script run in the page before the driving (window.dev, src/main.js); its worth is printed
// --browser  chrome, edge, or a path
import { openBrowser, readArgs, sleep } from './browser.mjs';

const { opt } = readArgs();
const url = opt('url', 'http://localhost:5173/?mute=1');
const keys = opt('keys', process.argv.includes('--keys') ? '' : 'KeyW').split(',').filter(Boolean);
const tap = opt('tap', '');
const seconds = Number(opt('seconds', 5));
const shot = opt('shot', '');
const size = opt('size', '412x915');

let bad = 0;
const b = await openBrowser({ size, which: opt('browser', '') });
try {
  const town = await b.open(url);
  if (opt('eval', '')) console.log(`eval ${JSON.stringify(await b.ev(opt('eval', '')))}`);
  for (const sel of opt('press', '').split(';').filter(Boolean)) {
    const r = await b.press(sel.trim());
    if (!r.ok) bad++;
    console.log(`press ${r.words}`);
    await sleep(500);
  }
  const before = await b.ev('dev.car()');
  for (const k of keys) await b.key('keydown', k);
  if (tap) {
    await sleep(1000);
    await b.tap(tap);
  }
  await sleep(Math.max(0, seconds * 1000 - (tap ? 1000 : 0)));
  const after = await b.ev('dev.car()');
  console.log(`town ${town}, ${size}${b.phone ? ' (a phone)' : ''}, ${seconds} s with ${keys.join(' + ') || 'no key'}${tap ? `, ${tap} tapped` : ''}`);
  console.log(`frames ${JSON.stringify(await b.ev('dev.frames()'))} on ${await b.ev(`(dev.report().match(/Graphics: (.*)/) || [])[1] || ''`)}`);
  console.log(`the car went ${Math.hypot(after.x - before.x, after.z - before.z).toFixed(1)} m and is at ${(after.speed * 3.6).toFixed(0)} km/h`);
  if (shot) {
    await b.shot(shot);
    console.log(`picture ${shot}`);
  }
  for (const k of keys) await b.key('keyup', k);
  console.log(`errors ${b.errors.length}${b.errors.length ? `: ${JSON.stringify(b.errors.slice(0, 5))}` : ''}`);
  bad += b.errors.length;
} catch (e) {
  console.error(e.message);
  bad = 1;
}
await b.close();
process.exit(bad ? 1 : 0);
