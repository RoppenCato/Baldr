// Everyone who is seen: what the rules say of him (src/rules) turned into how he stands, goes, strikes and falls. The rules never know of this; nothing here changes them.
//   Person   a man of public/models/people.glb: clothes, head, weapon, shield          Beast   a file with its own movements (wolf, boar)          Blob   a jelly made by code
import * as THREE from 'three';
import { TAU, clamp, lerp, smooth, toward, wrap } from '../rules/maths.js';
import { HERO as K } from '../data/hero.js';
import { FOES } from '../data/foes.js';
import { Figure, gripAt, load } from './figure.js';
import { Back } from './back.js';
import { Body } from './body.js';
import { BLOCK, DRAW, PARRY, POSE, TRACK, boardAt, hop, leap } from './strokes.js';
import { ARMS, String as Cord, TIP, makeArm, makeArrow, makeQuiver, makeShield } from './arms.js';
import { paint } from './shade.js';

const GUARD = { sword: 'blade', axe: 'blade', club: 'blade', spear: 'spear', fists: 'fists', staff: 'staff', bow: 'bow' },
  WIND = { spear: 'windSpear', fists: 'windFists', staff: 'windFists' };
/* His hands while he goes about: at ease, and at a run. m: how much of the hand is led (the rest is the movement's own swing); bob: it goes with his steps. */
const slab = (n, f, p) => ({ p, x: f, y: [-(n[1] * f[2] - n[2] * f[1]), -(n[2] * f[0] - n[0] * f[2]), -(n[0] * f[1] - n[1] * f[0])], e: [0.45, -0.55, -0.7] });
const EASE = {
  arm: { ...slab([0.96, 0.10, 0.26], [-0.22, -0.55, 0.80], [0.36, 0.95, 0.20]), k: 12 },
  sword: { y: [-0.12, -0.42, 0.90], x: [0, -0.90, -0.42], k: 10, m: 0.85 }, axe: { y: [-0.12, -0.30, 0.95], x: [0, -0.95, -0.3], k: 10, m: 0.85 },
  club: { y: [-0.12, -0.42, 0.90], x: [0, -0.90, -0.42], k: 10, m: 0.85 },
  spear: { p: [-0.36, 1.06, 0.20], y: [-0.04, 0.98, 0.18], x: [0, -0.18, 0.98], k: 10, e: [-0.6, -0.5, -0.6], bob: 0.4 },
  staff: { p: [-0.36, 1.06, 0.22], y: [-0.02, 0.99, 0.10], x: [0, -0.10, 0.99], k: 10, e: [-0.6, -0.5, -0.6], bob: 0.4 },
  bow: { p: [0.36, 0.84, 0.10], y: [0, 0.35, 0.94], x: [0.1, -0.94, 0.35], k: 10, e: [0.6, -0.3, -0.8], bob: 0.4 }
};
const RUNS = {
  arm: { ...slab([0.80, 0.10, 0.60], [-0.60, 0.02, 0.80], [0.26, 1.14, 0.34]), k: 14, bob: 1 },
  sword: { y: [-0.16, 0.30, 0.94], x: [0, -0.94, 0.3], k: 12, m: 0.85 }, axe: { y: [-0.16, 0.50, 0.86], x: [0, -0.86, 0.5], k: 12, m: 0.85 },
  club: { y: [-0.16, 0.50, 0.86], x: [0, -0.86, 0.5], k: 12, m: 0.85 },
  spear: { p: [-0.33, 1.04, 0.08], y: [0.04, 0.16, 0.98], x: [0, -0.98, 0.16], k: 12, e: [-0.6, -0.2, -0.8], bob: 1 },
  staff: { p: [-0.33, 1.02, 0.08], y: [0.04, 0.40, 0.90], x: [0, -0.90, 0.40], k: 12, e: [-0.6, -0.2, -0.8], bob: 1 },
  bow: { p: [0.32, 0.98, 0.16], y: [-0.1, 0.45, 0.88], x: [0.1, -0.88, 0.45], k: 12, e: [0.6, -0.3, -0.8], bob: 1 }
};
const HEADS = ['head', 'head_man', 'head_helm', 'head_woman'];

