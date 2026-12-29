/* Rig: a figure on a skeleton, worked out anew each picture, so it is as smooth as the screen is quick and sharp at any size. The sums
   are the Art Director's rig (studios/Art Director/tools/rig.js: two bones a limb, a solver for elbow and knee, a limb as one shape); that
   one paints sheets for a set of pictures, this one moves live. Figure units: the ground at 0, up is minus, about 97 to the crown, facing
   right; near is the viewer's side. Rig.pose(v) turns what somebody does (v) into a skeleton. Loads in Node (tests/look.js measures the feet). */
var Rig = (function () {
  const BONES = { upper: 13, fore: 12, thigh: 14, shin: 13 }, UP = ['neck', 'head', 'shF', 'hF', 'shB', 'hB'], ABOVE = ['hip', 'hipF', 'hipB'].concat(UP), S = 0.24, TAU = Math.PI * 2;   /* S: units of the game a figure unit */
  const REST = { hip: [0, -31], neck: [1, -55], head: [3, -75], shF: [-7, -51], hF: [9, -29], shB: [10, -51], hB: [15, -29], hipF: [-4, -31], hipB: [5, -31], footF: [-6, -6], footB: [7, -6], toeF: 0, toeB: 0, arm: 1.9, tilt: 0, lie: 0, squash: 0, face: 'ok' };
  const RUN = { half: 15, touch: 0.3 };       /* a foot lies still on the ground for this share of a stride, from half before the hip to half behind it */
  const STRIDE = 2 * RUN.half * S / RUN.touch;   /* so one stride is this long in units, and no foot ever slides */

  const two = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  function lerp(A, B, k) { const J = {}; for (const q in A) { const a = A[q], b = B[q] === undefined ? a : B[q]; J[q] = Array.isArray(a) ? two(a, b, k) : typeof a === 'number' ? a + (b - a) * k : (k < 0.5 ? a : b); } return J; }
  function shift(J, keys, dx, dy) { for (const k of keys) J[k] = [J[k][0] + dx, J[k][1] + dy]; return J; }
  const soft = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }, out = (k) => { k = Math.max(0, Math.min(1, k)); return 1 - (1 - k) * (1 - k) * (1 - k); };

  function ik(root, end, L1, L2, side) { const dx = end[0] - root[0], dy = end[1] - root[1], L = Math.max(0.01, Math.min(L1 + L2 - 0.01, Math.hypot(dx, dy))), n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n, a = (L1 * L1 - L2 * L2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); return [root[0] + ux * a - uy * h * side, root[1] + uy * a + ux * h * side]; }
  function reach(root, end, L) { const dx = end[0] - root[0], dy = end[1] - root[1], d = Math.hypot(dx, dy); return d <= L ? end : [root[0] + dx / d * L, root[1] + dy / d * L]; }
  function solve(J) {                        /* elbows bend back and down, knees forward */
    const B = BONES, arm = B.upper + B.fore - 0.4, leg = B.thigh + B.shin - 0.3; J.hF = reach(J.shF, J.hF, arm); J.hB = reach(J.shB, J.hB, arm); J.footF = reach(J.hipF, J.footF, leg); J.footB = reach(J.hipB, J.footB, leg);
    const elbow = (s, h) => { const a = ik(s, h, B.upper, B.fore, 1), b = ik(s, h, B.upper, B.fore, -1); return a[0] - a[1] * 0.4 < b[0] - b[1] * 0.4 ? a : b; }, knee = (h, f) => { const a = ik(h, f, B.thigh, B.shin, 1), b = ik(h, f, B.thigh, B.shin, -1); return a[0] > b[0] ? a : b; };
    J.elF = elbow(J.shF, J.hF); J.elB = elbow(J.shB, J.hB); J.kneeF = knee(J.hipF, J.footF); J.kneeB = knee(J.hipB, J.footB); return J;
  }

  function foot(p) {                         /* one foot through a stride: on the ground, off the toe, folded under him, reaching */
    p -= Math.floor(p); const R = RUN; if (p < R.touch) { const k = p / R.touch; return [R.half * (1 - 2 * k), -6 - Math.max(0, k - 0.6) * 9, Math.max(0, k - 0.5) * 0.9]; }
    const u = (p - R.touch) / (1 - R.touch), x = -R.half - Math.sin(u * Math.PI) * 5 * (1 - u) + 2 * R.half * soft(u); return [x, -6 - 3.6 * (1 - u) - Math.sin(Math.pow(u, 0.8) * Math.PI) * 15, 0.9 * (1 - u) - 0.35 * u];
  }

  /* v: { t, ground, moving, dist, vx, vy, walk, landed, hard, hurt, down, climb, climbed, swing, blow, arm (what kind of weapon), warn } */
  function pose(v) {
    let J = {}; for (const k in REST) J[k] = Array.isArray(REST[k]) ? REST[k].slice() : REST[k]; const long = v.arm === 'spear' || v.arm === 'staff', bow = v.arm === 'bow', gun = v.arm === 'gun'; J.key = 'idle';
    if (long) { J.hF = [13, -36]; J.arm = 0.12; } if (bow) { J.hF = [14, -34]; J.arm = 0.35; } if (gun) { J.hF = [9, -28]; J.arm = 2.5; } if (v.arm === 'none') { J.hF = [12, -40]; J.hB = [20, -42]; J.arm = 1.6; }

    if (v.climb) {
      J.key = 'climb'; const s = Math.sin(v.climbed / 13 * TAU), c = Math.cos(v.climbed / 13 * TAU); shift(J, ABOVE, 0, -Math.abs(c) * 1.5); J.shF = [-8, -52]; J.shB = [8, -52]; J.hF = [-9, -66 - s * 9]; J.hB = [9, -66 + s * 9]; J.footF = [-6, -11 + s * 6]; J.footB = [6, -11 - s * 6]; J.head = [2, -76]; J.arm = 3.4; J.climb = 1; return solve(J);
    }
    if (!v.ground && !v.down) {              /* in the air his body lives: up with a knee before him, a tuck at the top, legs reaching for the ground */
      J.key = 'air'; const k = Math.max(-1, Math.min(1, v.vy / 210)), a = soft((k + 1) / 2), run = Math.min(1, Math.abs(v.vx) / 80);
      const rise = { hF: [-15, -36], hB: [26, -62], footF: [-13, -8], footB: [15, -20], toeF: 0.9, toeB: 0.2, tilt: 0.12 + run * 0.06, head: [4, -76] }, top = { hF: [-14, -50], hB: [25, -52], footF: [-11, -16], footB: [13, -17], toeF: 0.7, toeB: 0.1, tilt: 0.05, head: [4, -75] }, fall = { hF: [-19, -62], hB: [25, -66], footF: [-9, -9], footB: [11, -7], toeF: 0.4, toeB: -0.15, tilt: -0.04 + run * 0.06, head: [5, -73] };
      const A = a < 0.5 ? lerp(rise, top, a * 2) : lerp(top, fall, a * 2 - 1); Object.assign(J, A); if (!long && !bow) J.arm = 2.6 + a * 2.5; else J.arm = 0.5;   /* the blade goes round behind him, never over his face */
      if (long) J.hF = two(J.hF, [2, -40], 0.6);
    } else if (v.moving && !v.down) {        /* the run: the whole of him, the hips low and leading, shoulders against them, the head quiet */
      J.key = 'run'; const p = v.dist / STRIDE, F = foot(p), B = foot(p + 0.5), s = Math.sin(p * TAU), c2 = Math.cos((p - 0.15) * 2 * TAU), k = Math.min(1, Math.abs(v.vx) / (v.walk || 90) + 0.12);
      shift(J, ABOVE, 1, 3.2 + c2 * 2.1); J.footF = [F[0] - 1, F[1]]; J.footB = [B[0] + 2, B[1]]; J.toeF = F[2]; J.toeB = B[2]; J.tilt = 0.17 * k; const sw = Math.sin(p * TAU + 1.25);
      J.hipF[0] += s * 1.8; J.hipB[0] -= s * 1.8; J.shF[0] -= sw * 3.4; J.shB[0] += sw * 3.0; J.hB = [J.shB[0] + 5 + sw * 14, J.shB[1] + 15 - Math.abs(sw) * 5]; J.hF = [J.shF[0] + 5 - sw * 14, J.shF[1] + 16 - Math.abs(sw) * 4]; J.head[1] -= c2 * 1.1; J.head[0] += 1.5;
      if (long) { J.hF = [J.shF[0] + 12 - sw * 4, J.shF[1] + 17]; J.arm = 1.05; } else if (bow) J.hF = [J.shF[0] + 14 - sw * 5, J.shF[1] + 15]; else J.arm = 2.15 + sw * 0.35;
    } else {                                 /* he stands: a breath, a little weight from foot to foot */
      const b = Math.sin(v.t * 2.3), w = Math.sin(v.t * 0.7); shift(J, UP, w * 0.7, -1.0 * b); J.hip[0] += w * 0.9; J.hipF[0] += w * 0.9; J.hipB[0] += w * 0.9; J.head[1] -= 0.45 * Math.sin(v.t * 2.3 - 0.7); if (!long) J.arm += 0.05 * Math.sin(v.t * 2.3 - 0.5);
      if (v.landed < 0.2) { const k = Math.sin(Math.min(1, v.landed / 0.2) * Math.PI) * (0.45 + 0.55 * (v.hard || 0)); shift(J, ABOVE, 1 * k, 9 * k); J.hF[0] -= 6 * k; J.hB[0] += 4 * k; J.tilt += 0.16 * k; }
    }
    if (v.warn > 0 && v.warn <= 1) { const k = soft(v.warn * 2.4); J.key = 'warn'; J.hF = two(J.hF, bow || gun ? [22, -51] : [-14, -74], k); J.arm = J.arm + ((bow ? 0 : gun ? 1.57 : -0.75) - J.arm) * k; J.tilt -= 0.09 * k; }

    /* the blow: he is at the end of the wind-up the moment it is pressed, so nothing is waited for */
    const T = v.swing; if (T < 0.3 && !v.down) {
      const B = blow(v.arm, v.blow, T), back = soft((T - 0.17) / 0.13); if (B) { J.hF = two(B.h, J.hF, back); J.arm = B.a + (J.arm - B.a) * back; J.tilt += (B.tilt || 0) * (1 - back); if (B.far) J.hB = two(B.far, J.hB, back); J.swing = T; const push = Math.sin(Math.min(1, T / 0.2) * Math.PI) * 3; shift(J, ['neck', 'head', 'shF', 'shB'], push, 0); if (back < 0.5) J.key += 'blow'; }
    }
    if (v.hurt > 0.02 && !v.down && !v.climb) { const k = Math.min(1, v.hurt / 0.2); J.key = 'hurt'; J.face = 'shut'; J.tilt = J.tilt * (1 - k) - 0.3 * k; J.hF = two(J.hF, [-20, -62], k); J.hB = two(J.hB, [27, -56], k); J.footF = two(J.footF, [-12, -7], k); J.footB = two(J.footB, [14, -10], k); shift(J, ['head'], -4 * k, 1); }
    if (v.down > 0) { J.key = 'down'; const k = Math.min(1, v.down / 0.42), kk = k * k * (1 + 0.08 * Math.sin(Math.min(1, v.down / 0.7) * Math.PI)); J.face = v.down > 0.3 ? 'gone' : 'shut'; J.lie = -1.5 * kk; J.hF = two(J.hF, [4, -60], k); J.hB = two(J.hB, [25, -62], k); J.arm = 1.9 + 1.33 * k; J.footF = [-8, -6]; J.footB = [9, -7 - 5 * k * (1 - k) * 4]; }
    return solve(J);
  }
  function blow(arm, n, T) {
    const k = out(T / 0.1); if (arm === 'bow') return { h: [25, -51], a: 0.0, far: T < 0.05 ? [0, -51] : [-6, -53], tilt: 0 }; if (arm === 'gun') return { h: [23, -51 - 4 * Math.max(0, 1 - T / 0.1)], a: 1.57 - 0.5 * Math.max(0, 1 - T / 0.12), tilt: -0.05 }; if (arm === 'staff') return { h: two([4, -58], [22, -56], k), a: -0.35 + 0.95 * k, tilt: 0.08 };
    if (arm === 'spear' || (arm === 'sword' && n === 2)) return { h: two([-12, -44], [27, -49], k), a: 1.52, far: [-8, -40], tilt: 0.16 };
    if (arm === 'none') return n % 2 ? { h: two([-4, -48], [27, -53], k), a: 1.57, far: [6, -44], tilt: 0.12 } : { h: [4, -42], a: 1.57, far: two([4, -50], [31, -54], k), tilt: 0.1 };
    if (n === 1) { const a = 3.7 - 3.3 * k; return { h: [-10 + 26 * Math.sin(k * 1.9) + 4 * k, -30 - 36 * k], a: a, far: [-6, -44], tilt: 0.02 }; }
    const a = -1.2 + 3.5 * k; return { h: [-8 + 32 * Math.sin(k * 1.5), -74 + 38 * k], a: a, far: [-4, -40], tilt: 0.14 };
  }
  return { S: S, BONES: BONES, STRIDE: STRIDE, RUN: RUN, pose: pose, blow: blow, lerp: lerp, foot: foot, soft: soft };
})();
if (typeof module !== 'undefined') module.exports = Rig;
