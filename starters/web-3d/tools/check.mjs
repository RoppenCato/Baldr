// The real page, looked at by a browser nobody sees: npm run check
// What holds for any page (sizes, presses, menu, frames, faults, a whole game by the bot) is in tools/page.mjs; here stands only what the hero can do: the stick, a finger over the
// picture, a thumb on each button, W, and a view that stands still. Another verb: write those presses anew here, or leave `own` out. Any fault: it says so and ends with 1.
//
//   npm run check                              a wide screen (3440x1440), a phone upright (412x915) and lying (915x412)
//   npm run check -- --size 1920x1080          one size       --url http://localhost:5190   another address       --out C:/folder   where the pictures go
//   npm run check -- --idea path/to/idea.json  that idea instead of data/game.json (which is put back afterwards)
//   npm run check -- --quick                   without the game to its end
// It uses the running dev server, or starts one of its own and stops it. Without a graphics card the times are worth nothing; the faults still are.
import { sleep } from './browser.mjs';
import { checkPage } from './page.mjs';

/** A thumb's button, and how one sees in the rules that it was heard. */
const HEARD = [['strike', '!!dev.G.hero.act'], ['guard', 'dev.G.hero.guard > 0'], ['jump', '!dev.G.hero.ground'], ['dodge', '!!dev.G.hero.dash'],
  ['sneak', 'dev.G.hero.sneaks']];

async function hero({ b, say, list, size }) {
  const place = () => b.ev('dev.G.hero.p.slice()'), went = async (from) => { const to = await place(); return Math.hypot(to[0] - from[0], to[2] - from[2]); };
  if (!b.phone) {
    const from = await place(); await b.key('keydown', 'KeyW'); await sleep(900); await b.key('keyup', 'KeyW'); const far = await went(from);
    say(far > 1.5, `W: he went ${far.toFixed(1)} m in 0.9 s`); await sleep(500);
    const still = await b.ev(`(async () => { const a = [dev.eye.yaw, dev.eye.pitch]; await new Promise((r) => setTimeout(r, 400));
      return Math.abs(dev.eye.yaw - a[0]) + Math.abs(dev.eye.pitch - a[1]); })()`); say(still === 0, 'the view stands still while nobody turns it');
    return;
  }
  const [w, h] = size.split('x').map(Number), from = await place();
  await b.finger('touchStart', [[w * 0.2, h * 0.75]]); await b.finger('touchMove', [[w * 0.2, h * 0.75 - 40]]); await sleep(900); await b.finger('touchEnd');
  const far = await went(from); say(far > 1.5, `the stick: he went ${far.toFixed(1)} m in 0.9 s`);
  const yaw = await b.ev('dev.eye.yaw'); await b.finger('touchStart', [[w * 0.6, h * 0.3]]); await b.finger('touchMove', [[w * 0.6 + 60, h * 0.3]]);
  await sleep(120); await b.finger('touchEnd');
  say(Math.abs((await b.ev('dev.eye.yaw')) - yaw) > 0.1, 'a finger over the picture turns the view');
  for (const [k, sees] of HEARD) {
    const q = list.find((e) => e.name === k); if (!q) continue; await sleep(650); await b.finger('touchStart', [[q.x, q.y]]);
    let did = false; for (let i = 0; i < 12 && !did; i++) { await sleep(25); did = await b.ev(sees); } await b.finger('touchEnd'); say(did === true, `a thumb on "${k}"`);
    if (k === 'sneak') { await b.finger('touchStart', [[q.x, q.y]]); await b.finger('touchEnd'); }
  }
}
await checkPage({ own: hero });
