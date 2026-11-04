/* Game: the page's script, where the bones meet. Sets up the rules, the logs, the sound, the save, the world and the hero; runs
   the frame (update, then draw in one y-sorted list); the E prompt and a first "gather" to show the loop from the world to a
   number to the save; the Admin board on Escape; Game.debug() for the console and the drive script. This is the file a new game
   grows from: keep each system in its own src file and reach it from here. Browser only. */
var Game = (function () {
  var cv, rules, world, hero, cam = { x: 0, y: 0 }, state = { wood: 0, stone: 0, day: 0 }, sheet = null, toasts = [], creatures = [], R;
  function toast(txt) { toasts.push({ t: txt, age: 0 }); }
  function stateText() { return 'hero ' + Math.round(hero.x) + ',' + Math.round(hero.y) + (hero.sprinting ? ' sprint' : hero.moving ? ' walk' : '') + ' cam ' + Math.round(cam.x) + ',' + Math.round(cam.y) + ' things ' + world.things.length + (Admin.isOpen() ? ' menu' : ''); }
  function fresh() {                         /* a new game: the world from its seed, the hero in the middle, one boar wandering */
    world = World.make(rules.world); hero = Hero.make(rules.hero, world.w / 2, world.h / 2); cam.x = hero.x; cam.y = hero.y; state = { wood: 0, stone: 0, day: 0 };
    R = World.rng(rules.world.seed + 1); creatures = [{ kind: 'boar', x: world.w / 2 + 160, y: world.h / 2 + 40, vx: 0, vy: 0, face: 0, r: rules.creature.boar.r, hp: rules.creature.boar.hp, goal: null, wait: 0, t: 0 }];
  }
  function snapshot() { return { hero: { x: hero.x, y: hero.y, face: hero.face }, state: state, things: world.things.map(function (t) { return [t.kind, Math.round(t.x), Math.round(t.y), t.hp]; }), creatures: creatures.map(function (q) { return { kind: q.kind, x: q.x, y: q.y, hp: q.hp }; }) }; }
  function restore(s) {
    if (!s) return false; hero.x = s.hero.x; hero.y = s.hero.y; hero.face = s.hero.face || hero.face; state = s.state || state; cam.x = hero.x; cam.y = hero.y;
    if (s.things) { world.things = s.things.map(function (a) { var K = World.KINDS[a[0]]; return { kind: a[0], x: a[1], y: a[2], r: K.r, hp: a[3], v: (a[1] + a[2]) % 3, s: 1 }; }); }
    if (s.creatures) s.creatures.forEach(function (q, i) { if (creatures[i]) { creatures[i].x = q.x; creatures[i].y = q.y; creatures[i].hp = q.hp; } });
    return true;
  }
  function creatureTick(q, dt) {             /* a wanderer that notices the hero and follows at a distance: the shape every creature grows from */
    var C = rules.creature[q.kind], d = Math.hypot(hero.x - q.x, hero.y - q.y);
    if (d < C.notice) q.goal = { x: hero.x, y: hero.y, follow: true }; else if (q.goal && q.goal.follow) q.goal = null;
    if (!q.goal) { q.wait -= dt; if (q.wait <= 0) { var a = R() * Math.PI * 2, rr = C.wander * (0.4 + R() * 0.6); q.goal = { x: Math.max(20, Math.min(world.w - 20, q.x + Math.cos(a) * rr)), y: Math.max(20, Math.min(world.h - 20, q.y + Math.sin(a) * rr)) }; q.wait = 1.5 + R() * 3; } }
    if (q.goal) { var gx = q.goal.x - q.x, gy = q.goal.y - q.y, gd = Math.hypot(gx, gy), stop = q.goal.follow ? 26 : 4; if (gd > stop) { var sp = C.speed * (q.goal.follow ? 1.4 : 1); q.x += gx / gd * sp * dt; q.y += gy / gd * sp * dt; q.face = Math.atan2(gy, gx); q.t += dt; } else if (!q.goal.follow) q.goal = null; }
    var p = World.collide(world, q.x, q.y, q.r); q.x = p.x; q.y = p.y;
  }
  function drawCreature(c, q) {              /* a stand-in boar: a dark oval with a snout and the facing */
    Sheets.shadow(c, q.x, q.y, q.r); c.fillStyle = '#4a3a30'; c.strokeStyle = '#1e1612'; c.lineWidth = 1.2; c.beginPath(); c.ellipse(q.x, q.y - 7, 13, 8, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    c.beginPath(); c.arc(q.x + Math.cos(q.face) * 12, q.y - 7 + Math.sin(q.face) * 5, 4.5, 0, Math.PI * 2); c.fill(); c.stroke();
  }
  function promptAt() { var t = World.near(world, hero.x, hero.y, rules.prompt.reach); return t ? { t: t, say: (t.kind === 'tree' ? 'Chop' : 'Break') } : null; }
  function use() {                           /* E: the first verb, so the loop from the world to the bag to the save is there to copy */
    var p = promptAt(); if (!p) return; var t = p.t, K = World.KINDS[t.kind]; t.hp--; Sfx.play(t.kind === 'tree' ? 'chop' : 'clink');
    if (t.hp <= 0) { World.remove(world, t); state[K.gives] += 3; toast('+3 ' + K.gives); Save.write(snapshot()); } else toast(K.name + ': ' + t.hp + ' more');
  }
  function update(dt) {
    if (Input.pressed('menu')) Admin.toggle();
    if (Admin.isOpen()) { if (Input.pressed('up')) Admin.key('up'); if (Input.pressed('down')) Admin.key('down'); if (Input.pressed('use')) Admin.key('use'); if (Input.mouse.fresh) Admin.click(Input.mouse.x, Input.mouse.y); Input.endFrame(); return; }
    Hero.update(hero, dt, Input, rules.hero, { collide: function (x, y, r) { return World.collide(world, x, y, r); } });
    creatures.forEach(function (q) { creatureTick(q, dt); });
    if (Input.pressed('use')) use();
    Scene.follow(cam, hero, dt, rules.camera, world, rules.view);
    Save.tick(dt, snapshot);
    for (var i = toasts.length - 1; i >= 0; i--) { toasts[i].age += dt; if (toasts[i].age > 3) toasts.splice(i, 1); }
    Input.endFrame();
  }
  function draw(c) {
    var v = rules.view; c.fillStyle = '#111'; c.fillRect(0, 0, v.w, v.h);
    Scene.begin(c, cam, v); World.drawGround(c, world, cam, v);
    world.things.forEach(function (t) { if (Scene.visible(cam, v, t.x, t.y, 60)) Scene.add(t.y, function (cc) { World.drawThing(cc, t); }); });
    creatures.forEach(function (q) { if (Scene.visible(cam, v, q.x, q.y, 40)) Scene.add(q.y, function (cc) { drawCreature(cc, q); }); });
    Scene.add(hero.y, function (cc) { Hero.draw(cc, hero, sheet); });
    Scene.flush(c); Scene.end(c);
    var p = promptAt(); if (p) { var s = Scene.toScreen(cam, v, hero.x, hero.y); c.font = 'bold 8px Georgia, serif'; c.textAlign = 'center'; c.fillStyle = 'rgba(20,16,12,0.8)'; var tw = c.measureText('E  ' + p.say + ' ' + World.KINDS[p.t.kind].name).width + 12; c.beginPath(); c.roundRect(s.x - tw / 2, s.y - 52, tw, 13, 4); c.fill(); c.fillStyle = '#f6e2b8'; c.fillText('E  ' + p.say + ' ' + World.KINDS[p.t.kind].name, s.x, s.y - 43); }
    c.font = '8px Georgia, serif'; c.textAlign = 'left'; c.fillStyle = '#f6e2b8'; c.fillText('wood ' + state.wood + '   stone ' + state.stone, 8, 12);
    c.textAlign = 'right'; c.fillStyle = 'rgba(246,226,184,0.6)'; c.fillText(RELEASE.version, v.w - 8, 12);
    for (var i = 0; i < toasts.length; i++) { c.globalAlpha = Math.min(1, (3 - toasts[i].age) / 0.5); c.textAlign = 'center'; c.fillStyle = '#f6e2b8'; c.fillText(toasts[i].t, v.w / 2, v.h - 30 - i * 11); c.globalAlpha = 1; }
    Admin.draw(c, v);
  }
  function start() {
    cv = document.getElementById('game'); rules = Rules.load(localStorage);
    Log.install(window, localStorage, rules.log); Log.state(stateText); Log.onError(function (m) { toast('Error: ' + m.slice(0, 60)); });
    Sfx.setup(rules.sound); if (Sfx.mutedByUrl()) Sfx.on = false;
    Save.setup({ storage: localStorage, key: RELEASE.saveKey || 'game.save', version: rules.save.version, layoutKey: World.layoutKey(rules.world), every: rules.save.every, migrate: {} });
    fresh(); if (!restore(Save.read())) toast('A new game: WASD to walk, Shift to run, E to use, Escape for the menu');
    sheet = Sheets.load('hero');            /* null until an Art Director's set is packed as assets/sheets/hero.js and listed in index.html */
    Admin.setup({ admin: !!RELEASE.admin, title: function () { return RELEASE.name + ' ' + RELEASE.version; },
      restart: function () { Save.clear(); fresh(); Admin.close(); toast('A new game'); },
      saveFile: function () { Save.toFile(document, snapshot(), (RELEASE.saveKey || 'game') + '.save.json'); },
      loadFile: function () { var inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json'; inp.onchange = function () { if (inp.files[0]) Save.fromFile(inp.files[0], function (s, why) { if (s) { fresh(); restore(s); Save.write(s); toast('Loaded'); } else toast('Not loaded: ' + why); }); }; inp.click(); },
      errLog: function () { Log.download(document, 'errorlog.txt', Log.errText() || 'no errors'); }, frameLog: function () { Log.download(document, 'framelog.txt', Log.frameText()); }, errCount: Log.count,
      settings: function () { var out = [], i, k; for (i = 0; i < localStorage.length; i++) { k = localStorage.key(i); if (/save|errlog|perflog/i.test(k)) continue; out.push(k + ' = ' + localStorage.getItem(k)); } Log.download(document, 'settings.txt', out.join('\n') || 'nothing kept'); },
      sound: function () { Sfx.on = !Sfx.on; }, soundOn: function () { return Sfx.on; }, skip: function () { Loop.skip = !Loop.skip; }, skipOn: function () { return Loop.skip; } }, rules.view);
    Input.bind(cv, Loop.toLogical);
    window.addEventListener('mousedown', function () { Sfx.context(); }, { once: true });   /* the browser allows sound after a gesture */
    Loop.start(cv, update, draw, rules.view);
  }
  function debug() {                        /* the console's way in: Game.debug().hero.x = 100; .place('tree', x, y); .tick(dt); .snapshot() */
    return { hero: hero, world: world, cam: cam, state: state, creatures: creatures, rules: rules, log: Log, input: Input, loop: Loop, toast: toast, snapshot: snapshot, restore: restore,
      place: function (kind, x, y) { var K = World.KINDS[kind]; var t = { kind: kind, x: x, y: y, r: K.r, hp: K.hp, v: 0, s: 1 }; world.things.push(t); return t; }, tick: update, use: use, prompt: promptAt, admin: Admin, save: Save };
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start(); }
  return { debug: debug, start: start };
})();
