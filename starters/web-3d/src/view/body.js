// What is laid over a man's movements, bone by bone, in his own measure (x to his LEFT, y up, z before him; metres and degrees). The movements give the legs their run and the body its life; here
//   the hips go toward the way he walks, the chest stays with what he faces, the head looks at what matters;
//   the hands are led to a place and a direction, and moved there, never swapped; the elbow has a side to point to;
//   the feet stand where they are put, on the slope and on the step, and when he turns or is shoved they take a step of their own;
//   a stroke is a track of whole poses (src/view/strokes.js) with its own clock. From Skargard, Robin's survival game (2026).
import * as THREE from 'three';
import { clamp, toward, wrap } from '../rules/maths.js';
import { GRIPS, gripAt } from './figure.js';
import { PARTS } from './back.js';

const D = Math.PI / 180, vec3 = () => new THREE.Vector3(), quat = () => new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0),
  X1 = new THREE.Vector3(1, 0, 0), Z1 = new THREE.Vector3(0, 0, 1);
const eu = new THREE.Euler(), mat = new THREE.Matrix4(), a1 = vec3(), a2 = vec3(), a3 = vec3(), ease = (u) => u * u * (3 - 2 * u);
export const ypr = (y, p, r, o = quat()) => o.setFromEuler(eu.set(p * D, y * D, r * D, 'YXZ'));
/** The fist's turning, from where the thing in it points (y) and where its edge is (x). */
export function aimed(y, x, o = quat()) {
  a2.set(...y).normalize(); a1.set(...(x || [1, 0, 0])); a1.addScaledVector(a2, -a1.dot(a2)); if (a1.lengthSq() < 1e-6) a1.set(0, 0, 1).addScaledVector(a2, -a2.z);
  a1.normalize(); a3.crossVectors(a1, a2); return o.setFromRotationMatrix(mat.makeBasis(a1, a2, a3));
}

/* ---- a pose as a row of numbers, and a track of them ---- */
const AT = { h: 0, hr: 3, c: 6, hd: 9, Rp: 11, Rq: 14, Re: 18, Lp: 21, Lq: 24, Le: 28, fL: 31, fR: 36 }, N = 41;
const BASE = {
  h: [0, 0, 0], hr: [0, 0, 0], c: [0, 0, 0], hd: [0, 0], fL: [0.13, 0.10, 8, 0, 0], fR: [-0.13, -0.06, -14, 0, 0],
  R: { p: [-0.3, 1, 0.3], y: [0, 0, 1], x: [0, -1, 0], e: [-0.5, -0.8, -0.3] }, L: { p: [0.3, 1, 0.3], y: [0, 0, 1], x: [0, -1, 0], e: [0.5, -0.8, -0.3] }
};
export function vec(k, o = new Float64Array(N)) {
  for (const n of ['h', 'hr', 'c', 'hd', 'fL', 'fR']) BASE[n].forEach((v, i) => { o[AT[n] + i] = k[n]?.[i] ?? v; });
  for (const S of ['R', 'L']) { const H = { ...BASE[S], ...(k[S] || {}) }; o.set(H.p, AT[S + 'p']); o.set(aimed(H.y, H.x).toArray(), AT[S + 'q']); o.set(H.e, AT[S + 'e']); }
  return o;
}
/** b's turnings on the same side as a's, so that between them he goes the short way. */
export function twinned(a, b) {
  for (const i of [AT.Rq, AT.Lq]) if (a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0) for (let j = 0; j < 4; j++)
  b[i + j] *= -1;
}
const whole = (o) => {
  for (const i of [AT.Rq, AT.Lq]) { const l = Math.hypot(o[i], o[i + 1], o[i + 2], o[i + 3]) || 1; for (let j = 0; j < 4; j++) o[i + j] /= l; } return o;
};
/** keys: [[when, pose], ...]; what a pose leaves out it has from the one before. two: both hands on one shaft, the left so far below the right along it (less than nothing: before it). */
export function track(keys, two = 0) {
  let was = {};
  const K = keys.map(([t, k]) => {
    const m = { ...was, ...k }; for (const s of ['R', 'L']) if (k[s] || was[s]) m[s] = { ...was[s], ...k[s] }; was = m; return { t, v: vec(m) };
  }), o = new Float64Array(N), n = K.length;
  for (let i = 1; i < n; i++) twinned(K[i - 1].v, K[i].v);
  return {
    two, has: { R: keys.some((k) => k[1].R), L: !!two || keys.some((k) => k[1].L) }, head: keys.some((k) => k[1].hd),
    at(u) {      // through the poses in one bow, at rest at both ends
      if (u <= K[0].t) { o.set(K[0].v); return o; } if (u >= K[n - 1].t) { o.set(K[n - 1].v); return o; }
      let i = 0; while (K[i + 1].t < u) i++;
      const a = K[Math.max(0, i - 1)], b = K[i], c = K[i + 1], d = K[Math.min(n - 1, i + 2)], w = c.t - b.t, s = (u - b.t) / w, s2 = s * s, s3 = s2 * s,
        h0 = 2 * s3 - 3 * s2 + 1, h1 = s3 - 2 * s2 + s, h2 = 3 * s2 - 2 * s3, h3 = s3 - s2;
      for (let j = 0; j < N; j++) {
        const m0 = i === 0 ? 0 : (c.v[j] - a.v[j]) / (c.t - a.t), m1 = i + 2 >= n ? 0 : (d.v[j] - b.v[j]) / (d.t - b.t);
        o[j] = h0 * b.v[j] + h1 * w * m0 + h2 * c.v[j] + h3 * w * m1;
      }
      return whole(o);
    },
  };
}

