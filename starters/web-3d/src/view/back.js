// The life in his back as he goes, and his weight as he sets off and stops. The movements of the file hardly bend him; here stands how far each part goes and when in the stride, and what
// the movement itself has is read out of it once and taken away, so a new movement needs no new numbers. (Skargard; Robin, 2026-12-29: "He still looks a bit stiff, like his back is stiff.")
import * as THREE from 'three';
import { TAU, clamp, lerp, toward } from '../rules/maths.js';
import { Bones } from './figure.js';

const D = Math.PI / 180, UP = new THREE.Vector3(0, 1, 0);
export const PARTS = ['Hips', 'Spine', 'Spine1', 'Spine2', 'Neck', 'Head'];
/* For each part, from the hips to the head: half of how far it goes in degrees, and when in the stride it is furthest (0: the left foot furthest before him, 0.5 the right): turned to the left,
   leaning to the left (once a stride), bent forward (twice); last how much more it is bent all the time. */
const WANT = {
  walk: [[8.5, 0.53, 7.0, 0.68, 1.8, 0.04, 0], [3.2, 0.62, 3.8, 0.76, 1.0, 0.06, 0], [3.4, 0.99, 2.4, 0.10, 1.6, 0.08, 0],
    [8.0, 0.07, 5.4, 0.24, 2.9, 0.11, 0.5], [4.2, 0.10, 3.2, 0.28, 2.1, 0.14, 0], [2.0, 0.14, 1.7, 0.32, 1.7, 0.18, 0]],
  jog: [[9.2, 0.54, 6.6, 0.70, 2.6, 0.38, 0], [3.5, 0.64, 3.5, 0.78, 1.5, 0.45, 0], [4.6, 0.99, 2.6, 0.08, 2.1, 0.12, 0],
    [11.5, 0.09, 5.8, 0.25, 4.0, 0.18, -0.5], [6.0, 0.11, 3.4, 0.29, 2.8, 0.21, -1.0], [2.4, 0.15, 1.9, 0.33, 2.0, 0.26, -2.0]],
  run: [[11.0, 0.56, 7.2, 0.71, 3.6, 0.38, -1.0], [4.4, 0.66, 3.8, 0.80, 2.0, 0.45, -1.0], [7.0, 0.99, 3.2, 0.08, 2.8, 0.12, -1.0],
    [15.5, 0.10, 7.0, 0.25, 5.4, 0.20, -1.5], [8.0, 0.12, 4.2, 0.29, 3.7, 0.23, -2.5], [3.0, 0.16, 2.4, 0.33, 2.6, 0.28, -3.5]],
};
/* his hips over the foot that carries him: centimetres to that side, when; up and down, twice, when highest; forward all the time */
const SHIFT = { walk: [2.0, 0.27, 0.8, 0.29, 0.5], jog: [2.0, 0.22, 0, 0, 1.5], run: [2.4, 0.20, 0, 0, 2.5] };
/* his weight is a spring that a change of pace strikes: how hard, how stiff, how damped; how much each part has of it; his hips' way for it in metres */
const STRUCK = 0.85, STIFF = 80, DAMP = 11.5, HAS = [0.45, 0.65, 0.85, 1.0, 0.70, 0.35], OVER = 0.42;

