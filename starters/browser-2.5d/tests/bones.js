// The bones, in Node: the modules load without a browser, the numbers are what the rules say, the input maps, the facings turn the
// right way, the scene sorts, a save survives a version bump and refuses another layout, the world is the same from its seed,
// the hero moves at his speed, the log marks a spike. Prints values with labels; a line starting with !! is a fault.
const path = require('path'), src = f => require(path.join(__dirname, '..', 'src', f));
const { RULES } = src('rules.js'), Input = src('input.js'), Sheets = src('sheets.js'), Scene = src('scene.js'), Save = src('save.js'), World = src('world.js'), Hero = src('hero.js'), Log = src('log.js'), Admin = src('admin.js');
const fault = (ok, msg) => console.log((ok ? '   ' : '!! ') + msg);

console.log('rules: hero walk ' + RULES.hero.walk + ' sprint ' + RULES.hero.sprint + ' view ' + RULES.view.w + 'x' + RULES.view.h + ' at ' + RULES.view.px + ' px a unit');
fault(RULES.hero.sprint > RULES.hero.walk, 'the sprint is faster than the walk');

Input.key('KeyA', true); let ax = Input.axis(); fault(ax.x === -1 && ax.moving, 'input: A held gives axis x -1 (' + ax.x + ')');
fault(Input.pressed('left'), 'input: left is pressed this frame'); Input.endFrame(); fault(!Input.pressed('left') && Input.held('left'), 'input: after the frame it is held, not pressed');
Input.key('KeyA', false); Input.key('KeyW', true); Input.key('KeyD', true); ax = Input.axis(); fault(Math.abs(Math.hypot(ax.x, ax.y) - 1) < 1e-9, 'input: a diagonal is normalised (' + Math.hypot(ax.x, ax.y).toFixed(3) + ')'); Input.key('KeyW', false); Input.key('KeyD', false);
fault(Input.actionOf('Escape') === 'menu' && Input.actionOf('KeyE') === 'use', 'input: Escape is menu, E is use');

const meta8 = { dirs: 8, frame: { w: 10, h: 10 }, anchor: { x: 5, y: 9 }, anims: { walk: { frames: 12, fps: 12, stride: 36, sheets: {} } } };
const d = f => Sheets.DIRS8[Sheets.dirOf(meta8, f)];
console.log('facings: south ' + d(Math.PI / 2) + ' east ' + d(0) + ' west ' + d(Math.PI) + ' north ' + d(-Math.PI / 2) + ' south-west ' + d(3 * Math.PI / 4));
fault(d(Math.PI / 2) === 's' && d(0) === 'e' && d(Math.PI) === 'w' && d(-Math.PI / 2) === 'n' && d(3 * Math.PI / 4) === 'sw', 'facings turn clockwise from s');
fault(Sheets.frameByDistance(meta8.anims.walk, 36) === 0 && Sheets.frameByDistance(meta8.anims.walk, 18) === 6, 'a stride of 36 over 12 frames: 18 units is frame 6, 36 is frame 0 again');
fault(Sheets.frameAt(meta8.anims.walk, 0.5) === 6, 'half a second at 12 fps is frame 6');

const order = []; Scene.begin({ save() {}, translate() {} }, { x: 0, y: 0 }, { w: 400, h: 250 }); Scene.add(30, () => order.push('b')); Scene.add(10, () => order.push('a')); Scene.add(20, () => order.push('c')); Scene.flush({}); Scene.end({ restore() {} });
fault(order.join('') === 'acb', 'scene: drawn in y order (' + order.join('') + ')');
const cam = Scene.follow({ x: 0, y: 0 }, { x: -500, y: -500 }, 1, RULES.camera, { w: 2400, h: 1600 }, RULES.view);
fault(cam.x === 200 && cam.y === 125, 'scene: the camera stays inside the world (' + cam.x + ',' + cam.y + ')');

const store = (() => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; } }; })();
Save.setup({ storage: store, key: 't.save', version: 1, layoutKey: 'L1', every: 10, migrate: {} });
Save.write({ wood: 3 }); let got = Save.read(); fault(got && got.wood === 3, 'save: a round trip (' + JSON.stringify(got) + ')');
Save.setup({ version: 2, migrate: { 2: s => { s.stone = s.stone || 0; s.wood *= 2; return s; } } }); got = Save.read(); fault(got && got.wood === 6 && got.stone === 0, 'save: the migration to version 2 ran (' + JSON.stringify(got) + ')');
Save.setup({ layoutKey: 'L2' }); got = Save.read(); fault(got === null && /another world layout/.test(Save.why()), 'save: another layout is refused: ' + Save.why());

const w1 = World.make(RULES.world), w2 = World.make(RULES.world);
console.log('world: ' + w1.things.length + ' things, first ' + w1.things[0].kind + ' at ' + Math.round(w1.things[0].x) + ',' + Math.round(w1.things[0].y) + ', ' + w1.blots.length + ' ground blots');
fault(w1.things.length === w2.things.length && w1.things[0].x === w2.things[0].x, 'world: the same seed makes the same world');
fault(w1.things.length >= RULES.world.trees + RULES.world.rocks - 10, 'world: nearly every thing found a spot');
const t0 = w1.things[0], pushed = World.collide(w1, t0.x + 1, t0.y, 8); fault(Math.hypot(pushed.x - t0.x, pushed.y - t0.y) >= t0.r + 8 - 1e-6, 'world: a figure is pushed out of a solid');
fault(World.near(w1, t0.x + 20, t0.y, 40) === t0, 'world: near finds the nearest thing');

const h = Hero.make(RULES.hero, 500, 500), In = { held: a => a === 'right', pressed: () => false, axis: () => ({ x: 1, y: 0, moving: true }) };
for (let i = 0; i < 60; i++) Hero.update(h, 1 / 60, In, RULES.hero, null);
console.log('hero: after 1 s walking right x ' + h.x.toFixed(1) + ' (walk ' + RULES.hero.walk + ', accel first), dist ' + h.dist.toFixed(1) + ', facing ' + d(h.face));
fault(h.x - 500 > RULES.hero.walk * 0.7 && h.x - 500 <= RULES.hero.walk + 1 && d(h.face) === 'e', 'hero: moves at about the walk, facing east');
const still = { held: () => false, pressed: () => false, axis: () => ({ x: 0, y: 0, moving: false }) }; for (let i = 0; i < 60; i++) Hero.update(h, 1 / 60, still, RULES.hero, null);
fault(!h.moving && h.vx === 0, 'hero: stops when the keys are let go');

Log.setup({ spikeMs: 50 }); Log.frame(10, { update: 2, draw: 8 }); Log.frame(70, { update: 60, draw: 10 }); Log.err('test', new Error('a test error'));
fault(/SPIKE 70ms/.test(Log.frameText()), 'log: a 70 ms frame writes a SPIKE line'); fault(Log.count() === 1 && /a test error/.test(Log.errText()), 'log: the error is kept');
Admin.setup({ admin: true, restart: () => {}, errCount: () => 0 }, RULES.view); Admin.toggle(); fault(Admin.isOpen() && Admin.key('down') && Admin.key('menu') === true && !Admin.isOpen(), 'admin: opens, takes keys, Escape closes');
