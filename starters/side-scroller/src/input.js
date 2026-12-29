/* Input: named actions, pressed by a key or by a finger: the rules ask Input.held('left') and Input.pressed('jump') and never know which.
   BIND: an action and the keys that mean it. The arrows, D to jump and A to strike are Robin's for FapleGlory (2026-11-04); W A S D is
   the other hand's layout (Input.hands('wasd'), in the menu). A press counts for exactly one step, also when it came and went between two.
   Each action is held by whoever holds it (two keys, two fingers): it ends when the last one lets go.
   On a phone the left half is a pad that begins where the thumb lands; the buttons stand at the right, and a finger may slide from one to
   the next. Input.finger(id, 'down' | 'move' | 'up', x, y) takes points of the screen. No window at load time: loads in Node. */
var Input = (function () {
  const BIND = {
    arrows: { left: ['ArrowLeft'], right: ['ArrowRight'], up: ['ArrowUp'], down: ['ArrowDown'], jump: ['KeyD', 'Space'], strike: ['KeyA', 'KeyX', 'Mouse0'] },
    wasd: { left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'], up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], jump: ['Space', 'KeyK'], strike: ['KeyJ', 'Mouse0'] },
    both: { menu: ['Escape', 'KeyP'], again: ['KeyR'], enter: ['Enter'] }
  };
  let by = {}, layout = 'arrows', fresh = {}; const holders = {}, fingers = {}, api = { touched: false, buttons: [], split: 400, pad: null };

  function hands(name) { layout = BIND[name] && name !== 'both' ? name : 'arrows'; by = {}; for (const set of [BIND[layout], BIND.both]) for (const a in set) set[a].forEach((k) => { by[k] = a; }); clear(); return layout; }
  function hold(a, who, on) { const h = holders[a] || (holders[a] = new Set()); if (on) { if (!h.size) fresh[a] = true; h.add(who); } else h.delete(who); }
  function key(code, on) { const a = by[code]; if (!a) return false; hold(a, code, on); return true; }
  const held = (a) => !!(holders[a] && holders[a].size), pressed = (a) => !!fresh[a];
  function endStep() { fresh = {}; }
  function clear() { for (const a in holders) holders[a].clear(); for (const id in fingers) delete fingers[id]; api.pad = null; fresh = {}; }

  /* ---- fingers */
  function place(w, h, inset) {              /* where the buttons stand: the thumb of the right hand, jump under it and strike beside it */
    const s = Math.max(58, Math.min(84, h * 0.19)), r = (inset && inset.right) || 0, b = (inset && inset.bottom) || 0; api.split = w * 0.46;
    api.buttons = [{ a: 'jump', x: w - r - s * 0.92, y: h - b - s * 0.95, r: s / 2 }, { a: 'strike', x: w - r - s * 2.12, y: h - b - s * 0.72, r: s / 2 }]; return api.buttons;
  }
  function buttonAt(x, y) { let best = null, d = Infinity; for (const b of api.buttons) { const q = Math.hypot(x - b.x, y - b.y) / b.r; if (q < 1.45 && q < d) { d = q; best = b; } } return best; }
  function finger(id, what, x, y) {
    const who = 'finger' + id; let f = fingers[id]; api.touched = true;
    if (what === 'down') { f = fingers[id] = { pad: x < api.split && !buttonAt(x, y), x0: x, y0: y, on: null }; if (f.pad) api.pad = { x: x, y: y, dx: 0, dy: 0 }; }
    if (!f) return;
    if (what === 'up') { if (f.pad) { ['left', 'right', 'up', 'down'].forEach((a) => hold(a, who, false)); api.pad = null; } if (f.on) hold(f.on, who, false); delete fingers[id]; return; }
    if (f.pad) {
      let dx = x - f.x0, dy = y - f.y0; if (Math.abs(dx) > 46) { f.x0 = x - Math.sign(dx) * 46; dx = Math.sign(dx) * 46; } if (Math.abs(dy) > 46) { f.y0 = y - Math.sign(dy) * 46; dy = Math.sign(dy) * 46; }   /* the pad comes along, so turning round is always a short way */
      hold('left', who, dx < -9); hold('right', who, dx > 9); const steep = Math.abs(dy) > 20 && Math.abs(dy) > Math.abs(dx) * 0.9; hold('up', who, steep && dy < 0); hold('down', who, steep && dy > 0); api.pad = { x: f.x0, y: f.y0, dx: dx, dy: dy };
    } else { const b = buttonAt(x, y), a = b ? b.a : null; if (a !== f.on) { if (f.on) hold(f.on, who, false); if (a) hold(a, who, true); f.on = a; } }
  }

  function bind(area) {                      /* the page's listeners; area: what lies over the picture and takes the fingers */
    window.addEventListener('keydown', (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (key(e.code, true)) { api.touched = false; if (!e.target.closest || !e.target.closest('button')) e.preventDefault(); } });
    window.addEventListener('keyup', (e) => { key(e.code, false); });
    const quiet = () => { if (document.hidden || !document.hasFocus()) clear(); }; window.addEventListener('blur', clear); document.addEventListener('visibilitychange', quiet);   /* a key held while the window is left never comes up */
    area.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') { key('Mouse' + e.button, true); return; } e.preventDefault(); finger(e.pointerId, 'down', e.clientX, e.clientY); finger(e.pointerId, 'move', e.clientX, e.clientY); });
    window.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && fingers[e.pointerId]) finger(e.pointerId, 'move', e.clientX, e.clientY); });
    for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, (e) => { if (e.pointerType === 'mouse') key('Mouse' + e.button, false); else if (fingers[e.pointerId]) finger(e.pointerId, 'up', e.clientX, e.clientY); });
    area.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  hands('arrows');
  return Object.assign(api, { BIND: BIND, hands: hands, layout: () => layout, key: key, held: held, pressed: pressed, endStep: endStep, clear: clear, place: place, finger: finger, bind: bind });
})();
if (typeof module !== 'undefined') module.exports = Input;
