// What his hands ask for, from keys and mouse, a pad, or a thumb on glass (touch.js), as one plain thing the rules read (src/rules/hero.js tells what each word means).
// A press is kept until a step has taken it: none is lost between two pictures.
export const KEYS = {      // change them here; a second key beside the first wherever a hand may want it
  up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'], jump: ['Space'], dodge: ['KeyQ', 'AltLeft'], sneak: ['KeyC', 'KeyZ'], strike: ['KeyF', 'Enter'], guard: ['KeyE'],
    menu: ['Escape', 'KeyP'], view: ['KeyV'],
};
/** What stands on the board of controls: [what, key, on the pad, which of the idea's `can` it needs]. */
export const TOLD = [['Go', 'W A S D', 'left stick'], ['Look', 'the mouse', 'right stick'], ['Strike', 'left button', 'X', 'strike'],
  ['A great blow', 'left, held', 'X, held', 'strike'], ['Guard', 'right button', 'LT', 'guard'], ['Dodge', 'Q', 'B', 'dodge'], ['Jump', 'Space', 'A', 'jump'],
  ['Sprint', 'Shift', 'left stick in', 'sprint'], ['Sneak', 'C', 'right stick in', 'sneak'], ['Behind him, or his eyes', 'V', ''],
  ['Tell what is wrong, by voice', 'N', ''], ['Menu', 'Esc', 'Start']];
const BOW = { Strike: ['Draw and loose', 'left, held', 'X, held'], 'A great blow': null, Guard: ['Aim, then left', 'right button', 'LT'] };
export const told = (can, bow) => TOLD.filter((r) => !r[3] || can[r[3]]).flatMap((r) => (bow && r[0] in BOW ? (BOW[r[0]] ? [BOW[r[0]]] : []) : [r]));

