/* The bones: the clock, the keys and fingers, the log, the save, the song's join, and the idea's copy for a page off the disk. */
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..');
module.exports = function (ok) {
  const RULES = require('../src/rules.js'), Loop = require('../src/loop.js'), Input = require('../src/input.js'), Log = require('../src/log.js'), Save = require('../src/save.js'), Music = require('../src/music.js'), Sheets = require('../src/sheets.js'), Strips = require('../src/strips.js');
  global.performance = global.performance || { now: () => Date.now() };

  /* the same steps at any screen */
  const count = {}; for (const hz of [30, 60, 75, 144, 240]) { let n = 0, t = 1000; Loop.setup(() => { n++; }, () => {}, RULES); Loop.frame(t); n = 0; for (let i = 0; i < hz * 4; i++) { t += 1000 / hz; Loop.frame(t); } count[hz] = n; }
  ok('four seconds are the same steps at 30, 60, 75, 144 and 240 pictures a second', Object.values(count).every((n) => Math.abs(n - 4 * RULES.loop.hz) <= 1), count);
  let x = 0, was = 0; const seen = []; Loop.setup((dt) => { was = x; x += 90 * dt; }, () => {}, RULES); let t = 5; Loop.frame(t); for (let i = 0; i < 240; i++) { t += 1000 / 240; Loop.frame(t); seen.push(was + (x - was) * Loop.share); }
  const jumps = seen.slice(1).map((v, i) => v - seen[i]); ok('at 240 pictures a second he moves the same way in each picture, not in every second one', Math.max(...jumps) - Math.min(...jumps) < 0.02, [Math.min(...jumps), Math.max(...jumps)]);
  let n = 0; Loop.setup(() => { n++; }, () => {}, RULES); Loop.frame(1); Loop.frame(60001); ok('a page that slept a minute runs at most ' + RULES.loop.most + ' steps', n <= RULES.loop.most + 2, n);
  Loop.setup(() => { throw new Error('on purpose'); }, () => {}, RULES); const e0 = Log.count(); for (let i = 1; i < 9; i++) Loop.frame(i * 100); ok('a fault in a step is logged and the game goes on', Log.count() > e0 && Loop.frames === 8); ok('the same fault is written three times, not each picture', Log.errText().split('on purpose').length <= 4 && Log.errText().split('on purpose').length > 1);
  for (const [w, h] of [[1920, 1080], [3440, 1440], [915, 412], [1024, 1366], [5120, 1440]]) { const q = Loop.size(RULES.view, w, h); ok('at ' + w + ' x ' + h + ' the picture fits its window', q.w * q.s <= w + 0.01 && q.h * q.s <= h + 0.01 && q.w >= RULES.view.wMin && q.w <= RULES.view.wMax, q); if (w / h > 1.6 && w / h < 2.5) ok('and fills it', Math.abs(q.w * q.s - w) < 1 && Math.abs(q.h * q.s - h) < 1); }

  /* a press: exactly one step hears it, also when no step came while the key was down */
  Input.hands('arrows'); Input.key('KeyD', true); Input.key('KeyD', false); let heard = 0; Loop.setup(() => { if (Input.pressed('jump')) heard++; Input.endStep(); }, () => {}, RULES); Loop.frame(1); for (let i = 1; i < 100; i++) Loop.frame(1 + i * 2.1); ok('a press between two steps is heard once', heard === 1, heard);
  Input.key('KeyD', true); Input.key('KeyD', true); Input.endStep(); Input.key('KeyD', true); ok('a key that repeats while held is no new press', !Input.pressed('jump') && Input.held('jump')); Input.key('Space', true); Input.key('KeyD', false); ok('two keys on one action: it ends with the last', Input.held('jump')); Input.key('Space', false); ok('and then it ends', !Input.held('jump'));
  ok('Robin\'s keys: arrows, D jumps, A strikes', Input.BIND.arrows.jump[0] === 'KeyD' && Input.BIND.arrows.strike[0] === 'KeyA'); Input.hands('wasd'); Input.key('KeyD', true); ok('with W A S D the same key runs to the right', Input.held('right') && !Input.held('jump')); Input.key('KeyD', false); Input.hands('arrows');
  /* fingers */
  Input.endStep(); const B = Input.place(915, 412), J = B.find((b) => b.a === 'jump'), S = B.find((b) => b.a === 'strike'); ok('the buttons lie in the picture and not on each other', B.every((b) => b.x + b.r <= 915 && b.y + b.r <= 412 && b.r >= 28) && Math.hypot(J.x - S.x, J.y - S.y) >= J.r + S.r, B);
  Input.finger(1, 'down', 200, 300); ok('a thumb that lies still does not run', !Input.held('left') && !Input.held('right')); Input.finger(1, 'move', 230, 304); ok('the pad begins where the thumb lands', Input.held('right') && !Input.held('up')); Input.finger(1, 'move', 400, 304); Input.finger(1, 'move', 340, 304); ok('turning round is a short way, wherever the thumb has got to', Input.held('left') && !Input.held('right'));
  Input.finger(2, 'down', J.x, J.y); Input.finger(2, 'move', J.x, J.y); ok('he jumps while he runs', Input.pressed('jump') && Input.held('left')); Input.finger(2, 'move', S.x, S.y); ok('a finger slides from jump to strike', Input.held('strike') && !Input.held('jump')); Input.finger(2, 'up', S.x, S.y); ok('the button ends with its finger, the pad goes on', !Input.held('strike') && Input.held('left')); Input.finger(1, 'move', Input.pad.x, Input.pad.y - 40); ok('up on the pad climbs', Input.held('up')); Input.finger(1, 'up', 0, 0); ok('a finger lifted lets go of all it held', !['left', 'right', 'up', 'down'].some(Input.held)); Input.clear();

  /* the save */
  const box = {}, storage = { getItem: (k) => (k in box ? box[k] : null), setItem: (k, v) => { box[k] = v; } }; Save.setup({ storage: storage, key: 'a', version: 1 }); ok('no save is no fault', Save.read() === null); Save.write({ sound: false }); ok('what is saved comes back', Save.read().sound === false);
  Save.setup({ storage: storage, key: 'a', version: 2, migrate: { 2: (s) => Object.assign(s, { hands: 'arrows' }) } }); ok('an old save is mended', Save.read().hands === 'arrows'); box.a = '{broken'; ok('a broken one is left out', Save.read() === null); box.a = '{"v":9,"state":{}}'; ok('and one from a newer version too', Save.read() === null);

  ok('the song goes round where it was written to', Music.loopEnd({ frames: 44100, rate: 44100 }, 1.02) === 1 && Music.loopEnd({}, 3) === 3); const meta = { frames: 8, contact: 4 }; ok('a painted blow lands when the rules say', Sheets.through(meta, 0, 0.05, 0.3) === 0 && Sheets.through(meta, 0.05, 0.05, 0.3) === 4 && Sheets.through(meta, 9, 0.05, 0.3) === 7);
  for (const cam of [0, 13.7, 799.9, 5000, -350]) for (const share of [0.04, 0.35, 1.3]) { const o = Strips.offset(cam, share, 800); ok('a strip always covers the left edge', o <= 0 && o > -800, [cam, share, o]); }

  /* the page: every script there, the idea's copy the same as the idea */
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), files = fs.readdirSync(path.join(root, 'src')); for (const f of files) ok('index.html loads src/' + f, html.includes('src/' + f));
  const w = {}; new Function('window', fs.readFileSync(path.join(root, 'data', 'game.js'), 'utf8'))(w); ok('data/game.js is data/game.json as it stands (node tools/lay.mjs)', JSON.stringify(w.__IDEA) === JSON.stringify(JSON.parse(fs.readFileSync(path.join(root, 'data', 'game.json'), 'utf8'))));

  /* the sounds: each one a rule or the page asks for is in the pack */
  const pack = {}; new Function('window', fs.readFileSync(path.join(root, 'assets', 'sounds', 'game.js'), 'utf8'))(pack); const have = new Set(Object.keys(pack.__SFX.game.files).map((f) => f.replace(/_\d+$/, ''))), need = new Set(['jump', 'land', 'hurt', 'falls_dead', 'take', 'heal', 'open', 'won', 'hop', 'wall', 'round', 'empty', 'boar', 'wolf', 'raven', 'wind', 'leaves', 'warbler', 'blackbird', 'robin', 'grasshopper']);
  for (const W of Object.values(RULES.weapons)) { need.add(W.sound); need.add(W.hit); } for (const W of Object.values(require('../src/worlds.js').WORLDS)) need.add(W.step); for (const s of need) ok('the sound ' + s + ' is packed', have.has(s)); for (const s of have) ok(s + ' has its loudness', pack.__SFX.game.gain[s] > 0);
  for (const m of require('../src/idea.js').MUSIC) ok('the song ' + m + ' is there', fs.existsSync(path.join(root, 'assets', 'music', m + '.js')));
  return [...have].length + ' sounds';
};