/* ---- the body ---- */
const SPINE = ['Spine', 'Spine1', 'Spine2'], ANK = 0.083, LEG = 0.832;
export class Body {
  constructor(fig, back) {
    const at = fig.S.at, limb = (n) => ({
      up: at[`${n}UpLeg`], lo: at[`${n}Leg`], foot: at[`${n}Foot`], toe: at[`${n}ToeBase`], girdle: at[`${n}Shoulder`], arm: at[`${n}Arm`],
      fore: at[`${n}ForeArm`], hand: at[`${n}Hand`]
    });
    this.X = fig.X; this.size = fig.size; this.back = back; this.id = { L: limb('Left'), R: limb('Right') }; this.spine = SPINE.map((n) => at[n]);
    this.neck = at.Neck; this.head = at.Head; this.parts = PARTS.map((n) => at[n]);
    this.cur = vec({}); this.goal = vec({}); this.w = { b: 0, c: 0, hd: 0, look: 0 }; this.pl = 0; this.dip = 0; this.sunk = 0;
    this.breath = Math.random() * 9; this.lag = [0, 0]; this.look = vec3(); this.jolt = { a: vec3(), v: vec3() };
    this.foot = { L: this.foot0(), R: this.foot0() }; this.A = { L: this.arm0(), R: this.arm0() };
  }
  foot0() { return { x: 0, z: 0, yaw: 0, t: -1, dur: 0.2, fx: 0, fz: 0, fy: 0, lift: 0, off: true, ank: vec3(), q: quat() }; }
  arm0() { return { w: 0, wp: 0, p: vec3(), q: quat(), e: vec3(), ew: 0 }; }
  /** A knock: chest and head give away from it and spring back. (x, z): the way it pushes him, in his own measure; k: 1 a light blow. */
  knock(x, z, k = 1) { this.jolt.a.set(z * 0.16 * k, -x * 0.30 * k, -x * 0.13 * k); this.jolt.v.set(z * 2.2 * k, -x * 3.2 * k, -x * 1.6 * k); }

