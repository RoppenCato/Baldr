// What the hand feels, in numbers: a change here is a change of the handling, and has to be meant.
import test from 'node:test';
import assert from 'node:assert/strict';
import { WAYS } from '../src/ways/index.js';
import { fill } from '../src/idea.js';
import * as hands from '../src/base/hands.js';
import { head } from '../src/base/sound.js';
import { SOUNDS } from '../src/sounds.js';
const none = { x: 0, y: 0, taps: [] };
const flat = (extra = {}) => fill({ play: 'side', foes: [], levels: [[...Array(9).fill('.'.repeat(60)), '.S' + '.'.repeat(56) + 'F.', '#'.repeat(60)]], ...extra });
const on = (s, h, n, dt = 1 / 120) => { const ev = []; for (let i = 0; i < n; i++) ev.push(...WAYS.side.step(s, dt, typeof h === 'function' ? h(i) : h)); return ev; };
if (WAYS.side) {
  test('side: the jump is as high and as long as its numbers say, and a short press jumps lower', () => {
    const up = (hold) => { const s = WAYS.side.make(flat(), 1, 0, null, {}); on(s, none, 40); const y0 = s.p.y; let top = y0, t = 0; on(s, (i) => { top = Math.min(top, s.p.y); if (s.p.y < y0 - 0.5) t = i / 120; return { ...none, a: i < hold, ap: i === 0 }; }, 120); return { high: y0 - top, t }; };
    const full = up(100), short = up(6); assert.ok(full.high > 68 && full.high < 78, `high ${full.high}`); assert.ok(full.t > 0.55 && full.t < 0.8, `time ${full.t}`); assert.ok(short.high < full.high * 0.75, `short ${short.high}`);
  });
  test('side: a press a tenth of a second before the ground is kept', () => { const s = WAYS.side.make(flat(), 1, 0, null, {}); on(s, none, 40); on(s, (i) => ({ ...none, a: i < 60, ap: i === 0 }), 2); let n = 0; while (s.p.vy < 0 || s.p.y < s.p.py - 0.01 || !s.p.ground) { on(s, none, 1); if (++n > 300) break; if (s.p.vy > 0 && n > 60 && !s.sent) { s.sent = true; } } const land = n; const q = WAYS.side.make(flat(), 1, 0, null, {}); on(q, none, 40); on(q, (i) => ({ ...none, a: i < 60, ap: i === 0 }), 2); on(q, none, land - 10); const ev = on(q, (i) => ({ ...none, a: true, ap: i === 0 }), 14); assert.ok(ev.some((e) => e.e === 'jump'), 'the early press was lost'); });
  test('side: at full speed within a tenth of a second', () => { const s = WAYS.side.make(flat(), 1, 0, null, {}); on(s, none, 40); on(s, { ...none, x: 1 }, 12); assert.ok(s.p.vx > 170, `${s.p.vx}`); });
}
test('a held button lets go when the finger lifts, not when it slides away', () => { hands.fit({ w: 360, h: 780 }); hands.setup({ stick: 'free', buttons: [{ id: 'a', label: 'strike' }] }); hands.TOUCH.on = true; const b = hands.buttons()[0]; hands.point('down', 1, b.x, b.y, true); hands.point('move', 1, b.x - 150, b.y - 200); assert.ok(hands.isHeld('a')); hands.point('up', 1, 0, 0); assert.ok(!hands.isHeld('a')); });
test('a thumb that comes down pulls its stick along, so turning about is one short pull', () => { hands.clear(); hands.point('down', 1, 80, 600, true); hands.point('move', 1, 200, 600); assert.ok(hands.stick().x > 0.9); hands.point('move', 1, 145, 600); assert.ok(hands.stick().x < 0, `${hands.stick().x}`); hands.point('up', 1, 0, 0); });
test('two keys for one way, one let go: he runs on; the window loses the keyboard: he stands', () => { hands.clear(); hands.key('ArrowRight', true); hands.key('KeyD', true); hands.key('ArrowRight', false); assert.equal(hands.wishes().x, 1); hands.drop(); assert.equal(hands.wishes().x, 0); });
test('a sound that answers a press begins where it is loud; one that nobody waits for begins at its beginning', () => { assert.equal(head({ press: true }, { loud: 0.01 }), 0); assert.ok(Math.abs(head({ press: true }, { loud: 0.24 }) - 0.225) < 1e-9); assert.ok(Math.abs(head({ press: true }, { loud: [0.1, 0.3] }, 1) - 0.285) < 1e-9); assert.equal(head({}, { loud: 0.24 }), 0); assert.equal(head({ skip: 0.4, press: true }, { loud: 0.1 }), 0.4); assert.equal(head(undefined, undefined), 0); for (const n of ['jump', 'swing', 'tap']) assert.ok(SOUNDS[n].press, n); });