/** Every name that Person.tick reads, with the value that means nothing: { ...REST, at, yaw, vel } is a man who stands, walks or runs by the ground he covers. Give all of it:
 *  a name left out makes him stand wrong and tells no fault. at: his place [x, y, z]; yaw: where he faces; vel: his speed over the ground [x, z], metres a second. */
export const REST = {
  at: [0, 0, 0], yaw: 0, vel: [0, 0], ground: true, vy: 0, lead: 0, way: 0, air: 0, swims: false, sneaks: false,      // ground, vy, lead, way, air: of a jump
  // act: { name (strokes.js), t, dur }; blocked, parried: seconds since
  act: null, wind: 0, draw: 0, gather: null, guard: 0, blocked: 9, parried: 9, dash: null, flinch: 0, dead: false,
  // alarm: 0 at ease, 1 awake, 2 on guard; look: a place; floor: (x, z) => height, for one who is near
  alarm: 0, look: null, pitch: 0, twist: 0, floor: null, puff: 1, warn: 0, fade: 0
};

export class Person {
  constructor(S, { body = 'leather', head = 'head', arm = 'sword', shield = false, size = 1, dyes = {}, shadow = true, paint: P = [] } = {}) {
    const f = this.fig = new Figure(S, {
      wear: [body, ...(head ? [HEADS.includes(head) ? head : 'head'] : []), 'fistR',
        shield || ['spear', 'staff', 'bow', 'fists'].includes(arm) ? 'fistL' : 'looseL'], size, dyes, shadow
    });
    this.S = S; this.arm = arm; this.shield = shield; this.back = new Back(S); this.body = new Body(f, this.back); this.group = f.group;
    this.th = Math.random(); this.idle = Math.random(); this.leg = 0; this.rev = false; this.v = 0; this.w = {}; this.flash = 0;
    this.air = new Float64Array(41); this.fallen = 0; this.swim = 0; this.tip = null;
    if (ARMS[arm]) { const m = makeArm(arm); if (m) f.hold(arm === 'bow' ? 'L' : 'R', m); this.weapon = m; } if (shield) f.hold('arm', makeShield(...P));
    if (arm === 'bow') {
      this.cord = new Cord(); this.weapon.add(this.cord.group); this.arrow = makeArrow(); this.weapon.add(this.arrow); f.hold('quiver', makeQuiver());
      this.hand = 0;
    }
  }
  /** One picture of him, dt seconds after the last. st: REST with what is true of him laid over it. */
  tick(dt, st) {
    const f = this.fig, X = f.X, C = this.S.clips, size = f.size, sn = Math.sin(st.yaw), cs = Math.cos(st.yaw),
      vel = [(st.vel[0] * cs - st.vel[1] * sn) / size, (st.vel[0] * sn + st.vel[1] * cs) / size], v = Math.hypot(...vel);
    // swimming he lies along the water, turned about his chest
    f.group.position.set(st.at[0], st.at[1], st.at[2]); const dive = this.swim * lerp(0.25, 1.12, clamp(v / 2, 0, 1));
    f.group.rotation.set(dive, st.yaw, 0, 'YXZ');
    if (dive > 0.01) {
      const h = 1.42 * size; f.group.position.x -= Math.sin(dive) * sn * h; f.group.position.z -= Math.sin(dive) * cs * h;
      f.group.position.y += (1 - Math.cos(dive)) * h;
    }
    this.flash = Math.max(0, this.flash - dt * 7); f.u.uFlash.value.x = this.flash * 0.5;
    f.u.uFlash.value.y = toward(f.u.uFlash.value.y, st.warn || 0, 14, dt); f.u.uFade.value = st.fade || 0;
    if (st.dead) {
      this.fallen += dt; X.clear(); const u = Math.min(1, this.fallen / C.death.t);
      if (this.fallen < 0.16 && this.last) { X.w = 1; const k = 1 - Math.exp(-24 * dt); X.pose(C.death, u, k / (1 - k)); } else X.pose(C.death, u); X.fk();
      f.carry(); this.string(null); return;
    }
    // ---- the way his legs go: from where he faces, and backwards when that is nearer ----
    this.v = toward(this.v, v, 16, dt); const go = this.v;
    if (v > 0.25) {
      let a = Math.atan2(vel[0], vel[1]); if (Math.abs(a) > (this.rev ? 1.45 : 1.85)) { this.rev = true; a = wrap(a + Math.PI); } else this.rev = false;
      this.leg = wrap(this.leg + wrap(a - this.leg) * (1 - Math.exp(-14 * dt)));
    } else this.leg = toward(this.leg, 0, 10, dt);
    // ---- the movements: his standing, walk, jog and run by his pace, their steps in time with each other, as long as the ground he covers ----
    const W = C.walk, J = C.jog, R = C.run, w = this.w; w.walk = go < W.v ? smooth(0.05, 0.7, go) : 1 - smooth(W.v, J.v, go); w.run = smooth(J.v, R.v, go);
    w.jog = go < W.v ? 0 : go < J.v ? 1 - w.walk : 1 - w.run; const still = Math.max(0, 1 - w.walk - w.jog - w.run), on = 1 - still;
    const stride = go > R.v ? Math.min(1.16, 1 + (go / R.v - 1) * 0.55) : 1,
      long = on > 0 ? (w.walk * W.long + w.jog * J.long + w.run * R.long) / on * stride : 1;
    this.th = (this.th + (this.rev ? -1 : 1) * dt * Math.max(go, on > 0 ? 0.3 : 0) / long + 1) % 1; this.idle = (this.idle + dt / C.idle.t) % 1;
    X.clear(); const u = (c) => (this.th + c.ph) % 1; if (still > 0.002) X.pose(C.idle, this.idle, still); if (w.walk > 0.002) X.pose(W, u(W), w.walk);
    if (w.jog > 0.002) X.pose(J, u(J), w.jog); if (w.run > 0.002) X.pose(R, u(R), w.run);
    this.swim = toward(this.swim, st.swims ? 1 : 0, 8, dt);
    if (this.swim > 0.01) {
      this.stroke = ((this.stroke || 0) + dt * (0.45 + 0.35 * Math.min(1, go / 2)) / C.swim.t * 1.4) % 1;
      X.pose(C.swim, this.stroke, this.swim >= 0.99 ? 1e4 : this.swim / (1 - this.swim));
    }
    X.fk();
    // ---- what he does over it ----
    const o = {
      at: st.at, yaw: st.yaw, floor: this.swim > 0.05 ? null : st.floor, weights: { walk: w.walk, jog: w.jog, run: w.run }, th: this.th,
      vel: st.ground ? vel : [0, 0], shield: this.shield, leg: this.leg, stride, look: st.look, reach: {}, twist: st.twist, pitch: st.pitch,
      stand: st.ground && v < 0.3 && !st.swims, puff: st.puff
    };
    let P = null;
    const a = st.act, T = a && TRACK[a.name], sh = this.shield, bow = this.arm === 'bow', guard = POSE[sh ? 'wall' : GUARD[this.arm]], fast = v > 0.4;
    if (st.swims) P = null;
    else if (st.dash) {
      const q = st.dash, z = hop(Math.min(1, q.t / K.dashLong), Math.sin(q.rel), Math.cos(q.rel)); P = { v: z, has: sh ? { R: 1, L: 1 } : { R: 1 }, chest: 1 };
      const g = guard.v; for (let i = 11; i < 31; i++) z[i] = g[i]; o.k = 45; o.free = true;
    }
    else if (T) { P = T; o.u = a.t / a.dur; o.k = 70; o.kh = 90; o.quick = 1; o.kin = 45; }
    else if (st.draw > 0 && bow) { P = DRAW; o.u = 0.12 + 0.88 * st.draw; o.k = 26; o.kh = 34; }
    else if (st.gather) {
      P = st.gather.name === 'heavy' ? POSE.wind : st.gather.name === 'bow' ? DRAW : st.gather.name === 'slam' ? POSE.windFists
        : TRACK[st.gather.name] || guard; o.u = st.gather.name === 'bow' ? st.gather.u : 0; o.k = 9; o.kh = 11; o.kin = 10; o.quick = 1;
    }
    else if (st.wind > 0) { P = POSE[WIND[this.arm] || 'wind']; o.k = 18; }
    else if (st.flinch) { P = TRACK.flinch; o.u = st.flinch; }
    else if (st.guard) {
      P = guard;
      if (sh && (st.blocked < 0.3 || st.parried < 0.35)) {
        o.reach.L = { ...(st.parried < 0.35 ? boardAt(PARRY, st.parried / 0.35) : boardAt(BLOCK, st.blocked / 0.30)), k: 80 }; P = { ...P, has: { R: 1 } };
      }
    }
    else if (!st.ground && st.air > 0.05) {
      const run = clamp(st.way / K.run, 0, 1.4), at = clamp(0.5 - st.vy / (2 * K.jump), 0, 1.6),
        z = leap(Math.min(1, at), run, st.lead, clamp(at - 1.05, 0, 0.5) * 2, st.air, this.air); P = { v: z, has: { R: 1, L: 1 }, k: 26, kh: 26, kin: 22 };
      o.free = true;
    }
    else if (st.sneaks) { P = POSE.crouch; o.dy = fast ? -0.17 : 0; }
    else if (st.alarm && !fast) P = st.alarm > 1 ? guard : ['spear', 'staff', 'bow', 'fists'].includes(this.arm) ? guard : sh ? POSE.ready : POSE.readyBare;
    if (!P || P === POSE.crouch) {
      const H = fast ? RUNS : EASE, s = fast ? 1 : 0, r = H[this.arm];
      if (!st.swims) { if (sh) o.reach.L = { ...H.arm, bob: H.arm.bob ? s : 0 }; if (r) o.reach[bow ? 'L' : 'R'] = { ...r, bob: r.bob ? r.bob * s : 0 }; }
    }
    o.pose = P; this.body.tick(dt, o); f.carry(); this.string(st);
    if (TIP[this.arm] && T && this.arm !== 'bow') {
      const [lo, hi] = TIP[this.arm], p = new THREE.Vector3(), q = new THREE.Quaternion();
      gripAt(X, this.arm === 'fists' && (a.name === 'jab' || a.name === 'hook') ? 'L' : 'R', p, q); f.group.updateMatrixWorld(); const m = f.group.matrixWorld;
      this.tip = [new THREE.Vector3(0, lo, 0).applyQuaternion(q).add(p).applyMatrix4(m), new THREE.Vector3(0, hi, 0).applyQuaternion(q).add(p).applyMatrix4(m)];
    } else this.tip = null;
  }
  /* the bow's string lies in his hand while he draws, and the arrow on it */
  string(st) {
    if (!this.cord) return; const holds = st && (st.draw > 0.02 || st.gather?.name === 'bow') && !st.act; this.hand = holds ? Math.min(1, this.hand + 0.2) : 0;
    const rest = new THREE.Vector3(-0.175, 0, 0); this.arrow.visible = !!holds;
    if (holds) {
      const p = new THREE.Vector3(), q = new THREE.Quaternion(), b = new THREE.Vector3(), c = new THREE.Quaternion(); gripAt(this.fig.X, 'R', p, q);
      gripAt(this.fig.X, 'L', b, c); p.sub(b).applyQuaternion(c.invert()); rest.lerp(p, this.hand); this.arrow.position.copy(rest);
      this.arrow.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0.02, 0.02, 0.03).sub(rest).normalize());
    }
    this.cord.to(rest);
  }
  knock(way, k) { const a = way - this.group.rotation.y; this.body.knock(Math.sin(a), Math.cos(a), k); }
  drop() { this.fig.drop(); }
}

