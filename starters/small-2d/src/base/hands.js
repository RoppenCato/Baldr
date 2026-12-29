// What the player wants, from fingers, mouse, keys and a gamepad alike. The rules see wishes only, and a bot sets the same ones:
//   { x, y } the way he wants to go, -1 to 1;  a, b: the two buttons are held;  ap, bp: they went down since the last step;
//   taps: [{ x, y }] presses in the game's own units;  drag: { x, y } | null, a finger that lies on the screen.
// What was felt in our games, kept here once and for all:
//   a held button lets go when THAT finger lifts, not when it slides off its disc;  the stick appears where the thumb came down and its base
//   follows the thumb (Drok), so that turning about needs one short pull;  keys are dropped when the window loses the keyboard;
//   a press stays until a step of the rules has taken it, however short it was.
const KEYS = {
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  a: ['Space', 'KeyJ', 'KeyZ'], b: ['KeyK', 'KeyX', 'ShiftLeft', 'ShiftRight'], go: ['Enter', 'Space'], pause: ['Escape', 'KeyP'], again: ['KeyR'],
};
const REACH = 46, DEAD = 7;            // of the free stick (Drok, not yet felt by Robin's thumb)
const SIDE_REACH = 24, SIDE_DEAD = 5;  // of left and right: one pad the thumb slides across

export const TOUCH = { on: false };
const held = new Set(), fresh = new Set(), fingers = new Map(), codes = {}; // codes: which keys hold a name down; letting go of one of two keeps it
let taps = [], cfg = { stick: 'free', buttons: [] }, view = { w: 360, h: 640 };

export function setup(o) { cfg = { stick: 'free', buttons: [], ...o }; clear(); }
export function fit(v) { view = v; }
export function clear() { drop(); fresh.clear(); taps = []; }

export function key(code, down) {
  let known = false;
  for (const name in KEYS) if (KEYS[name].includes(code)) { known = true; press(name, down, code); }
  return known;
}
function press(name, down, code = name) {
  const set = (codes[name] ??= new Set());
  if (down) { if (!held.has(name)) fresh.add(name); held.add(name); set.add(code); } else { set.delete(code); if (!set.size) held.delete(name); }
}
export function drop() { for (const n in codes) codes[n].clear(); held.clear(); fingers.clear(); } // the window lost the keyboard: nothing is held any more

export function buttons() { // where the round buttons lie, thumb-wide, in the lower right corner
  const r = 35, w = view.w, h = view.h, places = [[w - r - 20, h - r - 34], [w - r * 3 - 36, h - r - 18], [w - r - 20, h - r * 3 - 52]];
  return cfg.buttons.map((b, i) => ({ ...b, r, x: places[i][0], y: places[i][1] }));
}
export function point(kind, id, x, y, touch = false) {
  if (kind === 'down') {
    if (touch) TOUCH.on = true;
    const all = TOUCH.on ? buttons() : [];
    let b = all.find((q) => Math.hypot(x - q.x, y - q.y) <= q.r + 12) ?? null;
    if (!b && all.length && cfg.stick === 'sideways' && x > view.w / 2) b = all.reduce((m, q) => (Math.hypot(x - q.x, y - q.y) < Math.hypot(x - m.x, y - m.y) ? q : m)); // a thumb that misses the disc still jumps
    fingers.set(id, { id, x, y, x0: x, y0: y, bx: x, by: y, moved: 0, button: b?.id });
    if (b) fresh.add(b.id); else taps.push({ x, y });
    return b?.id ?? null;
  }
  const f = fingers.get(id);
  if (!f) return null;
  if (kind === 'move') {
    f.x = x; f.y = y; f.moved = Math.max(f.moved, Math.hypot(x - f.x0, y - f.y0));
    const reach = cfg.stick === 'sideways' ? SIDE_REACH : REACH, dx = x - f.bx, dy = cfg.stick === 'sideways' ? 0 : y - f.by, d = Math.hypot(dx, dy);
    if (d > reach) { f.bx += dx * (1 - reach / d); f.by += dy * (1 - reach / d); } // the base comes after the thumb
  } else fingers.delete(id);
  return null;
}
export const isHeld = (name) => held.has(name) || [...fingers.values()].some((f) => f.button === name);
export const isFresh = (name) => fresh.has(name);
export function any() { return fresh.size > 0 || taps.length > 0; }

