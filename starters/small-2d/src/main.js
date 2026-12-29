// Ties it together: the page, the loop, the screens. The rules of a way are stepped 120 times a second whatever the screen does; what is drawn lies
// between the last two steps, so it is smooth at any rate. A press with no step due pulls the next one forward: it is answered in its own frame.
// Address: ?mute=1 no sound, ?seed=3, ?level=2, ?play=top another way, ?bot=1 the bot plays, ?go=1 past the title, ?drive=1 a script steps it (window.dev).
import { WAYS } from './ways/index.js';
import { fill, said } from './idea.js';
import * as hands from './base/hands.js';
import * as sound from './base/sound.js';
import * as save from './base/save.js';
import { makeLook } from './look/look.js';
import { newScale } from './look/ink.js';
import * as hud from './look/hud.js';
import * as fx from './look/fx.js';
import { clamp } from './base/ease.js';

export const STEP = 1 / 120;
const cv = document.getElementById('game'), ctx = cv.getContext('2d', { alpha: false }), q = new URLSearchParams(location.search), drive = q.has('drive');
const view = { w: 360, h: 640, k: 1, top: 0, bottom: 0 };
let idea, way, L, scene, s, bot, best = {}, screen = 'title', since = 0, acc = 0, hold = 0, last = 0, areas = [], lost = 0, bump = 0, shown = {}, runs = 0, seed = 1, auto = q.has('bot'), time = 0, hurtEdge = 0, sum = null, log = [];