/* ---- beasts ---- */
export class Beast {
  constructor(S, { size = 1, tint = null, shadow = true } = {}) {
    this.fig = new Figure(S, { size, dyes: tint ? { upper: tint } : {}, shadow }); this.S = S; this.group = this.fig.group; this.w = {}; this.u = {};
    this.flash = 0; this.th = Math.random(); this.idle = Math.random() * 9; this.pitch = 0; this.bend = 0; this.yawWas = null; this.j = new THREE.Vector3();
    this.jv = new THREE.Vector3(); this.fallen = 0;
  }
  tick(dt, st) {
    const f = this.fig, X = f.X, C = this.S.clips, w = this.w, v = Math.hypot(...st.vel) / f.size, want = {}; this.idle += dt; let fast = 11;
    f.group.position.set(...st.at); this.flash = Math.max(0, this.flash - dt * 7); f.u.uFlash.value.x = this.flash * 0.5;
    f.u.uFlash.value.y = toward(f.u.uFlash.value.y, st.warn || 0, 14, dt); f.u.uFade.value = st.fade || 0;
    if (st.dead) { this.fallen += dt; want.death = 1; this.u.death = Math.min(1, this.fallen / C.death.t); fast = 26; }
    else if (st.act) { want.attack = 1; this.u.attack = st.act.t / st.act.dur; fast = 30; }
    else if (st.gather) { want.windup = 1; this.u.windup = Math.min(1, st.gather.u * 1.15); fast = 16; }
    else if (st.flinch) { want.hit = 1; this.u.hit = st.flinch; fast = 30; }
    else if (st.howl !== undefined && C.howl) { want.howl = 1; this.u.howl = st.howl; fast = 9; }
    else if (v > 0.12) {
      const a = C.walk, b = C.trot || C.run, c = C.run, q = smooth(a.v * 1.15, b.v * 0.8, v), r = b === c ? 0 : smooth(b.v * 1.1, c.v * 0.85, v);
      want.walk = 1 - q; if (b === c) want.run = q; else { want.trot = q * (1 - r); want.run = q * r; }
    }
    else if (C.graze && st.calm) { want.graze = 1; this.u.graze = (this.idle / C.graze.t) % 1; fast = 4; } else { want.idle = 1; fast = 8; }
    this.u.idle = (this.idle / C.idle.t) % 1; let sum = 0, long = 0;
    for (const n of ['walk', 'trot', 'run']) if (want[n]) { sum += want[n]; long += want[n] * C[n].long; }
    if (sum) this.th = (this.th + dt * v / (long / sum)) % 1; for (const n of ['walk', 'trot', 'run']) if (C[n]) this.u[n] = (this.th + C[n].ph) % 1;
    for (const n in C) w[n] = toward(w[n] ?? (want[n] || 0), want[n] || 0, fast, dt); X.clear();
    for (const n in w) if (w[n] > 0.004) X.pose(C[n], this.u[n] || 0, w[n]); X.fk();
    // his back goes round the bend, his neck before it; he looks at what he is after; a blow throws him and he comes back
    const turn = this.yawWas === null || !dt ? 0 : wrap(st.yaw - this.yawWas) / dt; this.yawWas = st.yaw;
    this.bend = toward(this.bend, st.dead ? 0 : clamp(turn * 0.07, -0.35, 0.35), 9, dt);
    const at = this.S.at, Y = new THREE.Vector3(0, 1, 0), s = Math.min(dt, 0.033); this.jv.addScaledVector(this.j, -230 * s).multiplyScalar(Math.exp(-13 * s));
    this.j.addScaledVector(this.jv, s);
    if (Math.abs(this.bend) > 0.004) { X.around(at.chest, Y, this.bend * 0.7); X.around(at.hips, Y, -this.bend * 0.7); X.around(at.neck, Y, this.bend); }
    if (st.look && !st.dead && !st.gather) {
      const a = clamp(wrap(Math.atan2(st.look[0] - st.at[0], st.look[2] - st.at[2]) - st.yaw), -0.9, 0.9); this.eye = toward(this.eye || 0, a, 6, dt);
    } else this.eye = toward(this.eye || 0, 0, 6, dt);
    if (Math.abs(this.eye) > 0.01) { X.around(at.neck, Y, this.eye * 0.45); X.around(at.head, Y, this.eye * 0.45); }
    if (this.j.lengthSq() > 1e-6) {
      X.around(at.body, new THREE.Vector3(1, 0, 0), this.j.x); X.around(at.body, new THREE.Vector3(0, 0, 1), this.j.z); X.around(at.neck, Y, this.j.y);
    }
    if (st.floor) {
      const l = 0.45 * f.size, a = Math.atan2(st.floor(st.at[0] - Math.sin(st.yaw) * l, st.at[2] - Math.cos(st.yaw) * l)
        - st.floor(st.at[0] + Math.sin(st.yaw) * l, st.at[2] + Math.cos(st.yaw) * l), 2 * l); this.pitch = toward(this.pitch, clamp(a, -0.5, 0.5), 10, dt);
    }
    f.group.rotation.set(this.pitch, st.yaw, 0, 'YXZ');
  }
  knock(way, k) { const a = way - this.group.rotation.y; this.jv.set(Math.cos(a) * 2.2 * k, -Math.sin(a) * 3.5 * k, -Math.sin(a) * 2.6 * k); }
  drop() { this.fig.drop(); }
}

