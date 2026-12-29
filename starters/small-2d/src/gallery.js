// The page gallery.html: everything that can be named in an idea, drawn with its name under it. ?kind=snow ?hour=20 ?only=figures|things|props|cars
import { makeLook } from './look/look.js';
import { newScale, words } from './look/ink.js';
import { BODIES, HATS, PITCH, WEAPONS, WEAR, figure } from './look/figure.js';
import { SHAPES, thing } from './look/things.js';
import { PLACES } from './look/places.js';
const q = new URLSearchParams(location.search), kind = q.get('kind') ?? 'meadow', only = q.get('only');
const L = makeLook({ world: { kind, hour: q.has('hour') ? +q.get('hour') : 12 } }), k = +(q.get('scale') ?? 2);
newScale(k);
const W = innerWidth / k, cv = document.getElementById('c'), items = [];
const add = (name, w, h, draw) => items.push({ name, w, h, draw });
if (!only || only === 'figures') {
  for (const b of BODIES) add(b, 70, 74, (c, x, y) => { figure(c, x - 12, y, L, { body: b, size: b === 'man' || b === 'robot' ? 48 : 34, yaw: 0.5, t: 0.3, phase: 0.1, speed: 0.9 }); });
  for (const b of ['man', 'wolf', 'boar', 'sheep', 'cat', 'crab']) for (const yaw of [Math.PI / 2, 0, -Math.PI / 2, 2.4]) add(`${b} from above`, 62, 74, (c, x, y) => figure(c, x, y, L, { body: b, size: b === 'man' ? 46 : 32, yaw, pitch: PITCH.top, t: 0.3, phase: 0.1, speed: 0.6, cape: b === 'man', weapon: 'sword' }));
  for (const h of HATS) add('hat ' + h, 60, 74, (c, x, y) => figure(c, x, y, L, { size: 48, yaw: 0.7, hat: h, t: 0.4, tint: '#a8452f' }));
  for (const h of WEAR) add('wear ' + h, 60, 74, (c, x, y) => figure(c, x, y, L, { size: 48, yaw: 1.1, wear: h, t: 0.4, tint: '#3f8f6a', beard: h === 'coat', scarf: h === 'shirt', pack: h === 'tunic', cape: h === 'armour' }));
  for (const w of WEAPONS) for (const s of [null, 0.32]) add(w + (s ? ' strikes' : ''), 70, 78, (c, x, y) => figure(c, x - 8, y, L, { size: 46, yaw: 0.4, weapon: w, strike: s, t: 0.4, tint: '#7a4b8c', carry: w === 'basket' }));
  for (const [n, o] of Object.entries({ rising: { air: -1 }, falling: { air: 1 }, hurt: { hurt: 1 }, cheer: { cheer: true }, lands: { squash: 1 }, falls: { down: 1 }, 'half down': { down: 0.5 }, warns: { warn: 1, weapon: 'club' }, flash: { flash: 0.7 } })) add(n, 66, 78, (c, x, y) => figure(c, x, y, L, { size: 46, yaw: 0.5, t: 0.4, cape: true, ...o }));
}
if (!only || only === 'things') for (const n in SHAPES) add(n, 46, 52, (c, x, y) => thing(c, n, x, y - 18, 15, L));
const more = await import('./look/props.js').catch(() => null), cars = await import('./look/car.js').catch(() => null);
if (more && (!only || only === 'props')) for (const n of more.PROPS) add(n, 92, 100, (c, x, y) => more.prop(c, n, x, y, 1, L, { t: 0.5 }));
if (cars && (!only || only === 'cars')) for (const n of cars.CARS) for (const a of [0, 0.8, 2.2, -1.2]) add(n, 84, 78, (c, x, y) => cars.car(c, x, y - 26, L, { kind: n, a, long: 50, brake: a > 2, steer: 0.5 }));
let x = 0, y = 0, row = 0;
for (const i of items) { if (x + i.w > W) { x = 0; y += row; row = 0; } i.x = x; i.y = y; x += i.w; row = Math.max(row, i.h + 12); }
cv.width = innerWidth; cv.height = (y + row + 10) * k; const c = cv.getContext('2d'); c.scale(k, k); c.fillStyle = L.ground[0]; c.fillRect(0, 0, W, cv.height);
for (const i of items) { i.draw(c, i.x + i.w / 2, i.y + i.h - 8); words(c, i.name, i.x + i.w / 2, i.y + i.h + 3, { size: 7, font: L.font, fill: L.ink, max: i.w }); }
window.dev = { ready: true, kinds: Object.keys(PLACES), height: cv.height };
