// The page: the idea is read (data/game.json), the game made of it (src/rules, which know nothing of a picture), drawn (src/view), heard (src/snd.js) and played (src/ui).
// The rules go in even steps of 1/60 s; the picture is drawn between the last two of them, so that it glides on a screen of any speed.
//
//   ?drive=1   nothing runs by itself: dev.step(n, hands) in the console goes n steps and draws once (for a browser nobody sees)      ?bot=1  the game plays itself
//   ?mute=1 silent   ?q=high|medium|low   ?fps=1 frame times   ?seed=n another land   ?view=eyes|above   ?hour=20   ?pose=cut1 the hero does one stroke over and over   ?fresh=1 forgets the save
import './ui/style.css';
import * as THREE from 'three';
import idea from '../data/game.json';
import { readSpec } from './rules/spec.js';
import { makeLand } from './rules/land.js';
import { NO_HANDS, STEP, makeGame, step } from './rules/game.js';
import { makeFoe } from './rules/foes.js';
import { pack, unpack } from './rules/save.js';
import { makeBot } from './rules/bot.js';
import { WEAPONS } from './data/weapons.js';
import { QUALITY, createAutoQuality, guess, lower, smaller, softwareGraphics } from './view/quality.js';
import { makeRenderer, makeScene } from './view/scene.js';
import { loadModels, putModels } from './view/models.js';
import { Cast, loadCast } from './view/cast.js';
import { Fx } from './view/fx.js';
import { EYE, Eye } from './view/eye.js';
import { Snd } from './snd.js';
import { Hud } from './ui/hud.js';
import { Boards } from './ui/boards.js';
import { Hands } from './ui/hands.js';
import { Touch } from './ui/touch.js';
import { ICONS } from './ui/icons.js';
import { startReports } from './report.js';
import { keepCopy, newerBuild } from './update.js';

const BUILT = typeof __BUILT__ === 'undefined' ? 'dev' : __BUILT__;      // when this build was made (vite.config.js); a report says it
const ask = new URLSearchParams(location.search), has = (k) => ask.has(k) && ask.get(k) !== '0', drive = has('drive'), $ = (s) => document.querySelector(s),
  box = $('#game'), canvas = $('#view');
const errors = []; addEventListener('error', (e) => errors.push(`${e.message} ${(e.filename || '').split('/').pop()}:${e.lineno}`));
addEventListener('unhandledrejection', (e) => errors.push(String(e.reason?.stack || e.reason)));
const { spec, notes } = readSpec({
  ...idea, ...(has('view') ? { view: ask.get('view') } : {}),
  world: { ...idea.world, ...(has('seed') ? { seed: Number(ask.get('seed')) } : {}), ...(ask.has('hour') ? { hour: Number(ask.get('hour')) } : {}) }
});
if (notes.length) console.info(`data/game.json:\n  ${notes.join('\n  ')}`); document.title = spec.name;
const shoots = !!WEAPONS[spec.hero.weapon].shoots, slug = spec.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// ---- what is kept on this device: the choices, and the game in the middle ----
const store = {
  read(k) { try { return JSON.parse(localStorage.getItem(`${slug}.${k}`)); } catch { return null; } },
  write(k, v) {
    try { if (v === null) localStorage.removeItem(`${slug}.${k}`); else localStorage.setItem(`${slug}.${k}`, JSON.stringify(v)); } catch { /* no room, or a private window: the game goes on without */ }
  }
};
const set = { level: 'auto', view: spec.view, sound: 0.8, music: 0.5, turn: 1, ...store.read('choices') }; if (has('q')) set.level = ask.get('q');
if (has('view') || spec.view === 'above' || set.view === 'above') set.view = spec.view; if (set.view === 'behind' || set.view === 'eyes') spec.view = set.view;
const keep = !drive && !has('bot'); if (has('fresh')) store.write('save', null);

let G, S, cast, fx, land, gl, level, scale = 1, playing = false, begun = false, acc = 0, last = 0, bot = null, sinceSave = 0, endIn = 0, pose = null, files,
  models = {}, reports = null, count = 0;
const at = new THREE.Vector3(), seen = { x: 0, y: 0, z: 0, q: null }, eye = new Eye(new THREE.PerspectiveCamera(), spec.view), auto = createAutoQuality(),
  times = [], touch = new Touch({ root: $('#touch'), canvas, eye, spec, bow: spec.hero.weapon === 'bow' }), hud = new Hud($('#hud'), spec, { shoots });