const known = new Map(), E = new THREE.Euler(0, 0, 0, 'YXZ');
function gaits(S) {
  if (known.has(S)) return known.get(S);
  const o = {}, X = new Bones(S), ids = PARTS.map((n) => S.at[n]), two = (a, w, k) => [Math.cos(TAU * w * k) * a, Math.sin(TAU * w * k) * a];
  for (const n of ['walk', 'jog', 'run']) {
    const C = S.clips[n], N = C.n - 1, hc = PARTS.map(() => [0, 0]), hs = PARTS.map(() => [0, 0]);
    for (let j = 0; j < N; j++) {
      X.clear(); X.pose(C, j / N); X.fk(); const th = TAU * (j / N - C.ph), c = Math.cos(th) * 2 / N, s = Math.sin(th) * 2 / N;
      ids.forEach((b, i) => { E.setFromQuaternion(X.G[b], 'YXZ'); hc[i][0] += E.y * c; hc[i][1] += E.z * c; hs[i][0] += E.y * s; hs[i][1] += E.z * s; });
    }
    const h = SHIFT[n];
    o[n] = {
      side: two(h[0] * 0.01, h[1], 1), rise: two(h[2] * 0.01, h[3], 2), fore: h[4] * 0.01, rows: WANT[n].map((w, i) => ({
        turn: two(w[0] * D, w[1], 1), lean: two(w[2] * D, w[3], 1), bend: two(w[4] * D, w[5], 2), all: w[6] * D, hc: hc[i], hs: hs[i]
      }))
    };
  }
  known.set(S, o); return o;
}

export class Back {
  constructor(S) {
    this.g = gaits(S); this.v = PARTS.map(() => new THREE.Vector3()); this.shift = new THREE.Vector3(); this.x = [0, 0]; this.xv = [0, 0]; this.late = [0, 0];
    this.sp = [0, 0];
  }
  /** weights: { walk, jog, run }; th: where in the stride (0 to 1, 0 the left foot before him); posed: how much of him a pose has; vel: his speed in his own measure [left, forward]; leg: his legs' way. */
  tick(dt, weights, th, posed, vel, shield, leg) {
    const { x, xv, late, sp, v, shift } = this, d = [vel[0] - sp[0], vel[1] - sp[1]], l = Math.hypot(d[0], d[1]), e = 1 - Math.exp(-18 * dt),
      hit = e * STRUCK * (l > 5 ? 5 / l : 1);
    for (const i of [0, 1]) { sp[i] += d[i] * e; xv[i] += d[i] * hit; }
    // even steps: a slow picture must not throw it out of itself
    for (let left = Math.min(dt, 0.1); left > 1e-5; left -= 1 / 60) {
      const s = Math.min(left, 1 / 60); for (const i of [0, 1]) { xv[i] += (-x[i] * STIFF - xv[i] * DAMP) * s; x[i] += xv[i] * s; }
    }
    for (const i of [0, 1]) { x[i] = clamp(x[i], -0.19, 0.19); late[i] = toward(late[i], x[i], 13, dt); }
    for (const q of v) q.set(0, 0, 0); shift.set(0, 0, 0);
    const c = Math.cos(TAU * th), s = Math.sin(TAU * th), cc = c * c - s * s, ss = 2 * s * c, free = 1 - posed;
    for (const n in weights) {
      const w = weights[n], g = this.g[n]; if (!(w > 0.004)) continue;
      g.rows.forEach((r, i) => {
        // a shield on the arm keeps his chest quieter
        const own = i ? free : 1, k = w * (i ? lerp(1, 0.45, posed) : 1 - 0.4 * posed), still = shield && i ? 0.7 : 1, q = v[i];
        q.y += (r.turn[0] * c + r.turn[1] * s - (r.hc[0] * c + r.hs[0] * s) * own) * k;
        q.z -= (r.lean[0] * c + r.lean[1] * s + (r.hc[1] * c + r.hs[1] * s) * own) * k * still;
        q.x += (r.bend[0] * cc + r.bend[1] * ss + r.all * free) * k * still;
      });
      const a = w * (1 - 0.4 * posed); shift.x += (g.side[0] * c + g.side[1] * s) * a; shift.y += (g.rise[0] * cc + g.rise[1] * ss) * a; shift.z += g.fore * a;
    }
    if (Math.abs(leg) > 0.02) { for (const q of v) q.applyAxisAngle(UP, leg); shift.applyAxisAngle(UP, leg); }
    v.forEach((q, i) => { const u = Math.min(1, i / 3), h = HAS[i] * (i ? 1 - posed * 0.7 : 1); q.x += lerp(x[1], late[1], u) * h; q.z -= lerp(x[0], late[0], u) * h; });
    shift.x += x[0] * OVER; shift.z += x[1] * OVER;
  }
}
