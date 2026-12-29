/* Game: the wiring. It reads the idea, makes the play (src/play.js) and its picture, steps the one, draws the other, and turns what
   happened into light and sound. Nothing here decides a rule. Game.debug() says where everything stands (for a test or a log). */
var Game = (function () {
  const Q = new URLSearchParams(window.location.search), SOUNDS = 'game', bot = Q.get('bot') === '1', TAU = Math.PI * 2, lerp = (a, b, k) => a + (b - a) * k;
  let idea = null, P = null, p = null, G = null, S = null, n = 0, t = 0, state = 'title', ended = 0, who = null, robot = null, paintedAt = 0, set = { sound: true, music: true, hands: 'arrows', best: {} }, still = 0, birds = 2, air = 0;
  const cam = { x: 0, y: 0, to: 0, up: 0, rest: 0, before: { x: 0, y: 0 } }, view = Loop.view, held = { held: (a) => Input.held(a), pressed: (a) => Input.pressed(a) }, nobody = { held: () => false, pressed: () => false };

  /* ---- a level is laid out */
  function lay(k) {
    n = k; p = Play.make(idea, n, RULES); robot = bot ? Bot.make(p) : null; G = Ground.make(P, p.stage, Loop.scale, idea.world.seed + n); Fx.clear(); ended = 0; still = 0; air = 0;
    who = { fig: {}, look: Figure.look(P, idea.hero), scale: 1 }; for (const m of p.foes) if (m.body === 'man') m.fig = { fig: {}, look: Figure.look(P, Object.assign({ foe: true }, m.row)), scale: m.size };
    cam.rest = low(p.stage.start.y); cam.x = side(p.hero.x); cam.y = cam.to = cam.rest; cam.before.x = cam.x; cam.before.y = cam.y; Hud.tick(p, Play.left(p));
  }
  function paint() { if (!S || Math.abs(Loop.scale / paintedAt - 1) > 0.12) { paintedAt = Loop.scale; S = Strips.make(P, idea.world.seed, Loop.scale); if (p) G = Ground.make(P, p.stage, Loop.scale, idea.world.seed + n); } }
  const foot = () => view.h * 0.74, low = (y) => Math.min(y, p.stage.h - (view.h - foot())), side = (x) => (p.stage.w <= view.w ? p.stage.w / 2 : Math.max(view.w / 2, Math.min(p.stage.w - view.w / 2, x)));

  /* ---- one step */
  function update(dt) {
    if (state === 'menu') { cam.before.x = cam.x; cam.before.y = cam.y; if (Input.pressed('menu') || Input.pressed('enter')) menu(); Input.endStep(); return; }
    if (state === 'title') { Hero.keep(p.hero); p.hero.t += dt; p.foes.forEach((m) => { m.before.t = m.t; m.t += dt; }); if (['enter', 'jump', 'strike'].some((a) => Input.pressed(a)) || bot) start(); }
    else {
      if (robot) robot.step(); const events = Play.step(p, state === 'play' ? (robot ? robot.input : held) : nobody); for (const e of events) shown(e); const h = p.hero; still = h.ground ? 0 : still + dt;
      if (state === 'play') { if (Input.pressed('menu')) menu(); else if (Input.pressed('again')) again(); else if (p.state !== 'play' && p.over > (p.state === 'won' ? 0.9 : 1.1)) end(); }
      else if (state === 'end') { ended += dt; if (ended > 0.35 && (Input.pressed('again') || Input.pressed('enter') || Input.pressed('jump'))) { if (p.state === 'won' && !p.last) next(); else again(); } }
    }
    eye(dt); Input.endStep();
  }
  function eye(dt) {                         /* right behind him; up and down only when he has landed somewhere else, or is about to leave the picture */
    const C = RULES.camera, h = p.hero; cam.before.x = cam.x; cam.before.y = cam.y; cam.x += (side(h.x + h.face * C.lead) - cam.x) * (1 - Math.exp(-dt / C.lag));
    if (h.ground || h.climb) cam.to = h.y; else if (h.y < cam.to - C.band) cam.to = h.y + C.band; else if (h.y > cam.to) cam.to = h.y; cam.y += (low(cam.to) - cam.y) * (1 - Math.exp(-dt / C.lagY));
  }

  /* ---- what happened, as light and sound */
  const CRY = { boar: 'boar', wolf: 'wolf', flyer: 'raven', jackdaw: 'jackdaw' }, play = (s, x, v, more) => Sfx.play(s, Object.assign({ v: v, pan: x === undefined ? 0 : (x - cam.x) / view.w * 1.4 }, more));
  function shown(e) {
    const h = p.hero, W = RULES.weapons[h.weapon], step = P.step;
    if (e.type === 'step') { play(step, h.x, 1); if (Math.random() < 0.5) Fx.dust(h.x - h.face * 3, h.y, 1, h.face, P, 0.7); }
    else if (e.type === 'jump') { play('jump', h.x, 0.55); Fx.dust(h.x, h.y, 5, 0, P, 0.8); }
    else if (e.type === 'land') { play('land', h.x, 0.25 + h.hard * 0.5); play(step, h.x, 1.2); Fx.dust(h.x, h.y, 3 + Math.round(h.hard * 8), 0, P, 0.7 + h.hard * 0.5); }
    else if (e.type === 'strike') play(W.sound, h.x, 0.9, { rate: [1, 1.1, 0.92][h.blow] });
    else if (e.type === 'shoot') play(W.sound, h.x, 0.8);
    else if (e.type === 'empty') play('empty', h.x, 0.7);
    else if (e.type === 'round') play('round', h.x, 0.5);
    else if (e.type === 'hit') { play(W.hit, e.x, e.last ? 1 : 0.8); if (e.last) play('falls_dead', e.x, 0.6, { delay: 0.22 }); Fx.hit(e.x, e.y, h.face, e.last, e.m.body === 'man' ? '#ffd9a0' : e.m.row.tint || Beasts.TINT[e.m.body]); Fx.word(e.m.x, e.m.y - e.m.h - 3, e.dmg, e.last ? '#ffe08a' : '#ffffff', e.last); }
    else if (e.type === 'hurt' || e.type === 'pit') { play('hurt', h.x, 0.9); Fx.word(h.x, h.y - 26, '-' + e.dmg, '#ff9a86', true); Fx.hit(h.x, h.y - 12, -h.face, false, '#ff9a86'); if (e.type === 'pit') { cam.to = h.y; who.fig = {}; } }
    else if (e.type === 'take') { const heart = e.t.kind === 'heart', c = heart ? Ground.TINT.heart : idea.take.tint || Ground.TINT[idea.take.body]; const lit = !heart && idea.take.stays; play(heart ? 'heal' : lit && idea.take.body === 'lamp' ? 'lamp' : 'take', e.t.x, 0.9, { rate: heart || lit ? 1 : 1 + Math.min(0.4, p.taken * 0.02) }); Fx.taken(e.t.x, lit ? Ground.flame(G, idea.take, e.t) : e.t.y, c); if (heart) Fx.word(h.x, h.y - 26, '+' + RULES.things.heart, '#b8f0a0'); }
    else if (e.type === 'warn') { const cry = CRY[e.m.like] || CRY[e.m.body]; if (cry) play(cry, e.m.x, 0.7); }
    else if (e.type === 'rush') Fx.dust(e.m.x, e.m.y, 5, e.m.dir, P, 0.9);
    else if (e.type === 'swing') play(RULES.weapons[e.m.row.weapon].sound, e.m.x, 0.7);
    else if (e.type === 'hop') { if (Math.abs(e.m.x - cam.x) < view.w / 2) play('hop', e.m.x, 0.35); }
    else if (e.type === 'back') Fx.burst(e.m.x, e.m.y - e.m.h / 2, '#ffffff', 7);
    else if (e.type === 'wall') { Fx.hit(e.x, e.y, -h.face, false); play('wall', e.x, 0.5); }
    else if (e.type === 'open') play('open', undefined, 0.9);
    else if (e.type === 'won') { play('won', undefined, 1); if (G.build && G.build.won) play(G.build.won, undefined, 0.8, { delay: 0.7 }); const o = p.stage.out; if (o) Fx.burst(o.x, o.y - 24, '#ffe08a', 22); }
    else if (e.type === 'lost') play('falls_dead', h.x, 0.9, { delay: 0.35 });
  }

  /* ---- one picture, `k` of the way from the last step to the next */
  function draw(c, dt) {
    const k = Loop.share, shut = state === 'menu', q = shut ? 0 : dt; t += q; Fx.step(q); paint(); const x = lerp(cam.before.x, cam.x, k), y = lerp(cam.before.y, cam.y, k), seen = { x: x, y: y, up: cam.rest - y };
    view.floor = foot() + p.stage.start.y - cam.rest; const left = { x: x - view.w / 2, up: seen.up }; Strips.back(c, S, left, view, t); Fx.air(c, P, left, view, t, false); Ground.warm(G, seen, view);
    c.save(); c.translate(view.w / 2 - x, foot() - y); Ground.draw(c, G, seen, view);
    const v = { p: p, cam: seen, view: view, t: t, top: y - foot(), open: p.idea.goal.kind !== 'last' && Play.open(p) }; if (G.build && G.build.behind) G.build.behind(c, G, v); Ground.out(c, G, v);
    const movers = []; for (const m of p.foes) if (m.hp > 0 && m.body !== 'flyer') movers.push({ x: m.x, y: m.y }); movers.push({ x: p.hero.x, y: p.hero.y }); Ground.edge(c, G, seen, view, t, movers, false); Ground.things(c, G, v, idea.take); for (const m of p.foes) foe(c, m, k, q, x); hero(c, k, q);
    for (const s of p.shots) Fx.shot(c, s, lerp(s.before.x, s.x, k), lerp(s.before.y, s.y, k), P); Ground.edge(c, G, seen, view, t, movers, true); Fx.draw(c); Fx.numbers(c); c.restore();
    Strips.front(c, S, left, view, t); Fx.air(c, P, left, view, t, true); shade(c); Hud.tick(p, Play.left(p)); Hud.fingers(); Music.tick(); place(q);
  }
  function shade(c) { const g = c.createRadialGradient(view.w / 2, view.h * 0.46, view.h * 0.62, view.w / 2, view.h * 0.5, view.w * 0.72); g.addColorStop(0, Look.alpha(P.ink, 0)); g.addColorStop(1, Look.alpha(P.ink, 0.2 + P.night * 0.14)); c.fillStyle = g; c.fillRect(0, 0, view.w, view.h); }
  function shadow(c, x, y, w, flat) { const on = Stage.landing(p.stage, x, y - 1, x, y + 90, 4); if (!on) return; const gy = Stage.yAt(on, x), far = Math.max(0, 1 - (gy - y) / 80); c.fillStyle = Look.alpha(P.shade(P.soil, 0.8), (0.34 * far).toFixed(3)); c.beginPath(); c.ellipse(x, gy + 0.9, w * (0.55 + 0.45 * far), flat || 1.7, 0, 0, TAU); c.fill(); }
  const between = (o, key, k) => (o[key] < o.before[key] || o.before[key] === undefined ? o[key] : lerp(o.before[key], o[key], k));   /* a clock that was set back is not blended through its whole way */
  function hero(c, k, dt) {
    const h = p.hero, b = h.before, x = lerp(b.x, h.x, k), y = lerp(b.y, h.y, k); shadow(c, x, y, 7);
    Object.assign(who, { x: x, y: y, face: h.face, vx: h.vx, flash: h.hurt > 0.16 && h.hp > 0 ? 0.8 : 0 }); const v = { t: between(h, 't', k), ground: h.ground, moving: h.moving, dist: between(h, 'dist', k), vx: h.vx, vy: lerp(b.vy, h.vy, k), walk: h.walk, landed: between(h, 'landed', k), hard: h.hard, hurt: lerp(b.hurt, h.hurt, k), down: h.hp <= 0 ? Math.max(0.001, between(h, 'down', k)) : 0, climb: !!h.climb, climbed: between(h, 'climbed', k), swing: between(h, 'swing', k), blow: h.blow, air: still };
    if (h.grace > 0 && h.hp > 0 && h.hurt <= 0) c.globalAlpha = 0.72 + 0.28 * Math.cos(t * 26); const H = Sheets.load('hero'), clip = H && Sheets.clipOf(H, v); if (!clip || !Sheets.draw(c, H, clip.clip, clip.frame, x, y, h.face)) Figure.draw(c, P, who, v, dt); c.globalAlpha = 1; return who;
  }
  function foe(c, m, k, dt, eyeX) {
    if (m.gone || m.waits || Math.abs(m.x - eyeX) > view.w / 2 + 40) return; const b = m.before, x = lerp(b.x, m.x, k), y = lerp(b.y, m.y, k), flash = m.hurt > 0.05 && m.hp > 0 ? 0.85 : m.dead > 0 && m.dead < 0.07 ? 0.9 : 0; c.globalAlpha = m.dead > 1 ? Math.max(0, (1.4 - m.dead) / 0.4) : Math.min(1, m.born * 3); if (m.hp > 0) shadow(c, x, y, m.w * 0.55, m.body === 'flyer' ? 1.2 : 1.8);
    if (m.fig) { Object.assign(m.fig, { x: x, y: y, face: m.dir, vx: m.moving ? m.dir * m.row.run : 0, flash: flash }); Figure.draw(c, P, m.fig, { t: between(m, 't', k), ground: true, moving: m.moving && m.hp > 0 && m.mode === 'walk', dist: between(m, 'dist', k), vx: m.row.run * 1.5, vy: 0, walk: 90, landed: 9, hard: 0, hurt: m.hurt, down: m.hp <= 0 ? Math.max(0.001, m.dead) : 0, climb: false, climbed: 0, swing: between(m, 'swing', k), blow: 0, warn: m.mode === 'warn' ? 1 - m.clock / m.B.warn : 0 }, dt); }
    else Beasts.draw(c, P, m, { x: x, y: y, t: between(m, 't', k) + p.foes.indexOf(m) * 0.37, dist: between(m, 'dist', k), mode: m.mode, clock: m.clock, swing: between(m, 'swing', k), flash: flash });
    c.globalAlpha = 1; if (m.hp > 0) { if (m.hp < m.hpMax) { const w = Math.max(15, m.w * 0.9), yy = y - m.h - 6 - (m.body === 'man' ? 4 : 0); c.fillStyle = 'rgba(30,18,22,0.72)'; c.beginPath(); c.roundRect(x - w / 2 - 0.8, yy - 0.8, w + 1.6, 3.2, 1.6); c.fill(); c.fillStyle = '#e4574a'; c.beginPath(); c.roundRect(x - w / 2, yy, Math.max(1, w * m.hp / m.hpMax), 1.6, 0.8); c.fill(); } }
    if (m.mode === 'warn' && m.hp > 0) { const s = 1 + 0.25 * Math.max(0, 1 - (m.B.warn - m.clock) * 9), yy = y - m.h - (m.hp < m.hpMax ? 10 : 6) - (m.body === 'man' ? 5 : 0); c.save(); c.translate(x, yy); c.scale(s, s); c.fillStyle = '#fff3c2'; c.strokeStyle = 'rgba(38,22,26,0.9)'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-1.5, -9); c.lineTo(1.5, -9); c.lineTo(0.7, -3); c.lineTo(-0.7, -3); c.closePath(); c.moveTo(1.1, -0.9); c.arc(0, -0.9, 1.1, 0, TAU); c.stroke(); c.fill(); c.restore(); }
  }
  function place(dt) {                       /* the sound of the place: a wind that goes round, a bird now and then */
    if (!Sfx.ready()) return; const w = idea.sound.place, v = RULES.sound.place; Sfx.level('wind', w === 'wind' ? v : 0); Sfx.level('leaves', w === 'forest' ? v * 0.7 : 0); Sfx.level('town', w === 'town' ? v * 1.4 : 0); birds -= dt; if (birds > 0 || !['birds', 'forest', 'town'].includes(w)) return;
    if (w === 'town') { birds = 9 + Math.random() * 14; Sfx.play(P.night > 0.3 && Math.random() < 0.6 ? 'cat' : 'jackdaw', { v: v * (0.25 + Math.random() * 0.3), pan: Math.random() * 1.6 - 0.8 }); return; } const list = P.night > 0.5 ? ['grasshopper'] : ['warbler', 'blackbird', 'robin']; birds = P.night > 0.5 ? 0.6 + Math.random() * 2 : 3 + Math.random() * 6; Sfx.play(list[Math.floor(Math.random() * list.length)], { v: v * (0.5 + Math.random() * 0.6), pan: Math.random() * 1.6 - 0.8 });
  }

  /* ---- from the card to the play and back */
  function to(s, o) { state = s; Hud.show(s, Object.assign({ admin: RELEASE.admin }, o)); }
  function start() { if (state !== 'title') return; sound(); to('play'); if (Input.touched) wide(); }
  function wide() { const e = document.documentElement; if (!document.fullscreenElement && e.requestFullscreen) e.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape')).catch(() => { /* the phone does not allow it: it plays in the page */ }); }
  function sound() { if (!set.sound && !set.music) return; if (Q.get('mute') === '1') return; Sfx.context(); Sfx.load(SOUNDS).catch((e) => Log.err('sounds', e)); Music.want(idea.sound.music); }
  function again() { lay(n); to('play'); Input.clear(); }
  function next() { lay(Math.min(n + 1, idea.levels.length - 1)); to('play'); Input.clear(); }
  function menu() { if (state === 'play') { to('menu'); Sfx.rest(); } else if (state === 'menu') { to('play'); Sfx.wake(); } Input.clear(); }
  function end() {
    const won = p.state === 'won', key = idea.name + '/' + n, was = set.best[key]; let best = ''; if (won && idea.goal.kind !== 'last') { best = !was ? '' : p.t < was ? 'Your best yet: it was ' + Hud.clock(was) + '.' : 'Your best: ' + Hud.clock(was) + '.'; if (!was || p.t < was) { set.best[key] = Math.round(p.t * 10) / 10; Save.write(set); } }
    const many = p.stage.things.filter((q) => q.kind === 'thing').length, bits = [Hud.clock(p.t) + ' on the way']; if (p.felled) bits.push(p.felled + ' felled'); if (many && (idea.goal.kind !== 'gather' || idea.goal.count < many)) bits.push(p.taken + ' of ' + many + ' ' + (idea.take.name.endsWith('s') ? idea.take.name : idea.take.name + 's'));
    to('end', { won: won, word: won ? idea.goal.won : idea.goal.lost, how: bits.join(', ') + '.', best: best, next: won && !p.last });
  }
  function choose(k, v) { set[k] = v; Save.write(set); if (k === 'sound') Sfx.on = v; if (k === 'music') Music.on = v; if (k === 'hands') { Input.hands(v); Hud.keys(p.stage.ladders.length); } if (v) sound(); }
  function logs() { Log.download('errors.txt', Log.errText() || 'no errors'); Log.download('pictures.txt', Log.frameText()); }

  async function read() {                    /* over http the idea itself; off the disk, where a page may not read a file, its copy data/game.js */
    if (window.location.protocol !== 'file:') { const r = await fetch('data/game.json', { cache: 'no-store' }); if (!r.ok) throw new Error('data/game.json is not there'); return r.json(); }
    await Sfx.script('data/game.js').catch(() => { throw new Error('data/game.js is not there: start the game with Play.bat (or npm start), which makes it from data/game.json'); });
    if (window.__IDEA_OF !== RELEASE.name) Hud.tell('This page still shows an older idea. Start the game with Play.bat (or npm start) once.'); return window.__IDEA;
  }
  async function begin() {
    let store = null; try { store = window.localStorage; } catch (e) { /* storage shut: nothing is kept */ } Log.install(window, store, RULES.log, RELEASE.saveKey + '.errors'); Log.state(() => (p ? state + ' x ' + Math.round(p.hero.x) + ' y ' + Math.round(p.hero.y) + ' hp ' + Math.round(p.hero.hp) : state));
    Save.setup({ storage: store, key: RELEASE.saveKey, version: RULES.save.version }); set = Object.assign(set, Save.read() || {}); Input.hands(set.hands); Sfx.setup(RULES.sound); Music.setup(RULES.sound); Sfx.on = set.sound && Q.get('mute') !== '1'; Music.on = set.music && Q.get('mute') !== '1';
    let json = {}; try { json = await read(); } catch (e) { Log.err('the idea', e); Hud.tell(e.message); } idea = Idea.read(json, RULES); P = Look.make(idea);
    if (P.build && !BUILDS[P.build]) idea.notes.push('world.kind: src/' + P.build + '.js is not there, or has no line in index.html; the ground is painted as a meadow\'s'); Strips.knows(P).forEach((k) => idea.notes.push('src/worlds.js: nobody paints ' + k + ': ' + P[k])); idea.notes.forEach((s) => { Log.note(s); console.info('idea: ' + s); });
    Loop.onFit = () => Hud.touch(view); Input.bind(document.getElementById('area')); document.getElementById('area').addEventListener('pointerup', () => { if (state === 'title') start(); });
    const canvas = document.getElementById('game'); Loop.setup(update, draw, RULES); const first = Loop.size(RULES.view, window.innerWidth, window.innerHeight); Object.assign(view, first); Loop.scale = first.s * Math.min(RULES.view.dpr, window.devicePixelRatio || 1); lay(0);
    Hud.make(idea, P, { start: start, again: again, next: next, menu: menu, set: choose, settings: () => set, logs: logs }, idea.levels.some((l) => Level.read(l.map, idea.foes.length).stage.ladders.length)); Hud.show('title'); if (Q.get('play') === '1') to('play'); Loop.start(canvas, update, draw, RULES); api.ready = true;
  }
  const api = { ready: false, begin: begin, start: start, again: again, cam: cam, debug: () => ({ state: state, play: p && p.state, t: p && +p.t.toFixed(2), x: p && +p.hero.x.toFixed(2), y: p && +p.hero.y.toFixed(2), hp: p && +p.hero.hp.toFixed(1), have: p && p.have, felled: p && p.felled, foes: p && Foes.alive(p.foes), errors: Log.count(), notes: idea && idea.notes, fps: Math.round(Loop.fps), pieces: G && G.pieces.filter(Boolean).length }), get play() { return p; } };
  begin().catch((e) => { Log.err('begin', e); Hud.tell('It did not start: ' + e.message); });
  return api;
})();