export class Hands {
  constructor({ canvas, eye, spec, touch, on }) {
    this.canvas = canvas; this.eye = eye; this.spec = spec; this.touch = touch; this.on = on; this.down = new Set();
    this.mouse = { strike: false, guard: false }; this.press = {}; this.sneaks = false; this.speed = 1; this.live = false; this.point = null;
    this.kind = touch.is ? 'touch' : 'keys'; this.pad = {}; this.off = [];
    const hear = (o, n, f, x) => { o.addEventListener(n, f, x); this.off.push(() => o.removeEventListener(n, f, x)); },
      key = (c) => Object.keys(KEYS).find((k) => KEYS[k].includes(c));
    hear(window, 'keydown', (e) => {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.composedPath()[0]?.tagName || '')) return; const k = key(e.code);
      // the browser's own: save the page, a bookmark, find. (Ctrl+W cannot be refused: main.js asks before the page is left)
      if (this.live && (e.ctrlKey || e.metaKey) && ['KeyS', 'KeyD', 'KeyF', 'KeyE', 'KeyP', 'KeyA', 'KeyG'].includes(e.code)) e.preventDefault();
      if (!k) return; if (k === 'menu') { if (!e.repeat) this.on.menu(); return; } if (!this.live) return; e.preventDefault(); this.is('keys');
      if (e.repeat) return; this.down.add(k); this.pressed(k);
    });
    hear(window, 'keyup', (e) => { const k = key(e.code); if (k) this.down.delete(k); }); hear(window, 'blur', () => this.let());
    hear(canvas, 'pointerdown', (e) => {
      if (!this.live || e.pointerType === 'touch') return; e.preventDefault(); this.is('keys'); if (e.button > 2) return;
      if (this.eye.view !== 'above' && !document.pointerLockElement && !this.cannot) { this.lock(); return; }      // the first click only takes the mouse
      const k = e.button === 2 ? 'guard' : e.button === 0 ? 'strike' : null; if (k) { this.mouse[k] = true; this.pressed(k); }
    });
    hear(window, 'pointerup', (e) => { if (e.pointerType === 'touch') return; if (e.button === 0) this.mouse.strike = false; if (e.button === 2) this.mouse.guard = false; });
    hear(window, 'pointermove', (e) => {
      if (e.pointerType === 'touch') return; this.point = [e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2];
      if (this.live && (document.pointerLockElement || (this.cannot && e.buttons))) if (Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400)
        this.eye.turn(e.movementX, e.movementY, this.speed);
    });
    // the thumb's buttons would leave the page
    for (const n of ['mousedown', 'mouseup', 'auxclick']) hear(window, n, (e) => { if (e.button > 2 && this.live) e.preventDefault(); });
    hear(canvas, 'contextmenu', (e) => e.preventDefault());
    hear(canvas, 'wheel', (e) => { if (!this.live) return; e.preventDefault(); this.eye.wheel(Math.sign(e.deltaY)); }, { passive: false });
    hear(document, 'pointerlockchange', () => {
      if (document.pointerLockElement) this.held = true;
      else if (this.held) { this.held = false; this.let(); if (this.live && !this.letting) this.on.menu(); this.letting = false; }
    });
  }
  is(kind) { if (this.kind !== kind) { this.kind = kind; this.on.kind?.(kind); } }
  lock() {
    if (this.touch.is && this.kind === 'touch') return;
    try { const p = this.canvas.requestPointerLock({ unadjustedMovement: false }); p?.catch?.(() => { this.cannot = true; }); } catch { this.cannot = true; }
  }
  /** The game stops or goes on. */
  set(live) { this.live = live; this.let(); this.touch.set(live); if (!live && document.pointerLockElement) { this.letting = true; document.exitPointerLock(); } }
  let() { this.down.clear(); this.mouse.strike = this.mouse.guard = false; this.press = {}; this.touch.let(); }
  pressed(k) { if (k === 'sneak') this.sneaks = !this.sneaks; else if (k === 'view') this.on.view(); else this.press[k] = true; }

  /** What he asks for in this step, and the presses with it (which are then taken). */
  read(G) {
    const D = this.down, T = this.touch, e = this.eye, P = this.P, bow = G.hero.weapon === 'bow';
    let x = (D.has('right') ? 1 : 0) - (D.has('left') ? 1 : 0), z = (D.has('up') ? 1 : 0) - (D.has('down') ? 1 : 0); const l = Math.hypot(x, z);
    if (l > 1) { x /= l; z /= l; }
    if (T.stick) { x = T.stick[0]; z = T.stick[1]; } if (P && Math.hypot(P.x, P.z) > 0.16) { x = P.x; z = P.z; }
    for (const k of Object.keys(T.press)) this.pressed(k); T.press = {};
    const sprint = D.has('sprint') || T.fast || P?.sprint || false; if (sprint && G.hero.pace > 3) this.sneaks = false;
    const I = {
      x, z, yaw: e.yaw, pitch: e.pitch, sprint, sneak: this.sneaks, strike: D.has('strike') || this.mouse.strike || !!T.held.strike || !!P?.strike,
      guard: D.has('guard') || this.mouse.guard || !!T.held.guard || !!P?.guard, press: this.press, aim: null,
      help: this.kind === 'touch' ? 1 : this.kind === 'pad' ? 0.7 : 0
    };
    this.press = {};
    if (e.view === 'above') {      // he goes by the picture and looks where the mouse is; with a thumb or a pad he looks where he goes
      const h = G.hero, w = [x, -z];
      if (this.kind === 'keys' && this.point) { const a = e.aim(G, this.point[0], this.point[1]); I.aim = a; I.yaw = Math.atan2(a[0] - h.p[0], a[2] - h.p[2]); }
      else I.yaw = Math.hypot(x, z) > 0.2 ? Math.atan2(w[0], w[1]) : h.yaw; const s = Math.sin(I.yaw), c = Math.cos(I.yaw); I.z = w[0] * s + w[1] * c;
      I.x = -w[0] * c + w[1] * s; I.pitch = 0;
    } else if (bow || G.hero.weapon === 'staff') I.aim = e.aim(G);
    return I;
  }
  /** Each picture: the pad is asked, and its right stick turns the view as smoothly as the screen draws. */
  frame(dt) { this.P = this.readPad(dt); }
  readPad(dt) {
    const g = [...(navigator.getGamepads?.() || [])].find((p) => p && p.connected && p.mapping === 'standard'); if (!g) return null;
    const b = (i) => !!g.buttons[i] && (g.buttons[i].pressed || g.buttons[i].value > 0.4), was = this.pad,
      now = { jump: b(0), dodge: b(1), strike: b(2) || b(5) || b(7), guard: b(4) || b(6), menu: b(9), sprint: b(10), sneak: b(11), view: b(3) },
      ax = (i) => { const v = g.axes[i] || 0, m = Math.max(0, Math.abs(v) - 0.12) / 0.88; return Math.sign(v) * m; };
    if (Object.values(now).some(Boolean) || Math.hypot(ax(0), ax(1), ax(2), ax(3)) > 0.3) this.is('pad');
    for (const k of ['jump', 'dodge', 'strike', 'sneak', 'view']) if (now[k] && !was[k]) this.pressed(k); if (now.menu && !was.menu) this.on.menu();
    if (!this.live) { if (now.jump && !was.jump) this.on.yes?.(); this.press = {}; }
    this.fastPad = now.sprint && !was.sprint ? !this.fastPad : this.fastPad && Math.hypot(ax(0), ax(1)) > 0.5; this.pad = now;
    const cx = ax(2), cy = ax(3), k = dt / 0.0032 * 3.1; if (this.live) this.eye.turn(cx * Math.abs(cx) * k, cy * Math.abs(cy) * k * 0.7, this.speed);
    return { x: ax(0), z: -ax(1), strike: now.strike, guard: now.guard, sprint: this.fastPad };
  }
  drop() { this.off.forEach((f) => f()); }
}