  /** Two bones and their end: the end put at t, the joint between them toward pole. */
  limb(up, lo, end, t, pole, pw = 1) {
    const X = this.X, a = X.P[up].clone(), l1 = a.distanceTo(X.P[lo]), l2 = X.P[lo].distanceTo(X.P[end]), d = clamp(a.distanceTo(t), 0.10, l1 + l2 - 0.003),
      cl = (v) => Math.acos(clamp(v, -1, 1));
    const ac = X.P[end].clone().sub(a), ab = X.P[lo].clone().sub(a), ax = vec3().crossVectors(ac, ab);
    if (ax.lengthSq() < 1e-6) { ax.crossVectors(ac, pole); if (ax.lengthSq() < 1e-8) ax.set(1, 0, 0); }
    const e0 = ac.angleTo(ab), e1 = cl((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d)), f0 = ab.clone().negate().angleTo(X.P[end].clone().sub(X.P[lo])),
      f1 = cl((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2));
    X.around(up, ax, e1 - e0); X.around(lo, ax, f1 - f0); const c = X.P[end].clone().sub(a), to = t.clone().sub(a); X.around(up, vec3().crossVectors(c, to), c.angleTo(to));
    if (pw > 0.001) {
      const n = to.normalize(), b = X.P[lo].clone().sub(a); b.addScaledVector(n, -b.dot(n)); const q = pole.clone().addScaledVector(n, -pole.dot(n));
      if (b.lengthSq() > 1e-6 && q.lengthSq() > 1e-6) X.around(up, n, Math.atan2(vec3().crossVectors(b, q).dot(n), b.dot(q)) * pw);
    }
  }

  /**
   * One picture. X has the movements already laid out (fk done). o:
   *   at [x, y, z], yaw   where he is in the world        floor(x, z)   the ground's height there (only near the eye: without it his feet are the movement's)
   *   pose, u             a pose { v, has, k ... } or a track, and where in it; free: hips and feet go with it though he does not stand
   *   stand               he goes nowhere: his feet are planted     leg   radians his legs go aside from where he faces      stride  1, or longer
   *   twist, pitch        his chest and arms turned and tipped to what he aims at     look  a place in the world     reach  { R, L } a hand led without a pose
   *   weights, th, vel    for his back (src/view/back.js)     shield  he has one on his arm     quick  he takes quicker steps
   */
  tick(dt, o) {
    const X = this.X, { cur, goal, w } = this, P = o.pose, on = !!P;
    if (on) {
      goal.set(P.at ? P.at(o.u) : P.v); twinned(cur, goal); const e = w.c < 0.02 && w.b < 0.02 ? 1 : 1 - Math.exp(-(o.k ?? P.k ?? 40) * dt);
      for (let j = 0; j < N; j++) cur[j] += (goal[j] - cur[j]) * e; whole(cur);
    }
    const kin = o.kin ?? P?.kin ?? 26; w.c = toward(w.c, on ? P.chest ?? 1 : 0, on ? kin : 11, dt);
    w.b = toward(w.b, on && (o.stand || o.free) ? 1 : 0, on ? kin : 11, dt); w.hd = toward(w.hd, on && P.head ? 1 : 0, 14, dt);
    for (const k in w) if (w[k] < 0.004) w[k] = 0;
    this.back.tick(dt, o.weights, o.th, w.c, o.vel, o.shield, o.leg);
    this.legs(dt, o); this.chest(dt, o, on); this.heads(dt, o);
    this.arm('R', dt, o, P, on); this.arm('L', dt, o, P, on);
  }