eye.shoots = shoots;
const snd = new Snd(spec, { mute: has('mute') || drive, volume: ask.has('vol') ? Number(ask.get('vol')) : set.sound, music: set.music });
const boards = new Boards($('#boards'), spec, {
  set: { get: (k) => set[k], put: choose }, on: {
    tap: () => { snd.wake(); snd.play('tap'); }, play, go, kind: () => hands.kind, reports: null, full: () => {
      if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
    }
  }
});
const hands = new Hands({
  canvas, eye, spec, touch, on: {
    menu, kind: (k) => { box.dataset.hands = k; }, view: () => choose('view', set.view === 'eyes' ? 'behind' : 'eyes'), yes: () => boards.open && boards.yes()
  }
});
box.dataset.hands = hands.kind; hands.speed = touch.speed = set.turn; $('#open').innerHTML = ICONS.menu; $('#open').addEventListener('click', () => menu());

function choose(k, v) {
  if (k === 'view' && (spec.view === 'above' || set.view === v)) return; set[k] = v; store.write('choices', set);
  if (k === 'level') { auto.reset(); scale = 1; picture(v === 'auto' ? guess(device()) : v); }
  if (k === 'sound' || k === 'music') { snd.wake(); snd.volume(set.sound, set.music); } if (k === 'turn') hands.speed = touch.speed = v;
  if (k === 'view') {
    spec.view = eye.view = v; hud.was = {}; hud.at.cross.hidden = !(shoots || v === 'eyes'); cast.drop();
    S.scene.add((cast = new Cast(files, spec, S.q)).group); eye.snap();
  }
}
const device = () => {
  let name = '';
  try {
    const g = gl.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); name = x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : '';
  } catch { /* it does not say */ }
  return { touch: touch.is, cores: navigator.hardwareConcurrency, software: softwareGraphics(name), name };
};

/** The picture at one of its three levels: made new when the level changes, the game goes on in it. */
function picture(name) {
  const want = QUALITY[name] ? name : 'medium'; if (S && want === level) { fit(); return; } level = want; if (S) { fx.drop(); cast.drop(); S.dispose(); }
  S = makeScene(gl, land, spec, level); gl.shadowMap.enabled = S.q.shadows; eye.cam = S.cam; seen.q = S.cam.quaternion;
  while (!S.ready(40)) { /* the clouds, whole */ } cast = new Cast(files, spec, S.q); fx = new Fx(spec, S.q, land);
  S.scene.add(cast.group, fx.group, putModels(models, land, spec, S.q)); fit();
}
const fit = () => S?.size(innerWidth, innerHeight, scale);
addEventListener('resize', fit);

function play(kept) {
  const old = kept ? unpack(spec, store.read('save'), { land }) : null; if (!old) store.write('save', null); const again = begun;
  G = old || makeGame(spec, { land }); begun = true; endIn = 0; acc = 0; hud.lag = 1; hands.sneaks = false;
  if (again) { cast.drop(); S.scene.add((cast = new Cast(files, spec, S.q)).group); fx.drop(); S.scene.add((fx = new Fx(spec, S.q, land)).group); }
  eye.yaw = G.hero.yaw; eye.pitch = EYE.begins; eye.snap(); snd.wake(); go(); hud.tell(spec.goal.say); if (touch.is) navigator.wakeLock?.request('screen').catch(() => {});
}
function go() {
  boards.shut(); playing = true; box.dataset.on = '1'; hands.set(true); last = performance.now();
  if (hands.kind === 'keys' && eye.view !== 'above' && !drive && !has('bot')) hands.lock();
}
function stop() { playing = false; hands.set(false); save(); }
function menu(note) {
  if (!begun || drive) return; if (boards.open === 'menu') { go(); return; } if (boards.open) return; stop();
  boards.show('menu', typeof note === 'string' ? note : '');
}
function save() { if (keep && G && begun && G.goal.state === 'on' && !G.hero.dead) store.write('save', pack(G)); }

/** One step of the rules with what the hands ask for, and what came of it told to all who show it. */
function one(I) {
  step(G, I, STEP); const E = G.events.splice(0); if (!E.length) return; cast.see(E, G); fx.see(E, G); hud.see(E, G); snd.see(E, G);
  for (const e of E) {
    if (e.k === 'won' || e.k === 'lost') { endIn = e.k === 'won' ? 1.5 : 0.8; store.write('save', null); }
    if (e.k === 'ouch' && hands.kind === 'touch') navigator.vibrate?.(e.d > 12 ? 40 : 22);
    if (e.k === 'parry' && hands.kind === 'touch') navigator.vibrate?.(18);
  }
}
/** One picture; a: how far it is between the last two steps. */
function draw(dt, a, show = true) {
  if (pose) {
    const h = G.hero; pose.t += dt; if (pose.t > pose.dur + 0.5) pose.t = 0;
    h.act = pose.t < pose.dur ? { name: pose.name, kind: 'cut', t: pose.t, dur: pose.dur, hit: 0, done: true, free: true } : null;
  }
  cast.hide = eye.hides; cast.tick(playing || !begun || pose ? dt : 0, G, a, S.cam.position); at.set(...cast.at);
  eye.tick(Math.max(dt, 1e-4), G, cast.at, innerWidth / innerHeight); S.cam.updateMatrixWorld(); const p = S.cam.position; seen.x = p.x; seen.y = p.y;
  seen.z = p.z;
  fx.tick(playing ? dt : 0, G, cast, a, seen); hud.tick(playing ? dt : 0, G, S.cam, eye, a); snd.tick(dt, G, eye, cast.hero.th); S.hour(G.hour);
  if (show) S.draw(dt, at); else S.trees.tick(S.cam);
}

