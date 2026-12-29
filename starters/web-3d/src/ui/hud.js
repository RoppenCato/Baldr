// What is told on the glass: his life and breath, the goal and where it lies, the foes' names and life, numbers where a blow landed, and a sign at the edge when a blow comes from
// outside the picture. HTML over the canvas: sharp at every size, and nothing is written that has not changed. Signs over things are placed after the eye has moved, on whole points.
import * as THREE from 'three';
import { clamp, lerp, wrap } from '../rules/maths.js';
import { ICONS } from './icons.js';

const PLATES = 8, NUMBERS = 14, EDGES = 3, V = new THREE.Vector3();
const time = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
export class Hud {
  constructor(root, spec, { shoots }) {
    this.root = root; this.spec = spec; this.was = {}; this.nums = []; this.n = 0; this.say = 0; const many = (n, h) => Array.from({ length: n }, () => h).join('');
    root.innerHTML = `<div id="over">${many(PLATES, '<div class="plate"><b></b><i><u></u><s></s></i></div>')}${many(NUMBERS, '<div class="num"></div>')}${many(EDGES, `<div class="edge">${ICONS.way}</div>`)}</div>
      <div id="cross"></div>
      <div id="me"><div class="bar life"><u></u><s></s><b></b></div><div class="bar breath"><s></s></div></div>
      <div id="goal"><span class="what"></span><div class="bar thing" hidden><u></u><s></s></div><span class="count"></span><span class="where"><em>${ICONS.way}</em><small></small></span></div>
      <div id="word"></div>`;
    const q = (s) => root.querySelector(s), all = (s) => [...root.querySelectorAll(s)];
    this.at = {
      plates: all('.plate').map((e) => ({ e, name: e.querySelector('b'), bar: e.querySelector('s'), lag: e.querySelector('u'), shown: 1, id: null })),
      nums: all('.num'), edges: all('.edge'), cross: q('#cross'), life: q('.life s'), lifeLag: q('.life u'), lifeN: q('.life b'), breath: q('.breath s'),
      breathBox: q('.breath'), what: q('.what'), count: q('.count'), where: q('.where'), arrow: q('.where em'), far: q('.where small'), word: q('#word'),
        thing: q('.thing'), thingNow: q('.thing s'), thingLag: q('.thing u'),
      me: q('#me')
    };
    this.at.what.textContent = spec.goal.say; this.at.cross.hidden = !(shoots || spec.view === 'eyes'); this.lag = 1; this.shoots = shoots;
  }
  /** Writes only what has changed. */
  put(key, v, f) { if (this.was[key] !== v) { this.was[key] = v; f(v); } }
  /** A line in the upper middle, for as long as it takes to read it. */
  tell(text, s = 4 + text.length * 0.05) {
    this.at.word.textContent = text; this.at.word.dataset.on = '1'; this.say = s; this.at.what.style.opacity = text === this.spec.goal.say ? 0 : 1;
  }

  see(events, G) {
    for (const e of events) {
      if (e.k === 'hit') this.number(e.at, e.d, e.big || e.unseen ? 'big' : ''); else if (e.k === 'block' && !e.hero) this.number(e.at, 'blocked', 'dull');
      else if (e.k === 'parry') this.number(e.at, 'parried', 'gold');
      else if (e.k === 'ouch') {
        this.number([G.hero.p[0], G.hero.p[1] + 1.75, G.hero.p[2]], e.d, 'red'); this.at.me.classList.remove('hurt'); void this.at.me.offsetWidth;
        this.at.me.classList.add('hurt');
      } else if (e.k === 'mend') this.number([G.hero.p[0], G.hero.p[1] + 1.8, G.hero.p[2]], '+', 'green');
    }
  }
  number(at, text, kind) {
    const e = this.at.nums[this.n], o = { e, at: at.slice(), t: 0, side: (this.n % 3 - 1) * 0.28 }; this.nums = this.nums.filter((q) => q.e !== e);
    this.nums.push(o); this.n = (this.n + 1) % NUMBERS; e.textContent = text; e.className = `num ${kind}`;
  }