  legs(dt, o) {
    const X = this.X, { cur, w, size } = this, leg = o.leg || 0, stride = o.stride || 1, sn = Math.sin(o.yaw), cs = Math.cos(o.yaw),
      world = (x, z) => [o.at[0] + (x * cs + z * sn) * size, o.at[2] + (z * cs - x * sn) * size],
      own = (x, z) => { const dx = (x - o.at[0]) / size, dz = (z - o.at[2]) / size; return [dx * cs - dz * sn, dx * sn + dz * cs]; };
    // where the movement has his feet, turned toward the way he goes, reaching further when he goes faster than it does
    const q0 = quat(), side = quat().setFromAxisAngle(UP, leg); let fly = 0;
    for (const s of ['L', 'R']) {
      const I = this.id[s], F = this.foot[s]; F.ank.copy(X.P[I.foot]).sub(X.P[I.up]); F.q.copy(X.G[I.foot]);
      if (leg) { F.ank.applyQuaternion(side); F.q.premultiply(side); }
      if (stride !== 1) {
        const d = F.ank.x * Math.sin(leg) + F.ank.z * Math.cos(leg); F.ank.x += Math.sin(leg) * d * (stride - 1); F.ank.z += Math.cos(leg) * d * (stride - 1);
      }
      F.ank.add(X.P[I.up]);
    }
    if (stride > 1) {
      fly = ease(clamp((Math.min(this.foot.L.ank.y, this.foot.R.ank.y) - ANK + 0.015) / 0.06, 0, 1)) * (stride - 1) / 0.19; this.foot.L.ank.y += 0.045 * fly;
      this.foot.R.ank.y += 0.045 * fly;
    }
    // the hips
    const clipHip = X.P[0].clone(), hp = clipHip.clone(), hq = X.G[0].clone(); const B = this.back;
    if (w.b > 0) { hp.lerp(a1.set(cur[0], 0.945 + cur[1], cur[2]), w.b); hq.slerp(ypr(cur[3], cur[4], cur[5], q0), w.b); }
    if (leg) hq.premultiply(q0.setFromAxisAngle(UP, clamp(leg, -1.2, 1.2) * 0.42 * (1 - w.b)));
    hq.premultiply(q0.setFromEuler(eu.set(B.v[0].x, B.v[0].y, B.v[0].z, 'YXZ'))); hp.add(B.shift); hp.y += 0.035 * fly + (o.dy || 0);
    if (this.pl > 0.02) { hp.x += clamp(this.lag[0], -0.12, 0.12) * this.pl; hp.z += clamp(this.lag[1], -0.12, 0.12) * this.pl; }
    // the feet: where the movement or the pose wants them
    const g = o.floor, y0 = o.at[1], stand = o.stand && g ? 1 : 0, want = {}, to = {}; this.pl = toward(this.pl, stand, stand ? 30 : 22, dt); if (this.pl < 0.01) this.pl = 0;
    for (const s of ['L', 'R']) {
      const F = this.foot[s], i = AT[`f${s}`], fwd = a1.copy(Z1).applyQuaternion(F.q), yc = Math.atan2(fwd.x, fwd.z),
        t = { x: F.ank.x, z: F.ank.z, yaw: yc, heel: 0, lift: F.ank.y - ANK };
      if (w.b > 0) {
        t.x += (cur[i] - t.x) * w.b; t.z += (cur[i + 1] - t.z) * w.b; t.yaw += wrap(cur[i + 2] * D - yc) * w.b; t.heel = cur[i + 3] * w.b;
        t.lift += (cur[i + 4] + Math.sin(clamp(cur[i + 3], 0, 70) * D) * 0.115 - t.lift) * w.b;
      }
      want[s] = t;
    }
    // standing: each foot stays where it is on the ground until it is too far from where it should be; then it takes a step, one at a time
    if (stand) {
      let worst = null, far = 0;
      for (const s of ['L', 'R']) {
        const F = this.foot[s], t = want[s], [x, z] = world(t.x, t.z), yaw = o.yaw + t.yaw, er = Math.hypot(x - F.x, z - F.z) / size,
          e = er + Math.abs(wrap(yaw - F.yaw)) * 0.16;
        if (F.off || this.pl < 0.06 || er > 0.95) { F.x = x; F.z = z; F.yaw = yaw; F.t = -1; F.off = false; }
        else if (F.t < 0 && e > far) { far = e; worst = s; }
      }
      const { L, R } = this.foot, going = L.t >= 0 || R.t >= 0, late = L.t > 0.5 * L.dur || R.t > 0.5 * R.dur;
      if (worst && far > 0.085 + 0.05 * (o.quick || 0) && (!going || (late && far > 0.26))) {
        const F = this.foot[worst]; F.t = 0; F.fx = F.x; F.fz = F.z; F.fy = F.yaw; F.dur = clamp(0.24 - far * 0.14, 0.13, 0.24) * (o.quick ? 0.67 : 1);
        F.lift = clamp(0.035 + far * 0.16, 0.04, 0.13);
      }
    } else this.foot.L.off = this.foot.R.off = true;
    let low = 0, mx = 0, mz = 0;
    for (const s of ['L', 'R']) {
      const F = this.foot[s], t = want[s]; let x = t.x, z = t.z, yaw = t.yaw, up = Math.max(t.lift, o.free ? -1 : -0.02);
      if (this.pl > 0) {
        let lift = cur[AT[`f${s}`] + 4] * w.b;
        if (F.t >= 0) {
          F.t += dt; const u = Math.min(1, F.t / F.dur), e = ease(u), [wx, wz] = world(t.x, t.z); F.x = F.fx + (wx - F.fx) * e; F.z = F.fz + (wz - F.fz) * e;
          F.yaw = F.fy + wrap(o.yaw + t.yaw - F.fy) * e; lift += Math.sin(Math.PI * u) * F.lift; if (u >= 1) F.t = -1;
        }
        const [px, pz] = own(F.x, F.z); mx += (px - t.x) / 2; mz += (pz - t.z) / 2; x += (px - x) * this.pl; z += (pz - z) * this.pl;
        yaw += wrap(F.yaw - o.yaw - yaw) * this.pl; up += (lift + Math.sin(Math.min(1.2, t.heel * D)) * 0.115 - up) * this.pl;
      }
      let gy = 0; if (g) { const [wx, wz] = world(x, z); gy = clamp((g(wx, wz) - y0) / size, -0.42, 0.42); } low = Math.min(low, gy);
      to[s] = { p: vec3().set(x, ANK + up + gy, z), yaw, heel: t.heel, gy, up };
    }
    if (this.pl > 0) this.lag = [mx, mz]; this.dip = toward(this.dip, g ? low * (0.55 + 0.45 * this.pl) : 0, 14, dt); hp.y += this.dip;
    // a leg is no longer than it is
    let short = 0;
    for (const s of ['L', 'R']) {
      const j = a1.copy(X.P[this.id[s].up]).sub(clipHip).add(hp), T = to[s].p, flat = Math.min(LEG * 0.96, Math.hypot(T.x - j.x, T.z - j.z));
      short = Math.max(short, j.y - T.y - Math.sqrt(LEG * LEG - flat * flat));
    }
    this.sunk = toward(this.sunk, clamp(short, 0, 0.4), 40, dt); hp.y -= this.sunk; X.place(hq, hp);
    const led = Math.max(this.pl, w.b);
    for (const s of ['L', 'R']) {
      const I = this.id[s], T = to[s], ky = leg + wrap(T.yaw - leg) * led * 0.75, out = (s === 'L' ? 1 : -1) * 0.12 * led;
      this.limb(I.up, I.lo, I.foot, T.p, vec3().set(Math.sin(ky) + out * Math.cos(ky), 0, Math.cos(ky) - out * Math.sin(ky)), 0.35 + 0.65 * led);
      const q = this.foot[s].q.clone(); if (led > 0) q.slerp(quat().setFromAxisAngle(UP, T.yaw).multiply(ypr(0, T.heel, 0, q0)), led);
      if (g) {      // the sole on the slope it stands on
        const k = 1 - clamp(T.up / 0.12, 0, 1);
        if (k > 0) {
          const e = 0.12 / size, sx = Math.sin(T.yaw), sz = Math.cos(T.yaw), h = (dx, dz) => g(...world(T.p.x + dx, T.p.z + dz)),
            along = Math.atan2(h(sx * e, sz * e) - h(-sx * e, -sz * e), 0.24), over = Math.atan2(h(sz * e, -sx * e) - h(-sz * e, sx * e), 0.24);
          q.premultiply(q0.setFromAxisAngle(a1.set(sz, 0, -sx), -clamp(along, -0.6, 0.6) * k))
            .premultiply(q0.setFromAxisAngle(a1.set(sx, 0, sz), clamp(over, -0.45, 0.45) * k));
        }
      }
      // the toes stay on the ground as the heel comes up
      X.set(I.foot, q); if (led > 0 && T.heel > 1) X.around(I.toe, a1.set(Math.cos(ky), 0, -Math.sin(ky)).clone(), -T.heel * D * 0.8 * led);
    }
  }