function frame(now) {
  requestAnimationFrame(frame); const ms = Math.max(0, now - last); last = now; if (!S || document.hidden) return; const dt = Math.min(ms / 1000, 0.1);
  hands.frame(dt); times.push(ms); if (times.length > 400) times.shift();
  if (playing && !pose) {
    acc += dt; let n = 0; while (acc >= STEP && n++ < 7) { one(bot ? bot(G, STEP) : hands.read(G)); acc -= STEP; } if (acc > STEP) acc = 0;
    if (bot) { eye.yaw += Math.atan2(Math.sin(G.hero.yaw - eye.yaw), Math.cos(G.hero.yaw - eye.yaw)) * Math.min(1, dt * 2.2); }
    if (endIn > 0 && (endIn -= dt) <= 0 && !boards.open) { hands.set(false); boards.show('end', G); } if ((sinceSave += dt) > 5) { sinceSave = 0; save(); }
    if (set.level === 'auto' && !has('q')) {
      const w = auto.frame(ms);
      if (w) {
        const was = `${level} ${scale}`;
        if (w === 'far') { scale = 0.65; picture('low'); } else if (level !== 'low') picture(lower(level)); else scale = smaller(scale); fit();
        console.info(`the picture is made lighter: ${was} to ${level} ${scale} (${Math.round(auto.last)} ms a picture)`); last = performance.now();
      }
    }
  }
  draw(dt, playing ? acc / STEP : 1);
  if (has('fps') && ++count % 20 === 0) {
    const f = dev.frames(); $('#frames').hidden = false;
    $('#frames').textContent =
      `${f.fps} a second   middle ${f.middle} ms   worst ${f.worst} ms\n${f.calls} calls   ${f.triangles} triangles   ${level} ${scale}`;
  }
}

/** For tests, for a browser nobody sees, and for the console. */
const dev = window.dev = {
  get G() { return G; }, get S() { return S; }, get eye() { return eye; }, get hands() { return hands; }, get cast() { return cast; }, errors, spec, notes,
    play, menu, choose, THREE, ready: false, built: BUILT,
  /** n steps with these hands (what is left out stands as in NO_HANDS; the view is the eye's own), one picture at the end. */
  step(n = 1, I = {}) {
    const press = I.press || {};
    for (let k = 0; k < n; k++) {
      one(bot ? bot(G, STEP) : { ...NO_HANDS, yaw: eye.yaw, pitch: eye.pitch, ...(shoots ? { aim: eye.aim(G) } : {}), ...I, press: k ? {} : press });
      if (bot) eye.yaw = G.hero.yaw; if (endIn > 0 && (endIn -= STEP) <= 0 && !boards.open) boards.show('end', G); draw(STEP, 1, k === n - 1);
    }
    return dev.told();
  },
  told() {
    const h = G.hero;
    return {
      t: +G.t.toFixed(2), p: h.p.map((v) => +v.toFixed(2)), yaw: +h.yaw.toFixed(2), hp: Math.round(h.hp), breath: Math.round(h.breath), have: G.goal.have,
      ...(G.thing ? { thing: Math.round(G.thing.hp) } : {}),
      state: G.goal.state, foes: G.foes.map((f) => `${f.name} ${f.st} ${Math.round(f.hp)}`), errors: errors.length
    };
  },
  place(x, z, yaw = null) {
    const h = G.hero; h.p = [x, land.floor(x, z, 1e9), z]; h.q = h.p.slice(); h.v = [0, 0, 0]; if (yaw !== null) h.yaw = h.yawWas = eye.yaw = yaw; eye.snap();
    return h.p;
  },
  /** Nobody there but those put here: dev.alone(); dev.foe('Wolf', 3, 0.4) sets one of the idea's foes 3 m before him, 0.4 radians to his left. wait: seconds until he may strike. */
  alone() { for (const r of G.rows) r.due = r.due.map(() => 1e9); G.foes = []; }, foe(name, far = 3, aside = 0, wait = 0) {
    const row = spec.foes.find((f) => f.name === name || f.body === name) || spec.foes[0], h = G.hero, a = h.yaw + aside,
      f = makeFoe(G, row, [h.p[0] + Math.sin(a) * far, h.p[2] + Math.cos(a) * far]); f.yaw = f.yawWas = a + Math.PI; f.aware = true; f.st = 'come';
    f.wait = wait; G.foes.push(f); return f;
  },
  look(yaw, pitch = eye.pitch) { eye.yaw = yaw; eye.pitch = pitch; }, bot(skill = 0.8) { bot = skill === null ? null : makeBot({ seed: 3, skill }); },
    level: (l) => { set.level = l; scale = 1; picture(l); }, pose(name, dur = 0.9) { pose = name ? { name, t: 0, dur } : null; if (!pose) G.hero.act = null; },
  frames() {
    const s = times.slice(-240).sort((x, y) => x - y), i = gl.info.render; if (!s.length) return {}; const m = s[s.length >> 1];
    return {
      n: s.length, middle: +m.toFixed(1), slow: +s[Math.floor(s.length * 0.98)].toFixed(1), worst: +s[s.length - 1].toFixed(1),
      fps: Math.round(1000 / (s.reduce((p, q) => p + q, 0) / s.length)), calls: i.calls, triangles: i.triangles, level, scale, card: device().name
    };
  },
};