  tick(dt, G, cam, eye, a) {
    const h = G.hero, A = this.at, W = innerWidth, H = innerHeight, g = G.goal, put = (at, e, extra = '') => {
      V.set(...at).project(cam);
      if (V.z > 1 || Math.abs(V.x) > 1.15 || Math.abs(V.y) > 1.15) { if (e.style.display !== 'none') e.style.display = 'none'; return false; }
      if (e.style.display !== 'block') e.style.display = 'block';
      e.style.transform = `translate(${Math.round((V.x * 0.5 + 0.5) * W)}px, ${Math.round((0.5 - V.y * 0.5) * H)}px) translate(-50%, -100%)${extra}`;
      return true;
    };
    const life = h.hp / h.max; this.lag = life > this.lag ? life : Math.max(life, this.lag - dt * (h.unhurt > 0.5 ? 0.6 : 0));
    this.put('life', Math.round(life * 200), () => { A.life.style.transform = `scaleX(${life})`; A.life.parentElement.classList.toggle('low', life < 0.3); });
    this.put('lag', Math.round(this.lag * 200), () => { A.lifeLag.style.transform = `scaleX(${this.lag})`; });
    this.put('hp', Math.ceil(h.hp), (v) => { A.lifeN.textContent = v; });
    this.put('breath', Math.round(h.breath), (v) => { A.breath.style.transform = `scaleX(${v / 100})`; A.breathBox.classList.toggle('full', v > 99); });
    // ---- the goal, and where it lies ----
    const count = g.kind === 'last' || (g.kind === 'guard' && !g.count) ? time(g.left) : g.kind === 'reach'
      ? (g.seconds ? time(g.left) : '') : `${Math.min(g.have, g.count)} / ${g.count}${g.seconds ? ` · ${time(g.left)}` : ''}`;
    this.put('count', count, (v) => { A.count.textContent = v; });
    const T = G.thing; this.put('thing', !!T, (v) => { A.thing.hidden = !v; });
    if (T) {
      const v = T.hp / T.max; this.left = v > (this.left ?? 1) ? v : Math.max(v, (this.left ?? 1) - dt * 0.5);
      this.put('left', Math.round(this.left * 200), () => { A.thingLag.style.transform = `scaleX(${this.left})`; });
      this.put('holds', Math.ceil(v * 200), () => { A.thingNow.style.transform = `scaleX(${v})`; });
      this.put('struck', T.hurt < 1.2, (on) => { A.thing.classList.toggle('low', on); });
    }
    let to = null;
    if (g.state === 'on') {
      const off = (p) => Math.hypot(p[0] - h.p[0], p[2] - h.p[2]);
      if (g.kind === 'reach' && g.place) to = [g.place.x, 0, g.place.z]; else if (T) to = T.p;
      else {
        const list = g.kind === 'gather' ? G.finds.filter((f) => !f.got).map((f) => f.p) : g.kind === 'fell'
          ? G.foes.filter((f) => !f.dead && (!g.what || f.name === g.what)).map((f) => f.p) : []; for (const p of list) if (!to || off(p) < off(to)) to = p;
      }
      if (to && off(to) < (g.kind === 'fell' || T ? 9 : 3)) to = null;
      if (to) {
        const d = off(to), turn = -wrap(Math.atan2(to[0] - h.p[0], to[2] - h.p[2]) - eye.yaw);
        this.put('far', Math.round(d), (v) => { A.far.textContent = `${v} m`; });
        this.put('turn', Math.round(turn * 60), () => { A.arrow.style.transform = `rotate(${turn}rad)`; });
      }
    }
    this.put('to', !!to, (v) => { A.where.style.visibility = v ? '' : 'hidden'; });
    this.put('cross', this.shoots && this.spec.view === 'behind' ? h.draw > 0 || h.act?.kind === 'loose' || h.weapon === 'staff' : true,
      (v) => { A.cross.dataset.on = v ? '1' : ''; });
    if (this.shoots) this.put('wide', Math.round((1 - h.draw) * 20), (v) => { A.cross.style.setProperty('--w', v / 20); });
    if (this.say > 0 && (this.say -= dt) <= 0) { A.word.dataset.on = ''; A.what.style.opacity = 1; }
    // ---- names and life over those who have seen him ----
    const near = G.foes.filter((f) => !f.dead && (f.aware || f.hp < f.max)).map((f) => [f, Math.hypot(f.p[0] - h.p[0], f.p[2] - h.p[2])])
      .filter((q) => q[1] < 26).sort((p, q) => p[1] - q[1]).slice(0, PLATES); let edge = 0;
    A.plates.forEach((P, i) => {
      const q = near[i]; if (!q) { if (P.on) { P.on = false; P.e.style.display = 'none'; } return; } const f = q[0]; P.on = true;
      if (P.id !== f.id) { P.id = f.id; P.name.textContent = f.name; P.shown = f.hp / f.max; P.now = null; } const v = f.hp / f.max;
      if (P.now !== v) { P.now = v; P.bar.style.transform = `scaleX(${v})`; } P.shown = Math.max(v, P.shown - dt * 0.9);
      P.lag.style.transform = `scaleX(${P.shown})`; put([lerp(f.q[0], f.p[0], a), lerp(f.q[1], f.p[1], a) + f.tall + 0.22, lerp(f.q[2], f.p[2], a)], P.e);
      P.e.style.opacity = clamp((26 - q[1]) / 6, 0, 1);
    });
    // ---- a blow from outside the picture ----
    for (const f of G.foes) {
      if (f.dead || f.st !== 'wind' || f.on !== 'hero' || edge >= EDGES) continue; V.set(f.p[0], f.p[1] + 1, f.p[2]).project(cam);
      if (V.z < 1 && Math.abs(V.x) < 0.96 && Math.abs(V.y) < 1.05) continue;
      const w = -wrap(Math.atan2(f.p[0] - h.p[0], f.p[2] - h.p[2]) - eye.yaw), r = Math.min(W, H) * 0.30, e = A.edges[edge++]; e.style.display = 'block';
      e.style.transform = `translate(${Math.round(W / 2 + Math.sin(w) * r)}px, ${Math.round(H / 2 - Math.cos(w) * r)}px) translate(-50%, -50%) rotate(${w}rad)`;
    }
    for (let i = edge; i < EDGES; i++) if (A.edges[i].style.display !== 'none') A.edges[i].style.display = 'none';
    // ---- numbers rise from where the blow landed ----
    this.nums = this.nums.filter((o) => {
      o.t += dt; const u = o.t / 0.85; if (u >= 1) { o.e.style.display = 'none'; return false; }
      const k = u < 0.14 ? 0.6 + u / 0.14 * 0.6 : 1.2 - 0.2 * Math.min(1, (u - 0.14) / 0.12), up = 0.25 + 0.75 * (1 - (1 - u) ** 2.2);
      put([o.at[0], o.at[1] + up, o.at[2]], o.e, ` translateX(${Math.round(o.side * 60)}px) scale(${k.toFixed(3)})`);
      o.e.style.opacity = u > 0.6 ? (1 - u) / 0.4 : 1; return true;
    });
  }
}
export { time };