  chest(dt, o, on) {
    const X = this.X, { cur, w, back } = this, J = this.jolt, s = Math.min(0.033, dt); this.breath += dt * (o.puff || 1); const br = Math.sin(this.breath * 2.2);
    if (J.a.lengthSq() + J.v.lengthSq() > 1e-7) { J.v.addScaledVector(J.a, -260 * s).multiplyScalar(Math.exp(-15 * s)); J.a.addScaledVector(J.v, s); }
    if (w.c > 0) {
      const q = ypr(cur[6], cur[7] - br * 0.5, cur[8]); if (on) this.bent = [o.twist || 0, o.pitch || 0]; const [tw, pi] = this.bent || [0, 0];
      if (pi) q.premultiply(ypr(0, pi / D, 0)); if (tw) q.premultiply(ypr(tw / D, 0, 0));
      const hq = X.G[0].clone(); this.spine.forEach((i, k) => X.set(i, quat().copy(hq).slerp(q, [0.34, 0.68, 1][k]), w.c));
    } else X.turn(this.spine[2], quat().setFromAxisAngle(X1, -br * 0.012));
    const was = back.v[0].clone().multiplyScalar(1 - w.c), q = quat();
    for (let i = 1; i < 6; i++) {
      const v = back.v[i]; X.turn(this.parts[i], q.setFromEuler(eu.set(v.x - was.x, v.y - was.y, v.z - was.z, 'YXZ'))); was.copy(v);
    }
    if (J.a.lengthSq() > 1e-6) {
      for (const i of this.spine) X.turn(i, q.setFromEuler(eu.set(J.a.x / 3, J.a.y / 3, J.a.z / 3, 'YXZ')));
      X.turn(this.head, q.setFromEuler(eu.set(J.a.x * 0.6, J.a.y * 0.4, 0, 'YXZ')));
    }
  }