export function stick() { // the thumb's stick, or null
  if (cfg.stick === 'none') return null;
  for (const f of fingers.values()) {
    if (f.button) continue;
    const side = cfg.stick === 'sideways', reach = side ? SIDE_REACH : REACH, dead = side ? SIDE_DEAD : DEAD;
    let x = f.x - f.bx, y = side ? 0 : f.y - f.by;
    const d = Math.hypot(x, y);
    if (d < dead) { x = 0; y = 0; } else if (side) { x = Math.sign(x); } else { x /= Math.max(d, reach * 0.6); y /= Math.max(d, reach * 0.6); const n = Math.hypot(x, y); if (n > 1) { x /= n; y /= n; } }
    return { x, y, bx: f.bx, by: f.by, fx: f.x, fy: f.y, moved: f.moved, reach };
  }
  return null;
}
function pad() {
  const g = typeof navigator !== 'undefined' && navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
  if (!g) return null;
  const dz = (v) => (Math.abs(v) < 0.18 ? 0 : v), on = (i) => !!g.buttons[i]?.pressed;
  for (const [i, n] of [[0, 'a'], [2, 'b'], [1, 'b'], [9, 'pause'], [7, 'up'], [6, 'down']]) if (on(i) !== (codes[n]?.has('pad' + i) ?? false)) press(n, on(i), 'pad' + i);
  return { x: dz(g.axes[0] || 0) || (on(15) ? 1 : 0) - (on(14) ? 1 : 0), y: dz(g.axes[1] || 0) || (on(13) ? 1 : 0) - (on(12) ? 1 : 0) };
}
// The wishes of this moment. `used` is called after a step of the rules has seen the fresh presses; what no step has seen yet stays.
export function wishes(toGame = (p) => p) {
  const p = pad(), s = stick();
  let x = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), y = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
  if (x && y) { x *= Math.SQRT1_2; y *= Math.SQRT1_2; }
  if (cfg.stick === 'sideways' && x) x = Math.sign(x);
  const keyed = !!(x || y);
  if (!keyed && p && (p.x || p.y)) { x = p.x; y = p.y; } else if (!keyed && s) { x = s.x; y = s.y; }
  let drag = null;
  for (const f of fingers.values()) if (!f.button) { drag = { ...toGame({ x: f.x, y: f.y }), moved: f.moved }; break; }
  return { x, y, keyed, up: held.has('up'), down: held.has('down'), a: isHeld('a'), b: isHeld('b'), ap: fresh.has('a'), bp: fresh.has('b'),
    lp: fresh.has('left'), rp: fresh.has('right'), upp: fresh.has('up'), dp: fresh.has('down'), taps: taps.map(toGame), drag, touch: TOUCH.on };
}
export function used() { fresh.clear(); taps = []; }

// caught(p): the page's own buttons are asked first; what they take, the game never sees.
export function bind(canvas, toView, onGesture, caught = () => false) {
  const w = window, go = () => { try { onGesture(); } catch { /* no sound then */ } };
  canvas.addEventListener('pointerdown', (e) => { go(); const p = toView(e); if (e.pointerType === 'touch') TOUCH.on = true; else if (e.pointerType === 'mouse') TOUCH.on = false; if (!caught(p)) point('down', e.pointerId, p.x, p.y, e.pointerType === 'touch'); try { canvas.setPointerCapture(e.pointerId); } catch { /* fine */ } e.preventDefault(); });
  canvas.addEventListener('pointermove', (e) => { const p = toView(e); point('move', e.pointerId, p.x, p.y); });
  w.addEventListener('pointerup', (e) => { go(); point('up', e.pointerId, 0, 0); });
  w.addEventListener('pointercancel', (e) => point('up', e.pointerId, 0, 0));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  w.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; go(); if (key(e.code, true)) e.preventDefault(); });
  w.addEventListener('keyup', (e) => key(e.code, false));
  w.addEventListener('blur', drop);
}