async function begin() {
  boards.show('wait', 'The land is being made'); if (has('fps')) $('#frames').hidden = false;
  if (await newerBuild((t) => boards.show('wait', t))) return;
  const beat = () => new Promise((r) => (document.hidden || drive ? setTimeout(r, 0) : requestAnimationFrame(r)));
  land = makeLand(spec.world.W, spec.world.seed); G = makeGame(spec, { land }); boards.load(0.2); files = await loadCast(spec);
  models = await loadModels(spec); boards.load(0.65); await beat();
  const first = set.level === 'auto' ? null : set.level; gl = makeRenderer(canvas, QUALITY[first || (touch.is ? 'medium' : 'high')]);
  picture(first || guess(device())); boards.load(0.9); await beat(); await gl.compileAsync(S.scene, S.cam).catch(() => {}); eye.yaw = G.hero.yaw;
  // behind the board: all who may come, once before the eye
  for (const o of [cast.spare, fx.spare]) { o.visible = true; o.position.set(G.hero.p[0] - 1, G.hero.p[1] + 0.2, G.hero.p[2] - 3); }
  draw(STEP, 1); cast.spare.visible = fx.spare.visible = false; draw(0, 1); boards.load(1); await beat();
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); boards.show('fault', 'The graphics card let go of the picture. Your game is kept.'); });
  if (!drive && !has('bot') && !has('mute')) {
    reports = startReports({
      canvas: () => gl.domElement, game: spec.name, version: BUILT, names: [spec.hero.name, ...spec.foes.map((f) => f.name)].filter(Boolean).join(', '),
      corner: 'right:14px;top:calc(76px + env(safe-area-inset-top))', state: () => ({
        p: G.hero.p.map((v) => +v.toFixed(2)), yaw: +G.hero.yaw.toFixed(2), eye: [eye.yaw, eye.pitch].map((v) => +v.toFixed(2)), place: spec.world.kind,
        hour: +G.hour.toFixed(1), hp: Math.round(G.hero.hp), doing: G.hero.act?.name || (G.hero.guard ? 'guard' : G.hero.pace > 0.3 ? 'goes' : 'stands'),
        board: boards.open, picture: `${level} ${scale}`, near: G.foes.filter((f) => !f.dead)
          .map((f) => [+Math.hypot(f.p[0] - G.hero.p[0], f.p[2] - G.hero.p[2]).toFixed(1), `${f.name} ${f.st}`]).sort((p, q) => p[0] - q[0]).slice(0, 6)
      }), save: () => JSON.stringify(pack(G))
    });
    boards.on.reports = () => reports.open();
  }
  if (has('bot')) dev.bot(Number(ask.get('bot')) > 1 ? 1 : 0.8);
  if (ask.get('pose')) { begun = playing = true; boards.shut(); dev.pose(ask.get('pose')); hands.set(true); }
  else if (drive || has('bot')) play(false); else { const d = store.read('save'); boards.show('first', !!(d && unpack(spec, d, { land }))); }
  dev.ready = true; last = performance.now(); if (!drive) requestAnimationFrame(frame); if (keep && !has('mute')) keepCopy();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (playing && !has('bot')) { stop(); boards.show('menu', ''); } snd.hush(true); }
  else { snd.hush(false); last = performance.now(); auto.reset(); }
});
// Ctrl+W in the middle of a run
addEventListener('pagehide', save); addEventListener('beforeunload', (e) => { if (document.pointerLockElement && G?.t > 20) e.preventDefault(); });
begin().catch((e) => {
  console.error(e); errors.push(String(e?.stack || e));
  boards.show('fault', /WebGL/.test(String(e))
    ? 'This browser gives no 3D picture (WebGL 2). Turn on "graphics acceleration" in its settings, or try another browser.' : String(e?.message || e));
});