  /* the head: at what matters, no further round than a neck goes */
  heads(dt, o) {
    const X = this.X, { cur, w } = this, L = o.look;
    if (L) {
      const dx = (L[0] - o.at[0]) / this.size, dz = (L[2] - o.at[2]) / this.size, sn = Math.sin(o.yaw), cs = Math.cos(o.yaw);
      a1.set(dx * cs - dz * sn, (L[1] - o.at[1]) / this.size - 1.6, dx * sn + dz * cs);
      if (w.look < 0.02) this.look.copy(a1); else this.look.lerp(a1, 1 - Math.exp(-9 * dt));
    }
    w.look = toward(w.look, L ? 1 : 0, 6, dt); const hw = Math.max(w.look, w.hd, w.c * (o.pose?.head === 0 ? 0 : 0.85)); if (hw < 0.01) return;
    const c = X.G[this.spine[2]].clone(), f = a1.copy(Z1).applyQuaternion(c), cy = Math.atan2(f.x, f.z); let y = cur[9] * D * w.hd, p = cur[10] * D * w.hd;
    if (w.look > 0.01) { const t = this.look; y += (Math.atan2(t.x, t.z) - y) * w.look; p += (clamp(-Math.atan2(t.y, Math.hypot(t.x, t.z)), -0.5, 0.6) - p) * w.look; }
    y = cy + clamp(wrap(y - cy), -1.05, 1.05); const q = ypr(y / D, p / D, 0); X.set(this.neck, c.slerp(q, 0.5), hw); X.set(this.head, q, hw);
  }