/* ---- a jelly: one round body that gathers itself, hops and lands flat ---- */
const BLOB = new THREE.SphereGeometry(0.5, 28, 20);
export class Blob {
  constructor({ size = 1, tint = '#5fc27a', shadow = true } = {}) {
    this.group = new THREE.Group(); this.size = size; this.flash = 0; this.q = 0; this.qv = 0; this.t = Math.random() * 9; this.jx = 0; this.fallen = 0;
    this.mat = paint(new THREE.MeshLambertMaterial({ color: tint || '#5fc27a', transparent: true, opacity: 0.93 }),
      {
        key: 'blob', uniforms: { uFlash: { value: new THREE.Vector4() } }, vertHead: 'uniform vec4 uFlash; varying vec3 vQ;',
        vert: 'vQ = position; float lo = smoothstep(.0, -.5, position.y); transformed.xz *= 1. + lo * .16; transformed.y = max(transformed.y, -.40); '
          + 'transformed.x += sin(uTime * 5. + position.y * 7.) * .012; transformed.z += cos(uTime * 4.3 + position.y * 6.) * .012;',
        fragHead: 'uniform vec4 uFlash; varying vec3 vQ;',
        frag: 'diffuseColor.rgb = mix(diffuseColor.rgb * mix(.55, 1.15, smoothstep(-.4, .5, vQ.y)), vec3(1.), uFlash.x);',
        lit: 'vec3 vd = normalize(uEye - vAt), wn = inverseTransformDirection(normal, viewMatrix); float rim = pow(1. - max(dot(wn, vd), 0.), 2.); '
          + 'outgoingLight += diffuseColor.rgb * rim * .7 + uSunCol * pow(max(dot(reflect(-vd, wn), uSun), 0.), 40.) * .9 + vec3(1., .45, .12) * uFlash.y * (rim + .15);'
      });
    const m = this.mesh = new THREE.Mesh(BLOB, this.mat); m.castShadow = shadow; m.receiveShadow = true; this.group.add(m);
    this.eyes = [-1, 1].map((s) => {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8).scale(1, 1.35, 0.6), new THREE.MeshBasicMaterial({ color: '#16211c' }));
      e.position.set(s * 0.15, 0.08, 0.455); m.add(e); return e;
    });
  }
  tick(dt, st) {
    const v = Math.hypot(...st.vel); this.t += dt * (1 + v); this.flash = Math.max(0, this.flash - dt * 7); const u = this.mat.userData.u.uFlash.value;
    u.x = this.flash * 0.7; u.y = toward(u.y, st.warn || 0, 14, dt); let lift = 0, to = 0;
    if (st.dead) { this.fallen += dt; to = -0.85; }
    else if (st.act) { const a = st.act.t / st.act.dur; lift = Math.sin(Math.PI * clamp((a - 0.1) / 0.65, 0, 1)) * 0.9; to = lift > 0 ? 0.25 : -0.35; }
    else if (st.gather) to = -0.38 * st.gather.u; else if (v > 0.2) { const h = Math.abs(Math.sin(this.t * 2.6)); lift = h * 0.28; to = (h - 0.5) * 0.35; }
    else to = Math.sin(this.t * 2.2) * 0.05;
    const s = Math.min(dt, 0.033); this.qv += ((to - this.q) * 190 - this.qv * 13) * s; this.q += this.qv * s;
    const y = clamp(1 + this.q, 0.12, 1.6), x = 1 / Math.sqrt(Math.max(0.25, y)); this.mesh.scale.set(x * this.size, y * this.size, x * this.size);
    this.mesh.position.y = 0.40 * y * this.size + lift; this.group.position.set(...st.at); this.group.rotation.y = st.yaw;
    this.mat.opacity = 0.93 * (1 - (st.fade || 0)); this.eyes.forEach((e) => { e.scale.y = Math.sin(this.t * 0.9) > 0.985 ? 0.1 : 1; e.visible = !st.dead; });
  }
  knock(way, k) { this.qv -= 5 * k; }
  drop() { this.group.removeFromParent(); this.mat.dispose(); }
}

