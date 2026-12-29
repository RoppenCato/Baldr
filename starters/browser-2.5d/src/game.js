/* Game: the page's script, where the parts meet: a new game from the idea (data/game.json) or a test scene, one step of it, one picture
   of it, the save, and Game.debug() for the console and the tools. Each system is a file of its own; here they only take turns. */
var Game = (function () {
  var cv, R = RULES, idea = null, world, hero, foes, goal = null, cam = {}, bag = {}, hour = 10, still = false, safe = false, pause = 0, time = 0, busy = [], ready = false, over = 0, saving = true, lights = [], seen = [], fps = { t: 0, n: 0, worst: 0, say: '' }, birds = 4, ear = 0, target = null, smoke = 0, soon = null;
  var T = function () { return R.view.tilt; };
  function sound(name, at, v) { var d = at ? Math.hypot(at.x - hero.x, at.y - hero.y) : 0; if (d < 420) Sfx.play(name, { v: (v || 1) * (1 - d / 460) }); }

  /* ---- a new game, or a test scene: o may name kind, hour, foes, goal, place, stand; what it leaves out is the idea's ---- */
  function fresh(o) {
    o = o || {}; var W = { w: R.world.w, h: R.world.h, seed: R.world.seed, kind: o.kind || R.world.kind }, key = World.layoutKey(W), p; saving = !o.kind && !o.place && !('foes' in o) && !('goal' in o); ready = false;
    if (!world || world.key !== key || world.touched) { world = World.make(W); world.key = key; }
    hour = o.hour != null ? o.hour : R.day.hour; still = !!o.stand || !R.day.minutes; pause = over = 0; bag = {}; busy = []; target = null; Life.clear(); Hud.clear();
    p = world.places[o.place] || world.places.start; if (o.place === 'camp') p = { x: p.x - 6, y: p.y + 46 }; hero = Hero.make(R.hero, p.x, p.y); foes = Foes.make(R.world.seed + 3);
    Foes.begin(foes, 'foes' in o ? o.foes.map(function (f) { return Idea.foe(R, f); }) : idea.foes); goal = Goal.make('goal' in o ? o.goal : idea.goal);
    cam = { x: hero.x, y: hero.y }; Scene.hold(cam, world, R.view); Scene.before(cam); Scene.before(hero); WorldMap.setup(world); WorldMap.see(hero.x, hero.y);
    Sun.setup(idea.look, world.K.sun); Ground.setup(world, idea.look, Math.max(2, Math.min(4, Math.round(Loop.scale * 0.8)))); Props.load(world.K, world.things, function () { ready = true; }); Foes.come(foes, 0, hero, world, R.metre);
    soon = Hero.needs(R.hero);
  }
  function snapshot() { return { hero: { x: hero.x, y: hero.y, face: hero.face, hp: hero.hp }, bag: bag, hour: hour, goal: goal && { t: goal.t, done: goal.done }, felled: foes.felled, all: foes.all, gone: world.things.filter(function (t) { return t.gone; }).map(function (t) { return t.id; }), seen: WorldMap.keep() }; }
  function restore(s) {
    if (!s || !s.hero) return false; hero.x = s.hero.x; hero.y = s.hero.y; hero.face = hero.look = s.hero.face; hero.hp = s.hero.hp || hero.max; bag = s.bag || {}; hour = s.hour; if (goal && s.goal) { goal.t = s.goal.t; goal.done = s.goal.done; } foes.felled = s.felled || {}; foes.all = s.all || 0;
    (s.gone || []).forEach(function (i) { var t = world.things[i]; if (t && !t.gone) { World.remove(world, t); world.touched = true; } }); WorldMap.take(s.seen); cam.x = hero.x; cam.y = hero.y; Scene.hold(cam, world, R.view); Scene.before(cam); Scene.before(hero); return true;
  }
  function keep() { if (saving && !hero.dead && !over) Save.write(snapshot()); }

  /* ---- what the hero does to the world ---- */
  function can(what) { return idea.can.indexOf(what) >= 0; }
  function prompt() {
    if (hero.dead) return hero.dead > 1.6 ? { say: 'Begin again', again: true } : null; if (!can('gather') || hero.act) return null;
    var t = World.near(world, hero.x, hero.y, R.prompt.reach, function (q) { return q.hp > 0 && q.fall == null; }); return t ? { t: t, say: World.KIND[t.kind].verb + ' ' + World.KIND[t.kind].name } : null;
  }
  function give(what, n, at) { bag[what] = (bag[what] || 0) + n; Hud.note('+' + n + ' ' + what); sound('take', at, 1); keep(); }
  function use(input) {
    var p = prompt(), K; if (!p) return; if (p.again) { Save.clear(); if (Scenes.now() && Scenes.now() !== 'start') Scenes.begin(Scenes.now()); else fresh(); return; } K = World.KIND[p.t.kind];
    if (K.verb === 'Pick') { Life.burst('leaf', p.t.x, p.t.y, 5); take(p.t); give(K.gives, 1, p.t); } else { target = p.t; hero.face = Math.atan2((p.t.y - hero.y) / T(), p.t.x - hero.x); input.key('KeyJ', true); input.key('KeyJ', false); }   /* a tree is felled with the same blow as a foe: E only turns him to it */
  }
  function take(t) { World.remove(world, t); world.touched = true; }
  function bite(t) {                          /* a blow into wood or stone */
    var K = World.KIND[t.kind], wood = K.gives === 'wood', way = Math.atan2(t.y - hero.y, t.x - hero.x); t.hp--; t.hit = 0.25; if (busy.indexOf(t) < 0) busy.push(t); pause = R.fight.pause; sound(wood ? 'chop' : 'pick_rock', t);
    Life.burst(wood ? 'wood' : 'stone', t.x - Math.cos(way) * t.r, t.y - Math.sin(way) * t.r * 0.7 + 1, wood ? 11 : 8, way + Math.PI); if (wood) Life.burst('leaf', t.x, t.y + 1, 46);
    if (t.hp > 0) return; Squares.remove(world.squares, t); t.gone = true; world.touched = true; give(K.gives, wood ? 3 : 2, t); if (wood) { t.fall = 0; t.side = Math.cos(way) >= 0 ? 1 : -1; sound('tree_falls', t, 0.8); } else Life.burst('stone', t.x, t.y, 5);
  }
  function land() {
    var b = Hero.blowAt(hero, R.hero), hit = Foes.blow(foes, b, T()), i, q, dead; if (hit.length) {
      for (i = 0; i < Math.min(2, hit.length); i++) { q = hit[i]; dead = Foes.hurt(foes, q, b.blow * (i ? 0.6 : 1), Math.atan2(q.y - hero.y, q.x - hero.x), R.hero.knock); pause = Math.max(pause, dead ? R.fight.killPause : R.fight.pause); Life.burst('blood', q.x, q.y + 1, 14, Math.atan2(q.y - hero.y, q.x - hero.x)); sound(dead ? 'falls_dead' : q.row.body, q, 0.7); if (dead && q.row.body !== 'man') give(q.row.body === 'wolf' ? 'pelt' : 'meat', 1, q); }
      sound(R.hero.weapon === 'axe' || !R.hero.weapon ? 'hit_axe' : 'hit'); return;
    }
    if (!can('gather')) return; var t = target && !target.gone && Math.hypot(target.x - hero.x, target.y - hero.y) < target.r + 42 ? target : World.near(world, hero.x + Math.cos(hero.face) * 20, hero.y + Math.sin(hero.face) * 15, 16, function (o) { return o.hp > 0 && World.KIND[o.kind].verb !== 'Pick'; }); target = null; if (t) bite(t);
  }
  function hitHero(q, dir) {                  /* a foe's blow: rolled under, stopped by the guard, or taken */
    if (hero.dead || safe) return 'missed'; if (hero.safe > 0) return 'missed'; var from = Math.atan2((q.y - hero.y) / T(), q.x - hero.x), off = Math.abs(Math.atan2(Math.sin(from - hero.face), Math.cos(from - hero.face)));
    if (hero.guard && off < R.hero.guardArc) { pause = R.fight.pause; hero.vx = Math.cos(dir) * 60; hero.vy = Math.sin(dir) * 60; sound('block'); Life.burst('spark', hero.x + Math.cos(hero.face) * 10, hero.y + Math.sin(hero.face) * 7 + 2, 17, hero.face); return 'stopped'; }
    hurt(q.row.blow); hero.vx = Math.cos(dir) * R.hero.knock * 1.6; hero.vy = Math.sin(dir) * R.hero.knock * 1.6; Life.burst('blood', hero.x, hero.y + 1, 18, dir); return 'hit';
  }
  function hurt(n) { Hero.hurt(hero, n, R.hero); pause = R.fight.pause; sound('hit'); sound(hero.dead ? 'falls_dead' : 'hurt'); if (hero.dead) finish('lost'); }
  function finish(how) { if (goal && !goal.done) goal.done = how; over = 1; var w = goal ? Goal.text(goal)[0] : how === 'lost' ? 'You fell.' : 'Done.'; Hud.title(how === 'won' ? 'Well done' : hero.dead ? 'You fell' : 'Lost', w === 'You fell.' ? '' : w); if (how === 'won') Sfx.play('quest_done'); Save.clear(); }

  /* ---- one step ---- */
  function boards() {
    var I = Input, m; if (I.pressed('menu')) { if (WorldMap.isOpen()) WorldMap.close(); else if (Admin.isOpen()) Admin.key('menu'); else Admin.toggle('menu'); return true; }
    if (I.pressed('test') && RELEASE.admin) { WorldMap.close(); Admin.toggle('test'); return true; } if (I.pressed('map')) { Admin.close(); WorldMap.toggle(); return true; }
    if (!Admin.isOpen()) return WorldMap.isOpen() && I.mouse.fresh ? (WorldMap.close(), true) : false; ['up', 'down', 'left', 'right', 'use', 'enter'].forEach(function (a) { if (I.pressed(a)) { Admin.key(a); m = 1; } }); if (I.mouse.fresh) { Admin.click(I.mouse.x, I.mouse.y); m = 1; } return true;
  }
  function update(dt) {
    var out, got, i, was; if (!ready) return; Scene.before(cam); Scene.before(hero); foes.list.forEach(Scene.before);
    if (boards()) { Input.endStep(); return; } if (pause > 0) { pause -= dt; return; }                /* the short stop when a blow lands; what was pressed in it is kept for the next step */
    time += dt; if (!still) hour = (hour + dt * 24 / (R.day.minutes * 60)) % 24;
    out = { can: can, aim: function () { return Input.mouse.used && (Input.pressed('strike') || Input.held('guard')) ? Math.atan2((Input.mouse.y + cam.y - R.view.h / 2 - hero.y + 16) / T(), Input.mouse.x + cam.x - R.view.w / 2 - hero.x) : Foes.aim(foes, hero, T(), R.hero.reach + 26); } };
    if (Input.pressed('use')) use(Input); if (hero.dead) { hero.act = null; } was = target; if (was && !was.gone) out.aim = function () { return hero.face; };
    Hero.update(hero, dt, Input, R.hero, { collide: function (x, y, r, a, b) { return World.collide(world, x, y, r, a, b); }, wade: function (x, y) { return World.height(world, x, y) < 0; } }, T(), out);
    if (out.swing) sound('swish'); if (out.dodge) { sound('dodge'); Life.burst('dust', hero.x, hero.y + 1, 1); } if (out.land) land();
    if (out.step) { got = World.underfoot(world, hero.x, hero.y); sound('step_' + got, null, hero.sprinting ? 1 : 0.7); if (got === 'water') Life.burst('splash', hero.x, hero.y + 1, 1); else if (hero.sprinting && got === 'sand') Life.burst('dust', hero.x, hero.y, 0); WorldMap.see(hero.x, hero.y); }
    Foes.come(foes, dt, hero, world, R.metre); Foes.update(foes, dt, hero, API, T());
    for (i = busy.length - 1; i >= 0; i--) { Props.step(busy[i], dt); if (busy[i].fall > 1.3 || (busy[i].fall == null && !(busy[i].hit > 0))) busy.splice(i, 1); }
    if (goal && !goal.done && !over) { got = Goal.step(goal, dt, { felled: foes.felled, all: foes.all, bag: bag, hero: hero, places: world.places, w: world.w, h: world.h, metre: R.metre }); if (got) finish(got); }
    Scene.follow(cam, hero, dt, { lag: R.camera.lag, lead: R.camera.lead, turn: R.camera.turn, full: R.hero.walk }, world, R.view); if (saving && !hero.dead && !over) Save.tick(dt, snapshot); Input.endStep();
  }
  var API = { free: function (x, y) { return World.height(world, x, y) > 0.03; }, collide: function (x, y, r, a, b) { return World.collide(world, x, y, r, a, b); }, hitHero: hitHero, sound: function (n, q, v) { sound(n, q, v); } };

  /* ---- one picture ---- */
  function look(share) {                      /* what is in sight, and where it is seen between two steps */
    Scene.between(cam, share); Scene.between(hero, share); foes.list.forEach(function (q) { Scene.between(q, share); }); var v = R.view, x0 = cam.sx - v.w / 2, y0 = cam.sy - v.h / 2; seen = []; lights = [];
    Squares.each(world.squares, x0 - 130, y0 - 60, x0 + v.w + 130, y0 + v.h + 150, function (t) { seen.push(t); }); busy.forEach(function (t) { if (t.fall != null) seen.push(t); });
    seen.forEach(function (t) { var K = World.KIND[t.kind], s; if (K.light) lights.push({ x: t.x - x0, y: t.y - y0 - 6, r: K.light * (1 + 0.04 * Math.sin(time * 9) + 0.03 * Math.sin(time * 23)), k: 1 }); if (K.tall && t.fall == null) { s = Props.size(t); t.hide = Math.abs(hero.sx - t.x) < s.w * 0.36 && hero.sy < t.y - 3 && hero.sy > t.y - s.h * 0.9; } if (K.soft) { var d = hero.sx - t.x, e = (hero.sy - t.y) * 1.5, w = Math.hypot(d, e); t.push = w < 15 ? (d > 0 ? -1 : 1) * (1 - w / 15) * (hero.moving ? 1 : 0.6) : 0; } }); lights.push({ x: hero.sx - x0, y: hero.sy - y0 - 14, r: 70, k: 0.24 });
  }
  function wade(c, q, draw) {                 /* who stands in water stands in it: his feet under, a ring about them */
    var e = World.height(world, q.sx, q.sy), k = Math.max(0, Math.min(9, -e * 130)); if (k < 0.5) { draw(c, q.sx, q.sy); return; } c.save(); c.beginPath(); c.rect(q.sx - 90, q.sy - 110, 180, 110.5); c.clip(); draw(c, q.sx, q.sy + k); c.restore();
    c.save(); c.strokeStyle = 'rgba(238,250,250,0.75)'; c.lineWidth = 0.8; for (var i = 0; i < 2; i++) { var u = (time * 0.8 + i * 0.5) % 1; c.globalAlpha = 0.8 * (1 - u); c.beginPath(); c.ellipse(q.sx, q.sy, 6 + u * 9, 2.6 + u * 4, 0, 0, 7); c.stroke(); } c.restore();
  }
  function figure(q, draw) { return { draw: function (c) { if (World.height(world, q.sx, q.sy) > 0) Props.under(c, q.sx, q.sy, 24 * ((q.row && q.row.size) || 1)); wade(c, q, draw); } }; }
  function draw(c, dt) {
    var v = R.view, st = Sun.state(hour), low = -st.side * st.low, x0, y0, p; Sheets.tick(dt); Hud.tick(dt); c.fillStyle = '#1b2a2c'; c.fillRect(0, 0, v.w, v.h); if (!ready) { Hud.text(c, 'One moment', v.w / 2, v.h / 2, 12, { align: 'center' }); return; }
    look(Loop.share); Life.tick(Admin.isOpen() || WorldMap.isOpen() ? 0 : dt); hearing(dt); for (p in Sheets.sets) Sheets.trim(Sheets.sets[p], R.sheets.rest, ['idle', 'jog', 'walk']);
    seen.forEach(function (t) { if (busy.indexOf(t) < 0) Props.step(t, dt); }); Sheets.warm(c, Sheets.load('hero'), soon.clips, soon); Scene.begin(c, cam, v); Ground.draw(c, cam, v, R.ground.ahead); Ground.water(c, cam, v, time); Sun.ground(c, { x: cam.sx - v.w / 2 - 2, y: cam.sy - v.h / 2 - 2, w: v.w + 4, h: v.h + 4 }, st);
    Sun.shadows(c, st, function (foot) {
      seen.forEach(function (t) { var K = World.KIND[t.kind], s; if (K.soft || K.flat || t.kind === 'fire' || t.fall != null) return; s = Props.size(t); foot(t.x, t.y, Math.max(0, Math.min(1, (s.w / s.h - 1.1) / 0.7)), function (g) { Props.flat(g, t); }); });
      foes.list.forEach(function (q) { if (q.s !== 'dead' && inView(q)) foot(q.sx, q.sy, q.row.body === 'man' ? 0 : 0.5, function (g) { Foes.draw(g, q, q.sx, q.sy, true); }); }); if (!hero.dead) foot(hero.sx, hero.sy, 0, function (g) { Hero.draw(g, hero, R.hero, hero.sx, hero.sy); });
    });
    if ((p = world.K.mist || (Scenes.now() === 'start' && idea.look.mist))) Life.mist(c, cam, v, time, p, world.K.mist ? Math.max(0.6, st.mist) : st.mist);
    seen.forEach(function (t) { Scene.add(t.y + (World.KIND[t.kind].flat ? -30 : 0), { draw: function (cc) { Props.draw(cc, t, time, low, World.height(world, t.x, t.y) > World.BEACH && World.path(world, t.x, t.y) < 0.3); } }); });
    foes.list.forEach(function (q) { if (inView(q)) Scene.add(q.sy, figure(q, function (cc, x, y) { if (q.s === 'dead') cc.globalAlpha = Math.max(0, Math.min(1, (7 - q.at) / 1.5)); var z = q.row.size || 1; Sun.side(cc, x, y, 108 * z, 88 * z, low, function (g) { Foes.draw(g, q, x, y); }); cc.globalAlpha = 1; })); }); Scene.add(hero.sy, figure(hero, function (cc, x, y) { Sun.side(cc, x, y, 108, 88, low, function (g) { Hero.draw(g, hero, R.hero, x, y); }); }));
    if ((smoke += dt) > 0.22) { smoke = 0; seen.forEach(function (t) { if (t.kind === 'fire') Life.burst('smoke', t.x + 2, t.y, 26); }); } Life.items(Scene.add); Scene.flush(c); Scene.end(c);
    Life.air(c, cam, v, time, world.K, st); Sun.draw(c, v, st, lights);
    x0 = cam.sx - v.w / 2; y0 = cam.sy - v.h / 2; foes.list.forEach(function (q) { if (q.seen > 0 && q.s !== 'dead' && inView(q)) Hud.bar(c, q.sx - x0 - 13, q.sy - y0 - (q.row.body === 'man' ? 50 : 34) * (q.row.size || 1), 26, 2.6, q.hp / q.row.hp, '#c9553a'); });
    if ((p = prompt()) && !Admin.isOpen() && !WorldMap.isOpen()) Hud.prompt(c, hero.sx - x0, hero.sy - y0 - 56, 'E', p.say); Hud.draw(c, v, { hero: hero, bag: Object.keys(bag).map(function (k) { return [k, bag[k]]; }), goal: Goal.text(goal) });
    p = { hero: { x: hero.sx, y: hero.sy }, face: hero.look, name: idea.name, marks: marks() }; if (Scenes.opt.map) WorldMap.round(c, v.w - 52, 50, 38, p); WorldMap.draw(c, v, p); Admin.draw(c, v, Input.mouse); if (Scenes.opt.frame) frameTime(c, v, dt);
  }
  function inView(q) { return Math.abs(q.sx - cam.sx) < R.view.w / 2 + 70 && Math.abs(q.sy - cam.sy) < R.view.h / 2 + 90; }
  function marks() { var m = [{ x: world.places.camp.x, y: world.places.camp.y, kind: 'fire' }], g = goal && !goal.done && goal.row.kind === 'reach' ? Goal.placeOf(goal.row.at, { places: world.places, w: world.w, h: world.h, metre: R.metre }) : null; if (g) m.push({ x: g.x, y: g.y, kind: 'goal' }); return m; }
  function frameTime(c, v, dt) { fps.t += dt; fps.n++; fps.worst = Math.max(fps.worst, dt); if (fps.t > 0.5) { fps.say = Math.round(fps.n / fps.t) + ' pictures a second, the slowest ' + (fps.worst * 1000).toFixed(1) + ' ms, the ground ' + Ground.spent.toFixed(1) + ' ms'; fps.t = fps.n = fps.worst = 0; } Hud.text(c, fps.say, 12, 14, 8); }
  function hearing(dt) {                      /* what the place sounds like where he stands, asked three times a second */
    if ((ear -= dt) > 0 || !Sfx.on) return; ear = 0.33; var i, wet = 0, fire = 0, S = idea.sound.place, windy = S === 'desert' || S === 'wind' || world.kind === 'desert' || world.kind === 'snow'; for (i = 0; i < 8; i++) { var a = i * Math.PI / 4; if (World.height(world, hero.x + Math.cos(a) * 110, hero.y + Math.sin(a) * 90) < 0) wet += 0.09; if (World.height(world, hero.x + Math.cos(a) * 260, hero.y + Math.sin(a) * 210) < 0) wet += 0.035; }
    seen.forEach(function (t) { if (t.kind === 'fire') fire = Math.max(fire, 1 - Math.hypot(t.x - hero.x, t.y - hero.y) / 230); }); Sfx.level('shore', world.K.sea ? wet : 0); Sfx.level('fire', Math.max(0, fire) * 0.5); Sfx.level('wind', windy ? 0.5 : 0.1);
    if ((birds -= 0.33) < 0) { birds = 2 + Math.random() * 7; if (world.K.life === 'butterflies' && hour > 4.5 && hour < 21) Sfx.play(wet > 0.5 ? 'gull' : Math.random() < 0.6 ? 'blackbird' : 'warbler', { v: 0.3 + Math.random() * 0.5 }); }
  }

  /* ---- the boards, and the beginning ---- */
  function menu() { var r = [{ label: '', chips: [{ id: 'go', t: 'Go on' }, { id: '!again', t: 'Begin again', tip: 'a new game; the old one is gone' }, { id: 'sound', t: Sfx.on ? 'sound on' : 'sound off', on: Sfx.on }] }, { label: 'Save', chips: [{ id: 'saveFile', t: 'to a file' }, { id: 'loadFile', t: 'from a file' }] }], s = [{ head: 'The game', rows: r }];
    if (RELEASE.admin) s.push({ head: 'For us', rows: [{ label: 'Logs', chips: [{ id: 'errLog', t: 'errors (' + Log.count() + ')' }, { id: 'frameLog', t: 'frames' }, { id: 'settings', t: 'my settings' }] }, { label: 'Test', chips: [{ id: 'board', t: 'the test board (H)' }, { id: 'skip', t: 'draw nothing', on: Loop.skip, tip: 'to measure a change against a near empty frame; Escape and this again brings it back' }] }] });
    s.push({ head: 'The keys', rows: [{ label: 'Go', chips: ['WASD', 'Shift run', 'Space dodge'].map(key) }, { label: 'Hands', chips: ['left button or J strike', 'right button or K guard', 'E use'].map(key) }, { label: 'Look', chips: ['M map', 'Escape this board'].map(key) }] }); return s; }
  function key(t) { return { plain: 1, t: t }; }
  function act(id) {
    var name = saveName(), out, i, k; if (Scenes.act(id, debug())) return; switch (id) {
      case 'go': Admin.close(); break; case 'again': Save.clear(); fresh(); Admin.close(); Hud.title(idea.name, idea.line); break; case 'sound': Sfx.on = !Sfx.on; if (!Sfx.on) Sfx.hush(); else music(); break;
      case 'saveFile': Save.toFile(document, snapshot(), name + '.json'); break; case 'loadFile': i = document.createElement('input'); i.type = 'file'; i.accept = '.json'; i.onchange = function () { if (i.files[0]) Save.fromFile(i.files[0], function (s, why) { if (s) { fresh(); restore(s); Save.write(s); Hud.note('Loaded'); } else Hud.note('Not loaded: ' + why); }); }; i.click(); break;
      case 'errLog': Log.download(document, 'errorlog.txt', Log.errText() || 'no errors'); break; case 'frameLog': Log.download(document, 'framelog.txt', Log.frameText()); break; case 'board': Admin.close(); Admin.toggle('test'); break; case 'skip': Loop.skip = !Loop.skip; break;
      case 'settings': out = []; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (!/save|errlog/i.test(k)) out.push(k + ' = ' + localStorage.getItem(k)); } Log.download(document, 'settings.txt', out.join('\n') || 'nothing kept'); break;
    }
  }
  function saveName() { return RELEASE.saveKey || idea.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'game'; }
  function music() { var f = { calm: 'calm', journey: 'journey', danger: 'danger' }[idea.sound.music]; Sfx.music(f ? 'assets/music/' + f + '.ogg' : null, R.sound.music); }
  function start() {
    cv = document.getElementById('game'); idea = Idea.lay(R, typeof window.IDEA === 'object' ? window.IDEA : {}, World.KINDS); Rules.load(localStorage); document.title = idea.name;
    Log.install(window, localStorage, R.log); Log.state(function () { return hero ? 'hero ' + Math.round(hero.x) + ',' + Math.round(hero.y) + ' ' + (hero.act || (hero.moving ? 'goes' : 'stands')) + ' foes ' + foes.list.length + ' hour ' + Sun.clock(hour) + ' ground ' + Ground.pieces() + (Scenes.now() ? ' scene ' + Scenes.now() : '') + (Admin.isOpen() ? ' board' : '') : ''; }); Log.onError(function (m) { Hud.note('Error: ' + m.slice(0, 60)); });
    if (idea.unknown.length) console.log('data/game.json: this starter does not know ' + idea.unknown.join(', ')); Sfx.setup(R.sound); if (Sfx.mutedByUrl()) Sfx.on = false; Ground.most = R.ground.keep;
    Save.setup({ storage: localStorage, key: saveName() + '.save', version: R.save.version, layoutKey: World.layoutKey(R.world), every: R.save.every, migrate: {} });
    Admin.setup({ sections: function (w) { return w === 'test' ? Scenes.sections(debug()) : menu(); }, act: act, title: function (w) { return w === 'test' ? 'Try' : idea.name; } }); Input.bind(cv, Loop.toLogical);
    if (Sfx.on) ['keydown', 'mousedown'].forEach(function (e) { window.addEventListener(e, function first() { window.removeEventListener(e, first); if (!Sfx.has('swish')) Sfx.load('assets/sounds/basic.js').then(music, function (x) { Log.err('sound', x); }); }); });      /* a browser gives sound only after a key or a click */
    var ask = /[?&]scene=(\w+)/.exec(window.location.search); Loop.setup(update, draw, R); Loop.start(cv, update, draw, R);
    Scenes.begin(ask ? ask[1] : 'start'); if (!ask) { if (!restore(Save.read())) Hud.title(idea.name, idea.line); } else saving = false;
  }
  function debug() {                          /* the console's way in, and the tools': Game.debug().hero.x = 900; .bring('wolf'); .hour(19) */
    return { hero: hero, world: world, cam: cam, foes: foes, goal: goal, bag: bag, rules: R, idea: idea, log: Log, ready: function () { return ready; }, seen: function () { return seen.length; }, snapshot: snapshot, restore: restore, act: act, finish: finish, hit: hurt,
      hour: function (h) { if (h != null) hour = h; return hour; }, still: function (b) { if (b != null) still = b; return still; }, safe: function (b) { if (b != null) safe = b; return safe; }, menu: menu,
      bring: function (k) { var r = Idea.foe(R, { body: k, at: 'near' }); foes.rows.push({ row: r, wait: 0, came: false }); Foes.come(foes, 0, hero, world, R.metre); }, go: function (x, y) { hero.x = x; hero.y = y; cam.x = x; cam.y = y; Scene.hold(cam, world, R.view); Scene.before(hero); Scene.before(cam); } };
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); }
  return { debug: debug, fresh: fresh };
})();
