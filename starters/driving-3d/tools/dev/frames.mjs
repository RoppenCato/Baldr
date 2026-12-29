// What a picture costs on this computer, measured in a hidden browser: the answer to "it is laggy" before anything in
// the game is changed. The game must be served first (`npm run dev`; the built one, `npm run preview`, is the true one).
//
//   npm run frames                                        a town, 1920x1080, 20 seconds, W held and the gears up
//   npm run frames -- --size 3440x1440 --town gridby      another size, another town (range: the test ground)
//   npm run frames -- --drive fly:250                     through the town at 250 km/h, walls off (new parts built)
//   npm run frames -- --profile                           where the script's time goes, by function
//   npm run frames -- --no-card                           a browser drawing without the graphics card
//   npm run frames -- --no-jit                            a browser with its fast script engine off
//   npm run frames -- --slow 16                           the processor 16 times slower
//   npm run frames -- --browser edge --url https://...    another browser, the game where it is published
//
// It prints the pictures a second, the script's part of a picture, the game's own log (the level it chose, the graphics
// card, what it changed) and "hidden browsers left", which must be 0.
import { openBrowser, readArgs, sleep } from './browser.mjs';

const { flag, opt } = readArgs();
const size = opt('size', '1920x1080');
const seconds = Number(opt('seconds', '20'));
const drive = opt('drive', 'gears'); // 'gears' (W held, five shifts up) | 'idle' | 'fly:<km/h>'
const base = opt('url', 'http://localhost:5173/');
const url = base.includes('?') ? base : `${base}?mute=1&town=${opt('town', 'gridby')}${opt('q', '') ? `&q=${opt('q')}` : ''}`;
const slow = opt('slow', '');
const args = [];
if (flag('no-card')) args.push('--disable-gpu');
if (flag('no-jit')) args.push('--js-flags=--jitless');

const b = await openBrowser({ size, which: opt('browser', ''), args });
let bad = 0;
try {
  const town = await b.open(url);
  await sleep(2500);
  // Every picture: the time since the last one, and the time its script took. Flying moves the car west and back each
  // picture with the walls off, so new parts of the town are built as at speed.
  await b.ev(`(() => {
    window.__js = []; window.__gap = []; window.__fly = 0; window.__x0 = dev.car().x;
    let last = performance.now();
    const raf = window.requestAnimationFrame.bind(window);
    window.requestAnimationFrame = (cb) => raf((t) => {
      const gap = t - last; last = t; __gap.push(gap);
      if (__fly) { const c = dev.car(); if (Math.abs(c.x - __x0) > 2500) __fly = -__fly; dev.place(c.x - __fly * Math.min(0.1, gap / 1000), c.z, c.heading); }
      const a = performance.now(); cb(t); __js.push(performance.now() - a);
    });
    return 1;
  })()`);
  if (drive.startsWith('fly:')) await b.ev(`(() => { const w = dev.world(); const hit = w.collide; w.collide = (x, z, r) => ({ ...hit(x, z, r), hit: false, x, z }); window.__fly = ${Number(drive.slice(4)) / 3.6}; return 1; })()`);
  if (slow) await b.send('Emulation.setCPUThrottlingRate', { rate: Number(slow) });
  if (drive === 'gears') await b.key('keydown', 'KeyW');
  if (flag('profile')) {
    await b.send('Profiler.enable');
    await b.send('Profiler.setSamplingInterval', { interval: 250 });
    await b.send('Profiler.start');
  }
  const t0 = Date.now();
  for (let shifts = 0; Date.now() - t0 < seconds * 1000; ) {
    await sleep(1500);
    if (drive === 'gears' && shifts++ < 5) await b.tap('ShiftLeft');
  }
  const cpu = flag('profile') ? (await b.send('Profiler.stop')).result.profile : null;

  const js = await b.ev('__js');
  const gap = (await b.ev('__gap')).slice(3);
  const at = (list, p) => {
    const s = [...list].sort((x, y) => x - y);
    return Math.round(s[Math.min(s.length - 1, Math.floor(s.length * p))] * 10) / 10;
  };
  const row = (list) => `median ${at(list, 0.5)} ms, 95% ${at(list, 0.95)}, 99% ${at(list, 0.99)}, worst ${at(list, 1)}`;
  const total = gap.reduce((n, x) => n + x, 0);
  console.log(`${town}, ${size}, ${b.name}, ${drive}${args.length ? `, ${args.join(' ')}` : ''}${slow ? `, processor ${slow} times slower` : ''}`);
  console.log(`  ${gap.length} pictures in ${(total / 1000).toFixed(1)} s: ${Math.round((gap.length * 1000) / total)} a second`);
  console.log(`  between pictures: ${row(gap)}`);
  console.log(`  the script's part of a picture: ${row(js)}`);
  console.log(`  pictures whose script took over 25 ms: ${js.filter((x) => x > 25).length}, over 100: ${js.filter((x) => x > 100).length}`);
  console.log(String(await b.ev('dev.report()')).split('\n').slice(1).map((l) => `  ${l}`).join('\n'));
  if (cpu) {
    // The script's own time by function, in ms a picture.
    const self = new Map();
    const byId = new Map(cpu.nodes.map((n) => [n.id, n.callFrame]));
    cpu.samples.forEach((node, i) => {
      const f = byId.get(node);
      const name = `${f.functionName || '(anonymous)'} ${f.url.split('/').slice(-2).join('/').split('?')[0]}:${f.lineNumber}`;
      self.set(name, (self.get(name) || 0) + (cpu.timeDeltas[i] || 0) / 1000);
    });
    console.log('  where the time goes (own time, ms a picture):');
    for (const [name, ms] of [...self].sort((x, y) => y[1] - x[1]).slice(0, 25)) console.log(`    ${(ms / gap.length).toFixed(2).padStart(7)}  ${name}`);
  }
  if (b.errors.length) console.log(`  errors: ${b.errors.slice(0, 5).join(' | ').slice(0, 600)}`);
  bad = b.errors.length;
} catch (e) {
  console.error(e.message);
  bad = 1;
}
await b.close();
process.exit(bad ? 1 : 0);