function size() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), w = window.innerWidth, h = window.innerHeight, k = Math.min(w, h) / 360, safe = getComputedStyle(document.documentElement);
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  Object.assign(view, { w: w / k, h: h / k, k: k * dpr, css: k, top: (parseFloat(safe.getPropertyValue('--top')) || 0) / k, bottom: (parseFloat(safe.getPropertyValue('--bottom')) || 0) / k });
  newScale(view.k); hands.fit(view); scene?.fit?.(view);
}
function begin(level = 0, keep = null) { // a new state of the rules
  s = way.make(idea, seed, level, keep, view); bot = way.bot(); fx.clear(); scene.start(s, L, idea); hold = 0; acc = 0; shown = {};
}
const one = () => idea.rounds === 'one', ahead = () => (one() && best.at < s.levels ? best.at : 0), part = (n) => `${way.LEVEL ?? 'Level'} ${n + 1}`; // rounds "one": a board after each; best.at: the one that waits
function open(name) { screen = name; fx.quiet.on = name === 'title'; since = 0; areas = []; hands.clear(); }
function play(from = 0) { runs++; if (runs > 1) seed = q.has('seed') ? +q.get('seed') : (seed * 7 + 13) % 9973; sum = { time: 0, score: 0 }; begin(from); open('play'); sound.play('go'); }
function press(id) {
  if (id === 'go') { play(q.has('level') ? +q.get('level') - 1 : ahead()); return; }
  if (id === 'next') play(ahead()); else if (id === 'again') play(one() ? s.level : 0); else if (id === 'on') { open('play'); sound.play('tap'); } else if (id === 'pause') { if (screen === 'play') { open('pause'); sound.play('tap'); } } else if (id === 'sound') { sound.turnOff(!sound.isOff()); best.off = sound.isOff(); save.write(best); sound.play('tap'); } else if (id === 'home') { begin(ahead()); open('title'); sound.play('tap'); }
}
function caught(p) { // the page's own buttons first
  for (const a of areas) if (p.x > a.x && p.x < a.x + a.w && p.y > a.y && p.y < a.y + a.h) { press(a.id); return true; }
  if (screen === 'title' && since > 0.15) { press('go'); return true; }
  return screen !== 'play';
}
function keys() { // keys on a screen that is not the game
  if (hands.isFresh('pause')) { press(screen === 'play' ? 'pause' : screen === 'pause' ? 'on' : ''); return hands.clear(); }
  if (screen === 'play') return;
  if (hands.isFresh('go') || hands.isFresh('a')) { if (screen === 'title') press('go'); else if (screen === 'pause') press('on'); else if (since > 0.6) press(sum.next ? 'next' : 'again'); } else if (hands.isFresh('again') && screen !== 'title') press('again');
  hands.used();
}
function step(real) { // one step of the rules; `real`: a person's hands, not the bot
  const h = real ? hands.wishes((p) => scene.toGame(p)) : bot(s, STEP), events = way.step(s, STEP, h);
  if (real) hands.used();
  for (const e of events) {
    log.push(e.e); if (log.length > 400) log.shift();
    if (e.hold) hold = Math.max(hold, e.hold);
    if (screen !== 'title') { if (e.sound) sound.play(e.sound, e); if (e.e === 'hurt') { lost = 1; hurtEdge = 1; } if (e.e === 'take') bump = 1; }
    scene.event(e, s);
  }
  if (s.over && screen === 'title') { seed++; begin(0); } else if (s.over && screen === 'play') finish();
}
function finish() {
  sum.time += s.t; sum.score = s.score ?? 0; const won = s.over === 'won', more = won && s.level + 1 < s.levels;
  if (more && !one()) { const keep = way.keep?.(s); begin(s.level + 1, keep); shown = {}; return; }
  const v = way.best?.(s, sum), id = v && (one() ? `${v.id} ${s.level + 1}` : v.id), had = best[id]; let better = !!v && (won || !!way.anyEnd) && (had === undefined || (v.less ? v.is < had : v.is > had));
  if (better) best[id] = v.is; if (one() && won) best.at = more ? s.level + 1 : 0; if (better || (one() && won)) save.write(best); if (one() && had === undefined) better = false; // the first try of a round is no record
  sum.next = more;
  sum.rows = way.rows?.(s, sum) ?? []; sum.better = better; open('end'); sound.play(s.over === 'won' ? 'win' : 'lose');
}
function frame(dt) {
  dt = Math.min(dt, 0.1); time += dt; since += dt; sound.tick(); sound.loop('place', screen === 'play' ? 0.55 : 0.4); sound.music('music', screen === 'play' ? 0.5 : 0.65); keys();
  const live = screen === 'play' || screen === 'title' || (screen === 'end' && s.over === 'won');
  if (live && screen !== 'end') {
    const real = screen === 'play' && !auto;
    if (hold > 0) hold -= dt; else { acc += dt; if (real && acc < STEP && hands.any() && acc > 0) { step(true); acc -= STEP; } let n = 0; while (acc >= STEP && hold <= 0 && n++ < 16) { step(real); acc -= STEP; if (s.t === 0) break; } if (acc > STEP * 2) acc = 0; }
  }
  if (screen !== 'pause') { fx.step(dt); scene.tick(dt, s, screen); }
  lost = Math.max(0, lost - dt * 2.2); bump = Math.max(0, bump - dt * 6); hurtEdge = Math.max(0, hurtEdge - dt * 2.6);
  draw(clamp(acc / STEP));
}
function draw(alpha) {
  ctx.setTransform(view.k, 0, 0, view.k, 0, 0); ctx.imageSmoothingQuality = 'high';
  scene.draw(ctx, view, s, hold > 0 ? 1 : alpha, screen);
  hud.edge(ctx, view, '#c0201c', hurtEdge * 0.34); areas = [];
  if (screen === 'title') { areas = board('title')(ctx, view, L, idea, { t: since, touch: hands.TOUCH.on || view.h > view.w, how: how(), best: one() ? (ahead() ? `${part(ahead())} is next` : '') : way.bestLine?.(best) }); return; }
  way.hud?.(ctx, view, s, L, { idea, hud, bump, lost, t: time, best, scene });
  if (hands.TOUCH.on && screen === 'play') hud.touch(ctx, view, L);
  if (screen === 'play') { areas.push(hud.corner(ctx, view, L, 'pause')); board('banner')(ctx, view, L, s.level > 0 || s.levels > 1 ? part(s.level) : idea.goal.say ?? '', s.t); if (s.levels > 1 && s.level === 0 && idea.goal.say) board('banner')(ctx, view, L, idea.goal.say, s.t - 1.7, 2.2); }
  if (screen === 'pause') areas = board('card')(ctx, view, L, { head: 'Paused', text: how(), keys: [['home', 'Title', true], ['sound', sound.isOff() ? 'Sound is off' : 'Sound is on', true], ['on', 'Play']], t: since });
  if (screen === 'end') areas = board('card')(ctx, view, L, { head: s.over === 'won' ? (sum.better ? 'Your best yet' : one() && s.levels > 1 ? `${part(s.level)} done` : 'Done') : 'Over', good: s.over === 'won', text: s.over === 'won' ? idea.goal.won ?? 'Well played.' : idea.goal.lost ?? 'Once more?', rows: sum.rows, keys: sum.next ? [['home', 'Title', true], ['again', 'Again', true], ['next', part(s.level + 1)]] : [['home', 'Title', true], ['again', 'Again']], t: since, s, sum });
}
const board = (name) => way[name] ?? hud[name]; // a way may bring its own title, card and banner; they get and give what those in look/hud.js do
const how = () => { const h = idea.how ?? way.how(idea); return typeof h === 'string' ? h : hands.TOUCH.on || view.h > view.w ? h.touch : h.keys; };
function load(raw, want) {
  idea = fill(raw, want); way = WAYS[idea.play]; L = makeLook(idea); L.props = idea.world.props?.length ? idea.world.props : L.block; document.title = idea.name; seed = +(q.get('seed') ?? idea.world.seed ?? 7);
  sum = null; save.setup(window, idea.name + ' ' + idea.play); best = save.read(); if (best.off) sound.turnOff(true);
  hands.setup(way.hands(idea)); scene = way.scene(); size(); begin(q.has('level') ? +q.get('level') - 1 : 0); open('title');
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', L.sky[0]);
}
async function start() {
  sound.init(window);
  const raw = window.PACK?.game ?? await (await fetch('data/game.json')).json();
  load(raw, q.get('play'));
  hands.bind(cv, (e) => ({ x: e.clientX / view.css, y: e.clientY / view.css }), sound.unlock, caught);
  window.addEventListener('resize', size);
  document.addEventListener('visibilitychange', () => { sound.rest(document.hidden); if (document.hidden && screen === 'play' && !auto && !drive) press('pause'); });
  if (q.has('go')) play(q.has('level') ? +q.get('level') - 1 : 0);
  window.dev = { ready: true, STEP, view, said, log, sound, hands, fx, load, draw, get idea() { return idea; }, get s() { return s; }, get screen() { return screen; }, get L() { return L; }, get way() { return way; }, get scene() { return scene; }, set auto(v) { auto = v; }, play, press, open,
    end(over = 'won') { if (screen !== 'play') press('go'); if (!one()) s.level = Math.max(s.level, s.levels - 1); s.over = over; finish(); draw(1); }, // straight to the last board, to look at it
    step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) frame(dt); return s.t; }, // frames of a sixtieth, drawn
    skip(sec) { const n = Math.round(sec / STEP); for (let i = 0; i < n && !s.over && screen !== 'end'; i++) { step(false); fx.step(STEP); scene.tick(STEP, s, screen); } draw(1); return s.over; } }; // the bot plays on without drawing
  if (drive) { frame(0); return; }
  const loop = (now) => { frame(last ? (now - last) / 1000 : 0); last = now; requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
start().catch((e) => { console.error(e); const el = document.getElementById('note'); if (el) { el.hidden = false; el.textContent = location.protocol === 'file:' ? 'Opened straight from the folder, a browser does not let this page read its own files. Double click Play.bat beside it; or make one page of it (node tools/lay.mjs) and open play.html' : `It could not start: ${e.message}`; } });