/* ---- the cast: one for the hero, one for each foe, kept as long as he is there ---- */
const DYE = {
  leather: ['#8a5a34', '#5d5140', null], rags: ['#a08d6c', '#7b6a50', null], tunic: ['#5f7a52', '#6b5a45', null], mail: [null, '#5a5f70', null],
  dress: ['#8c4a4a', null, '#c9b27a']
};
export const dyes = (body, tint) => { const [a, b, c] = DYE[body] || []; return { upper: tint || a, lower: b, trim: c }; };
export const loadCast = (spec) => Promise.all([...new Set(['people', ...spec.foes.map((f) => f.body === 'wolf' || f.body === 'boar' ? f.body : 'people')])].map(async (n) =>
  [n, await load(n)])).then(Object.fromEntries);
export class Cast {
  constructor(files, spec, q) {
    this.files = files; this.q = q; this.group = new THREE.Group(); this.foes = new Map(); const h = spec.hero;
    this.hero = new Person(files.people, {
      body: h.wear, head: spec.view === 'eyes' ? null : 'head', arm: h.weapon, shield: h.shield, dyes: dyes(h.wear, h.tint), shadow: q.shadows,
      paint: ['#2f5d7c', '#e8dcc0']
    });
    this.group.add(this.hero.group); if (spec.view === 'eyes') this.hero.group.traverse((o) => { if (o.isSkinnedMesh) o.material.side = THREE.DoubleSide; });
    this.reported = new Set();
    // one of each foe stands by, unseen: the card has drawn him once while the land was made (main.js, begin), and keeps what he is painted with. Without it the picture stood
    // still for 50 ms when the first of a kind came
    this.stock = spec.foes.map((r) => this.make({ B: FOES[r.body], size: r.size, tint: r.tint })); this.group.add(this.spare = new THREE.Group()); this.spare.visible = false;
    this.stock.forEach((A, i) => { A.group.position.x = i * 0.6; this.spare.add(A.group); });
  }
  make(f) {
    const F = f.B.figure, o = { size: f.size, tint: f.tint, shadow: this.q.shadows }; if (F === 'blob') return new Blob(o);
    if (typeof F === 'string') return new Beast(this.files[F], o);
    return new Person(this.files.people, {
      body: F.body, head: F.head, arm: F.arm, shield: !!F.shield, size: f.size * (F.size || 1), dyes: dyes(F.body, f.tint), shadow: this.q.shadows,
      paint: [f.tint || '#8d2f26', '#e4d8bd']
    });
  }
  /** What happened since the last picture: who is struck shows it at once. */
  see(events, G) {
    for (const e of events) {
      const a = e.who !== undefined ? this.foes.get(e.who) : null;
      if (e.k === 'hit' && a) { a.flash = 1; a.knock(e.way, e.big ? 1.6 : 1); } if (e.k === 'block' && a) a.knock(a.group.rotation.y + Math.PI, 0.5);
      if (e.k === 'ouch') { this.hero.flash = 0.8; this.hero.knock(e.way, clamp(e.d / 12, 0.6, 1.8)); }
      if (e.k === 'rouse' && a instanceof Beast) a.howls = 0;
    }
  }
  /** One picture. a: how far between the last step and this one (0 to 1); eye: where it is seen from. */
  tick(dt, G, a, eye) {
    const L = G.land, floor = (x, z) => L.ground(x, z), h = G.hero, mid = (o) => [lerp(o.q[0], o.p[0], a), lerp(o.q[1], o.p[1], a), lerp(o.q[2], o.p[2], a)],
      turn = (o) => o.yawWas + wrap(o.yaw - o.yawWas) * a, stop = G.hold > 0;
    let near = null, best = 13;
    for (const f of G.foes) if (!f.dead && f.aware) { const d = Math.hypot(f.p[0] - h.p[0], f.p[2] - h.p[2]); if (d < best) { best = d; near = f; } }
    const at = mid(h), yaw = turn(h), aims = h.draw > 0 || h.act?.name === 'loose' || G.spec.view === 'eyes'; this.at = at;
    this.alarm = near ? 6 : Math.max(0, (this.alarm || 0) - dt);
    const st = {
      ...REST, at, yaw, vel: [h.v[0], h.v[2]], ground: h.ground, vy: h.v[1], lead: h.lead, way: h.way, air: h.air, swims: h.swims, sneaks: h.sneaks,
      act: h.act ? { name: h.act.name, t: h.act.t, dur: h.act.dur } : null, wind: h.wind, draw: h.draw, guard: h.guard, blocked: h.blocked, parried: h.parried,
      dash: h.dash, dead: h.dead, alarm: near ? (best < 7 ? 2 : 1) : this.alarm > 0 ? 1 : 0,
      look: near && best < 9 ? [near.p[0], near.p[1] + near.tall * 0.8, near.p[2]] : null, pitch: aims ? h.pitch * 0.85 : 0,
      twist: aims ? wrap(h.look - yaw) : 0, floor: this.q.name === 'low' && !h.ground ? null : floor, puff: h.breath < 40 ? 2.2 : 1
    };
    // through his own eyes: his arms a little higher, and the shield's rim under the middle of the picture
    if (G.spec.view === 'eyes') {
      this.low = toward(this.low || 0, h.guard && h.shield ? 1 : 0, 14, dt); st.at = [at[0], at[1] + 0.20 - 0.34 * this.low, at[2]];
    }
    this.hero.tick(stop ? dt * 0.12 : dt, st); this.hero.group.visible = !this.hide;
    const seen = new Set(), rank = G.foes.map((f) => [f, Math.hypot(f.p[0] - eye.x, f.p[2] - eye.z)]).sort((p, q) => p[1] - q[1]);
    rank.forEach(([f, d], n) => {
      seen.add(f.id); let A = this.foes.get(f.id); if (!A) { A = this.make(f); this.foes.set(f.id, A); this.group.add(A.group); } A.group.visible = d < 170;
      if (!A.group.visible) return; const b = f.act?.b, strikes = f.st === 'strike', winds = f.st === 'wind', wild = typeof f.B.figure === 'string';
      if (A.howls !== undefined) { A.howls += dt; if (A.howls > 1.2 || f.st === 'wind' || f.st === 'strike') A.howls = undefined; }
      A.tick(stop ? dt * 0.12 : dt, {
        ...REST, at: mid(f), yaw: turn(f), vel: [f.v[0], f.v[2]], act: strikes ? { name: b.track, t: f.act.t, dur: b.dur } : null,
        gather: winds ? { name: b.track, u: clamp(1 - f.t / f.windFor, 0, 1) } : null, warn: winds ? 0.35 + 0.65 * smooth(0.5, 1, 1 - f.t / f.windFor) : 0,
        flinch: f.st === 'flinch' || (wild && f.hurt < 0.35 && !strikes && !winds) ? clamp(f.hurt / 0.4, 0.001, 1) : f.stun > 0
          ? 0.35 + 0.1 * Math.sin(G.t * 6) : 0, guard: f.up ? 1 : 0, blocked: f.blocked, parried: 9, dead: f.dead, howl: A.howls, calm: f.st === 'graze',
        alarm: f.aware ? 2 : 0, look: f.aware && !f.dead ? f.on === 'thing' ? [G.thing.p[0], G.thing.p[1] + 1.2, G.thing.p[2]] : [h.p[0], h.p[1] + 1.4, h.p[2]] : null,
        floor: n < this.q.bodies && d < 30 ? floor : null, fade: f.dead > 6 ? clamp((f.dead - 6) / 2.6, 0, 1) : 0
      });
    });
    for (const [id, A] of this.foes) if (!seen.has(id)) { A.drop(); this.foes.delete(id); }
  }
  drop() { this.hero.drop(); for (const A of [...this.foes.values(), ...this.stock]) A.drop(); this.foes.clear(); this.group.removeFromParent(); }
}