  /* a hand led to where the pose has it, from where it is; what is not led goes with the movement */
  arm(s, dt, o, P, on) {
    const X = this.X, A = this.A[s], I = this.id[s], G = GRIPS[s], { goal } = this, cp = vec3(), cq = quat(); gripAt(X, s, cp, cq);
    const has = on && P.has?.[s] && !(s === 'L' && P.one && !o.shield), r = has ? null : o.reach?.[s], p = vec3(), q = quat(), e = vec3();
    let k = 14, m = 1, hasP = false, hasE = false;
    if (has) {
      const i = AT[`${s}p`]; k = o.kh ?? P.kh ?? 70; p.fromArray(goal, i); q.fromArray(goal, i + 3); e.fromArray(goal, i + 7); hasP = hasE = true;
      if (P.sway) p.y += Math.sin(this.breath * 2.2) * 0.008;
      if (o.pitch || o.twist) {
        const t = ypr((o.twist || 0) / D, 0, 0).multiply(ypr(0, (o.pitch || 0) / D, 0)); p.y -= 1.25; p.applyQuaternion(t); p.y += 1.25; q.premultiply(t);
        e.applyQuaternion(t);
      }
      const shaft = s === 'L' ? P.two ? -P.two : P.haft || 0 : 0;      // the left hand lies on the shaft, wherever the right has it, as far along as he reaches
      if (shaft) {
        const rp = vec3(), rq = quat(); gripAt(X, 'R', rp, rq); const way = a2.set(0, 1, 0).applyQuaternion(rq), sh = X.P[I.arm]; let l = shaft;
        for (let n = 0; n < 12 && a1.copy(rp).addScaledVector(way, l).distanceTo(sh) > 0.60; n++) l -= Math.sign(shaft) * 0.03;
        p.copy(rp).addScaledVector(way, l); q.copy(rq); k = Math.max(k, 60);
      }
    } else if (r) {
      k = r.k ?? 14; m = r.m ?? 1; aimed(r.y, r.x, q); if (r.p) { p.set(...r.p); hasP = true; } if (r.e) { e.set(...r.e); hasE = true; }
      if (r.bob && hasP) { const g = (o.th || 0) * Math.PI * 2, d = s === 'L' ? -1 : 1; p.z += Math.cos(g) * 0.055 * r.bob * d; p.y += Math.cos(g * 2) * 0.016 * r.bob; }
    }
    const T = has || !!r; if (T && A.w < 0.02) { A.q.copy(cq); A.p.copy(cp); A.wp = A.ew = 0; A.w = 0.02; }
    A.w = toward(A.w, T ? m : 0, T ? Math.max(k, 24) : 13, dt); if (!T && A.w < 0.012) { A.w = 0; return; }
    if (T) { const u = 1 - Math.exp(-k * dt); A.q.slerp(q, u); if (hasP) A.p.lerp(p, u); if (hasE) { if (A.ew < 0.03) A.e.copy(e); else A.e.lerp(e, u); } }
    A.wp = toward(A.wp, T && hasP ? 1 : 0, 24, dt); A.ew = toward(A.ew, T && hasE ? 1 : 0, 24, dt);
    const H = cq.slerp(A.q, Math.min(1, A.w)), HQ = H.multiply(quat().copy(G.q).invert()), wp = A.w * A.wp;
    if (wp > 0.004) {
      // the shoulder goes a little with the hand
      const wrist = cp.lerp(A.p, wp).sub(a1.copy(G.off).applyQuaternion(HQ)), sh = X.P[I.arm], c0 = X.P[I.girdle], to = wrist.clone().sub(c0),
        from = sh.clone().sub(c0), an = from.angleTo(to);
      X.around(I.girdle, vec3().crossVectors(from, to), Math.min(0.30, Math.max(0, an - 0.9) * 0.30 + Math.max(0, wrist.distanceTo(sh) - 0.50) * 0.9) * wp);
      this.limb(I.arm, I.fore, I.hand, wrist, A.e, A.ew * wp);
    }
    const ax = X.P[I.hand].clone().sub(X.P[I.fore]).normalize(), d = HQ.clone().multiply(quat().copy(X.G[I.hand]).invert()); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w);
    // the turning of the wrist shared with the forearm
    X.around(I.fore, ax, clamp(2 * Math.atan2(d.x * ax.x + d.y * ax.y + d.z * ax.z, d.w), -1.9, 1.9) * 0.45); X.set(I.hand, HQ);
  }
}
