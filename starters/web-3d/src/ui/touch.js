// A thumb on glass: the stick stands where the left thumb lands; the right one drags the view, and its buttons lie round where it rests. A finger that holds a button still turns the
// view as it moves, so that he can guard or draw and look at the same time. The stick pulled out past its ring is a sprint. Buttons come only for what the idea lets the hero do.
import { clamp } from '../rules/maths.js';
import { ICONS } from './icons.js';

export class Touch {
  constructor({ root, canvas, eye, spec, bow }) {
    this.is = matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches); this.stick = null;
    this.fast = false; this.press = {}; this.held = {}; this.live = false; this.eye = eye; this.speed = 1; this.looks = new Map(); this.root = root;
    const can = spec.can, list = [['strike', bow ? 'bow' : 'strike', can.strike], ['guard', bow ? 'aim' : 'guard', can.guard && !bow],
      ['dodge', 'dodge', can.dodge], ['jump', 'jump', can.jump], ['sneak', 'sneak', can.sneak]].filter((b) => b[2]);
    root.innerHTML =
      `<div id="pull"><div id="ring"></div><div id="knob"></div></div><div id="buttons">${list.map(([k, i]) => `<button class="round b-${k}" data-k="${k}" aria-label="${k}">${ICONS[i]}</button>`).join('')}</div>`;
    const pull = root.querySelector('#pull'), ring = root.querySelector('#ring'), knob = root.querySelector('#knob'); let id = null, o = [0, 0];
    const lay = (x, y) => {
      const R = this.R; ring.style.transform = `translate(${o[0]}px, ${o[1]}px) translate(-50%, -50%)`;
      knob.style.transform = `translate(${o[0] + x * R}px, ${o[1] + y * R}px) translate(-50%, -50%)`;
    };
    const home = () => {
      const r = pull.getBoundingClientRect(); this.R = clamp(Math.min(innerWidth, innerHeight) * 0.135, 44, 74); root.style.setProperty('--r', `${this.R}px`);
      o = [r.width * (r.width > r.height ? 0.34 : 0.44), r.height - this.R * 1.55 - 8]; lay(0, 0); root.dataset.pull = '';
    };
    this.home = home; addEventListener('resize', home); requestAnimationFrame(home);
    pull.addEventListener('pointerdown', (e) => {
      if (!this.live || id !== null) return; e.preventDefault(); id = e.pointerId; pull.setPointerCapture(id); const r = pull.getBoundingClientRect();
      o = [clamp(e.clientX - r.left, this.R * 0.8, r.width - this.R * 0.5), clamp(e.clientY - r.top, this.R * 0.8, r.height - this.R * 0.9)];
      root.dataset.pull = 'on'; move(e);
    });
    const move = (e) => {
      if (e.pointerId !== id) return; const r = pull.getBoundingClientRect();
      let x = (e.clientX - r.left - o[0]) / this.R, y = (e.clientY - r.top - o[1]) / this.R; const l = Math.hypot(x, y); this.fast = l > 1.32 && -y > l * 0.35;
      if (l > 1.45) { const k = (l - 1.45) / l * this.R; o[0] += x * k; o[1] += y * k; x *= 1.45 / l; y *= 1.45 / l; }
      root.dataset.fast = this.fast ? 'on' : ''; lay(x, y); const m = Math.hypot(x, y), n = m < 0.14 ? 0 : Math.min(1, m);
      this.stick = [m ? x / m * n : 0, m ? -y / m * n : 0];
    }, up = (e) => { if (e.pointerId !== id) return; id = null; this.stick = null; this.fast = false; root.dataset.fast = ''; home(); };
    pull.addEventListener('pointermove', move); pull.addEventListener('pointerup', up); pull.addEventListener('pointercancel', up);
    // ---- the view ---- a finger on the open picture, or one that holds a button
    const from = (e) => this.looks.set(e.pointerId, [e.clientX, e.clientY]), turn = (e) => {
      const w = this.looks.get(e.pointerId); if (!w || !this.live) return; eye.turn(e.clientX - w[0], e.clientY - w[1], 1.55 * this.speed); w[0] = e.clientX;
      w[1] = e.clientY;
    }, end = (e) => this.looks.delete(e.pointerId);
    canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch') { from(e); canvas.setPointerCapture(e.pointerId); } });
    canvas.addEventListener('pointermove', turn); canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
    for (const b of root.querySelectorAll('.round')) {
      const k = b.dataset.k, off = (e) => { if (this.held[k] !== e.pointerId) return; this.held[k] = null; b.classList.remove('on'); end(e); };
      b.addEventListener('pointerdown', (e) => {
        if (!this.live) return; e.preventDefault(); b.setPointerCapture(e.pointerId); this.held[k] = e.pointerId; this.press[k] = true; b.classList.add('on');
        from(e);
      });
      b.addEventListener('pointermove', (e) => { if (this.held[k] === e.pointerId) turn(e); }); b.addEventListener('pointerup', off);
      b.addEventListener('pointercancel', off); b.addEventListener('contextmenu', (e) => e.preventDefault());
    }
    this.letStick = () => { id = null; this.stick = null; this.fast = false; };
  }
  set(live) { this.live = live; }
  let() {
    this.letStick(); this.held = {}; this.press = {}; this.looks.clear(); this.root.querySelectorAll('.on').forEach((b) => b.classList.remove('on'));
    this.root.dataset.fast = ''; if (this.R) this.home();
  }
}
