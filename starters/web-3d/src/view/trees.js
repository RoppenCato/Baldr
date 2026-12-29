// Trees and bushes made by code: a trunk with limbs, and leaves painted on cards that lie on round puffs and are lit as the puffs are, so a crown has a light side and a dark side.
// Near ones have many cards, far ones few and larger. All of one kind are drawn at once (instanced). A new kind is a function in KINDS and its name in src/data/worlds.js.
import * as THREE from 'three';
import { TAU, clamp, lerp, seeded } from '../rules/maths.js';
import { U, paint } from './shade.js';
import { Shape } from './shapes.js';

/* ---- the leaves, painted once: four squares of one picture, in greys that the kind's own colour is laid on. 0 broad leaves, 1 small leaves, 2 a spruce branch, 3 a palm frond ---- */
function leafPicture(size = 1024) {
  const s = size / 2, cv = document.createElement('canvas'); cv.width = cv.height = size;
  const g = cv.getContext('2d', { willReadFrequently: true }), R = seeded(11),
    grey = (l, w = 0) => `rgb(${Math.round(255 * l * (1 + w))},${Math.round(255 * l)},${Math.round(255 * l * (1 - w * 1.6))})`;
  const leaf = (x, y, a, l, w, c) => {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -l / 2); g.bezierCurveTo(w, -l * 0.28, w * 0.9, l * 0.25, 0, l / 2);
    g.bezierCurveTo(-w * 0.9, l * 0.25, -w, -l * 0.28, 0, -l / 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = Math.max(1, w * 0.12);
    g.beginPath(); g.moveTo(0, -l * 0.42); g.lineTo(0, l * 0.42); g.stroke(); g.restore();
  };
  const cluster = (ox, oy, n, l, w, spread) => {
    for (let k = 0; k < n; k++) {
      const u = k / n, a = R() * TAU, r = Math.sqrt(R()) * spread * (1 - 0.25 * u), x = ox + s / 2 + Math.sin(a) * r * s,
        y = oy + s / 2 + Math.cos(a) * r * s * 0.94;
      leaf(x, y, Math.atan2(x - ox - s / 2, -(y - oy - s / 2)) + (R() - 0.5) * 2.2, l * s * (0.8 + R() * 0.45), w * s * (0.8 + R() * 0.4),
        grey(lerp(0.50, 0.98, u) * (0.88 + R() * 0.16), (R() - 0.4) * 0.10));
    }
  };
  cluster(0, 0, 150, 0.150, 0.046, 0.415); cluster(s, 0, 190, 0.088, 0.032, 0.43);
  // the branch grows from the foot of its square upward: a stem, twigs to both sides, needles on them
  const twig = (x, y, a, l, d) => {
    const n = Math.round(l / (s * 0.011));
    for (let k = 0; k <= n; k++) {
      const u = k / n, px = x + Math.sin(a) * l * u, py = y - Math.cos(a) * l * u, m = s * 0.050 * (1 - u * 0.45) * d;
      for (const e of [-1, 1]) {
        g.strokeStyle = grey(lerp(0.52, 1, u * 0.5 + R() * 0.5), (R() - 0.5) * 0.08); g.lineWidth = s * 0.0085; g.beginPath(); g.moveTo(px, py);
        g.lineTo(px + Math.sin(a + e * 0.85) * m, py - Math.cos(a + e * 0.85) * m); g.stroke();
      }
    }
  };
  {
    const ox = 0, oy = s;
    for (let k = 0; k < 15; k++) {
      const u = k / 15, y = oy + s * (0.97 - u * 0.86), l = s * 0.43 * (1 - u) ** 0.75 * (0.85 + R() * 0.25) + s * 0.03;
      twig(ox + s / 2, y, 1.02 - u * 0.35, l, 1); twig(ox + s / 2, y - s * 0.02, -1.02 + u * 0.35, l, 1);
    }
    twig(ox + s / 2, oy + s * 0.97, 0, s * 0.92, 1.1);
  }
  {
    const ox = s, oy = s;
    for (let k = 0; k < 46; k++) {
      const u = k / 46, y = oy + s * (0.97 - u * 0.92), l = s * 0.47 * Math.sin(Math.PI * clamp(0.12 + u * 0.86, 0, 1)) ** 0.6;
      for (const e of [-1, 1]) {
        const a = e * (1.15 - u * 0.75); leaf(ox + s / 2 + Math.sin(a) * l / 2, y - Math.cos(a) * l / 2, a, l, s * 0.014, grey(0.66 + R() * 0.32));
      }
    }
    g.strokeStyle = grey(0.8, 0.1); g.lineWidth = s * 0.014; g.beginPath(); g.moveTo(ox + s / 2, oy + s * 0.99); g.lineTo(ox + s / 2, oy + s * 0.05);
    g.stroke();
  }
  // no dark rim where the leaf ends
  const im = g.getImageData(0, 0, size, size), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = d[i + 1] = d[i + 2] = 178; }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), size, size, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const CELL = [[0, 0], [0.5, 0], [0, 0.5], [0.5, 0.5]];      // (v grows downward in the picture)

/* ---- leaves: a card is either turned to the eye (its middle in `position`, its corner in `turn`) or lies as it is made (turn 0) ---- */
class Leaves {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.t = []; this.i = []; }
  /** A card at m that always looks at the eye. up: how it is lit; shade: how dark; */
  puff(m, up, size, cell, shade, spin) {
    const at = this.p.length / 3, [cu, cv] = CELL[cell], c = Math.cos(spin), s = Math.sin(spin);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      this.p.push(...m); this.n.push(...up); this.c.push(shade, shade, shade); this.t.push((x * c - y * s) * size / 2, (x * s + y * c) * size / 2, 1);
      this.uv.push(cu + (x * 0.5 + 0.5) * 0.5, cv + (0.5 - y * 0.5) * 0.5);
    }
    this.i.push(at, at + 1, at + 2, at, at + 2, at + 3);
  }
  /** A strip that lies: points along its middle, a side way, its width; the picture's foot at the first point. */
  strip(line, side, wide, up, cell, shade) {
    const at = this.p.length / 3, [cu, cv] = CELL[cell];
    line.forEach((q, k) => {
      const v = k / (line.length - 1);
      for (const e of [-1, 1]) {
        this.p.push(q[0] + side[0] * wide * e / 2, q[1] + side[1] * wide * e / 2, q[2] + side[2] * wide * e / 2);
        const u = typeof up === 'function' ? up(v, e) : up; this.n.push(...u); const s = typeof shade === 'function' ? shade(v) : shade; this.c.push(s, s, s);
        this.t.push(0, 0, 0.35 + v * 0.65); this.uv.push(cu + (e * 0.5 + 0.5) * 0.5, cv + (1 - v) * 0.5);
      }
      if (k) { const b = at + k * 2; this.i.push(b - 2, b - 1, b, b - 1, b + 1, b); }
    });
  }
  geometry() {
    const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n); g.setAttribute('position', f(this.p, 3));
    g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.uv, 2)); g.setAttribute('turn', f(this.t, 3));
    g.setIndex(this.i); return g;
  }
}
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };

/** A crown of puffs [x, y, z, radius]: cards spread over each, darker inside and below. */
function crown(puffs, per, size, cell, R, { lift = 0.25, small = 1 } = {}) {
  const V = new Leaves(), mid = [0, 0, 0]; let w = 0; for (const [x, y, z, r] of puffs) { mid[0] += x * r; mid[1] += y * r; mid[2] += z * r; w += r; }
  mid.forEach((v, i) => { mid[i] = v / w; });
  const low = Math.min(...puffs.map((q) => q[1] - q[3])), top = Math.max(...puffs.map((q) => q[1] + q[3]));
  for (const [x, y, z, r] of puffs) for (let k = 0; k < per; k++) {
    const u = (k + 0.5) / per, h = 1 - 1.72 * u, a = k * 2.39996 + R() * 0.7, q = Math.sqrt(1 - h * h), d = [Math.sin(a) * q, h, Math.cos(a) * q],
      m = r * (0.62 + R() * 0.26), p = [x + d[0] * m, y + d[1] * m * 0.86, z + d[2] * m];
    const o = unit([p[0] - mid[0], (p[1] - mid[1]) * 0.9, p[2] - mid[2]]), n = unit([d[0] * 0.55 + o[0] * 0.75, d[1] * 0.55 + o[1] * 0.75 + lift, d[2] * 0.55 + o[2] * 0.75]);
    const out = clamp(Math.hypot(p[0] - mid[0], p[1] - mid[1], p[2] - mid[2]) / ((top - low) * 0.5), 0, 1),
      shade = lerp(0.52, 1.04, clamp(0.45 * out + 0.55 * (p[1] - low) / (top - low), 0, 1)) * (0.92 + R() * 0.16);
    V.puff(p, n, size * (0.82 + R() * 0.36) * small, cell, shade, R() * TAU);
  }
  return V.geometry();
}
const limb = (a, b, r, R, bend = 0.25) => {
  const o = [];
  for (let k = 0; k <= 4; k++) {
    const u = k / 4, s = Math.sin(Math.PI * u) * bend;
    o.push([lerp(a[0], b[0], u) + s * (R() - 0.5), lerp(a[1], b[1], u ** 0.85) + s * (R() - 0.2) * 0.5, lerp(a[2], b[2], u) + s * (R() - 0.5),
      r * (1 - 0.72 * u)]);
  }
  return o;
};
const flare = (r, h, n, R, bend) => {
  const o = [], a = R() * TAU, dx = Math.sin(a) * bend, dz = Math.cos(a) * bend;
  for (let k = 0; k <= n; k++) {
    const u = k / n;
    o.push([dx * Math.sin(u * 2.6), h * u - 0.25 * (1 - u), dz * Math.sin(u * 2.2 + 0.3) - dz * 0.29, r * (1 + 0.95 * Math.exp(-u * 13)) * (1 - 0.45 * u)]);
  }
  return o;
};
const BARK = (l) => () => [l, l, l];

/* Each kind: { bark, leaf } for near and for far. Metres; a grown one at size 1. */
const KINDS = {
  oak(near, R) {
    const T = new Shape(), n = near ? 9 : 5, puffs = []; T.tube(flare(0.36, 4.3, near ? 8 : 4, R, 0.30), n, BARK(1), { cap: false });
    const N = 7;
    for (let k = 0; k < N; k++) {
      const a = k / N * TAU + R() * 0.6, r = 1.75 + R() * 0.75, y = 4.3 + R() * 1.5, p = [Math.sin(a) * r, y, Math.cos(a) * r];
      puffs.push([...p, 1.42 + R() * 0.42]);
      if (near || k % 2) T.tube(limb([0, 2.3 + R() * 1.1, 0], [p[0] * 0.92, p[1] - 0.1, p[2] * 0.92], 0.15, R), near ? 6 : 3, BARK(0.92), { cap: false });
    }
    puffs.push([0.2, 6.6, 0.1, 1.95], [-0.7, 5.8, 0.9, 1.6], [0.9, 5.7, -0.8, 1.6]);
    return { bark: T.geometry(), leaf: crown(puffs, near ? 26 : 8, near ? 1.35 : 2.35, 0, R) };
  },
  birch(near, R) {
    const T = new Shape(), puffs = [],
      line = flare(0.17, 8.2, near ? 10 : 5, R, 0.35).map((q, i, A) => [q[0], q[1], q[2], q[3] * (1 - 0.55 * i / (A.length - 1))]);
    T.tube(line, near ? 8 : 4, BARK(1), { x: () => 1 });
    for (let k = 0; k < 10; k++) {
      const u = k / 9, a = k * 2.4 + R(), y = 3.1 + u * 5.2, r = (1 - u) ** 0.7 * 1.35 + 0.15;
      puffs.push([Math.sin(a) * r, y - 0.15, Math.cos(a) * r, 1.06 - u * 0.36 + R() * 0.15]);
      if (near && k < 8)
        T.tube(limb([line[0][0], y - 0.9, line[0][2]], [Math.sin(a) * r, y, Math.cos(a) * r], 0.045, R, 0.15), 4, BARK(0.55), { cap: false, x: () => 0 });
    }
    return { bark: T.geometry({ x: 'white' }), leaf: crown(puffs, near ? 16 : 5, near ? 1.15 : 2.0, 1, R, { lift: 0.3 }) };
  },
  spruce(near, R) {
    const T = new Shape(), V = new Leaves(), rows = near ? 13 : 7, H = 10.4;
    T.tube(flare(0.24, H, near ? 6 : 3, R, 0.08).map((q, i, A) => [q[0], q[1], q[2], q[3] * (1 - 0.8 * i / (A.length - 1))]), near ? 7 : 4, BARK(0.9));
    for (let k = 0; k < rows; k++) {
      const u = k / (rows - 1), y = 1.25 + (H - 1.7) * u ** 0.92, r = (1 - u) ** 0.82 * 2.35 + 0.32, n = near ? (u > 0.8 ? 5 : 8) : (u > 0.8 ? 4 : 6),
        wide = near ? r * 0.92 + 0.15 : r * 1.35 + 0.2;
      for (let q = 0; q < n; q++) {
        const a = (q + (k % 2) * 0.5 + R() * 0.3) / n * TAU, l = r * (0.84 + R() * 0.32), sx = Math.sin(a), cz = Math.cos(a),
          droop = 0.34 + (1 - u) * 0.24 + R() * 0.12, line = [];
        for (let j = 0; j <= 3; j++) { const v = j / 3; line.push([sx * l * v, y + 0.30 * v * l * 0.4 - droop * l * v * v, cz * l * v]); }
        V.strip(line, [cz, (R() - 0.5) * 0.5, -sx], wide, (v, e) => unit([sx * 0.85 + cz * e * 0.45, 0.62, cz * 0.85 - sx * e * 0.45]), 2,
          (v) => lerp(0.42, 1.06, v ** 0.8) * (0.86 + 0.18 * u));
      }
    }
    for (let q = 0; q < 3; q++) {
      const a = q / 3 * Math.PI; V.strip([[0, H - 1.15, 0], [0, H - 0.5, 0], [0, H + 0.35, 0]], [Math.sin(a), 0, Math.cos(a)], 0.7, [0, 1, 0.1], 2, 1);
    }
    return { bark: T.geometry(), leaf: V.geometry() };
  },
  dead(near, R) {
    const T = new Shape();
    T.tube(flare(0.26, 6.6, 7, R, 0.5).map((q, i, A) => [q[0], q[1], q[2], q[3] * (1 - 0.72 * i / (A.length - 1))]), near ? 7 : 4, BARK(0.85));
    for (let k = 0; k < (near ? 9 : 5); k++) {
      const a = k * 2.4 + R(), y = 2 + k * 0.5, l = 1.7 - k * 0.12;
      T.tube(limb([0, y, 0], [Math.sin(a) * l, y + 0.5 + R() * 0.8, Math.cos(a) * l], 0.085, R, 0.5), near ? 5 : 3, BARK(0.8));
    }
    return { bark: T.geometry() };
  },
  thorn(near, R) {
    const T = new Shape(), puffs = []; T.tube(flare(0.22, 2.3, 6, R, 0.5), near ? 7 : 4, BARK(0.95), { cap: false });
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * TAU + R() * 0.5, r = 1.5 + R() * 1.1, y = 4.0 + R() * 0.55, p = [Math.sin(a) * r, y, Math.cos(a) * r];
      puffs.push([...p, 0.85 + R() * 0.25]);
      if (near || k % 2) T.tube(limb([0, 1.7 + R() * 0.5, 0], p, 0.10, R, 0.5), near ? 5 : 3, BARK(0.9), { cap: false });
    }
    puffs.push([0, 4.35, 0, 1.0], [0.8, 4.4, 0.5, 0.9]);
    return { bark: T.geometry(), leaf: crown(puffs, near ? 13 : 4, near ? 1.0 : 1.7, 1, R, { lift: 0.6 }) };
  },
  cactus(near, R) {
    const T = new Shape(), n = near ? 12 : 6, c = (u, w) => { const l = 0.72 + 0.28 * Math.abs(Math.cos(w * 5)); return [0.62 * l, 0.86 * l, 0.46 * l]; };
    T.tube([[0, -0.2, 0, 0.26], [0, 1.2, 0, 0.29], [0.02, 2.6, 0, 0.27], [0, 3.3, 0, 0.20], [0, 3.5, 0, 0.08]], n, c);
    for (const [s, y, h] of [[1, 1.35, 1.25], [-1, 1.75, 0.95]])
      T.tube([[s * 0.2, y, 0, 0.15], [s * 0.62, y + 0.05, 0, 0.17], [s * 0.78, y + 0.35, 0, 0.18], [s * 0.78, y + h, 0, 0.16],
        [s * 0.78, y + h + 0.12, 0, 0.06]], n, c); return { bark: T.geometry(), plain: 1 };
  },
  palm(near, R) {
    const T = new Shape(), V = new Leaves(), lean = 1.3, H = 6.6, line = [];
    for (let k = 0; k <= 9; k++) {
      const u = k / 9; line.push([lean * u * u, H * u - 0.2, 0.2 * Math.sin(u * 3), 0.21 - 0.09 * u + (k % 2) * 0.012 + 0.12 * Math.exp(-u * 12)]);
    }
    T.tube(line, near ? 8 : 4, BARK(1));
    for (let k = 0; k < (near ? 13 : 9); k++) {
      const a = k * 2.4, l = 2.7 + R() * 0.7, up = 0.95 - (k / 13) * 0.75, pts = [];
      for (let j = 0; j <= 6; j++) {
        const v = j / 6;
        pts.push([lean + Math.sin(a) * l * v * (1 - 0.12 * v), H - 0.2 + up * l * v * 0.75 - 1.05 * l * v * v * 0.62,
          0.2 + Math.cos(a) * l * v * (1 - 0.12 * v)]);
      }
      V.strip(pts, [Math.cos(a), 0, -Math.sin(a)], 1.0, (v) => unit([Math.sin(a) * v * 0.8, 1, Math.cos(a) * v * 0.8]), 3, (v) => lerp(0.62, 1.05, v));
    }
    return { bark: T.geometry(), leaf: V.geometry() };
  },
  bush(near, R) {
    const puffs = [];
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + R(), r = 0.42 + R() * 0.2; puffs.push([Math.sin(a) * r, 0.42 + R() * 0.2, Math.cos(a) * r, 0.46 + R() * 0.14]);
    }
    puffs.push([0, 0.78, 0, 0.52]); return { leaf: crown(puffs, near ? 13 : 4, near ? 0.66 : 1.15, 1, R, { lift: 0.35 }) };
  },
};
const TINT = { oak: '#ffffff', birch: '#dfe89a', spruce: '#ffffff', thorn: '#ffffff', palm: '#ffffff', bush: '#e6eeb0' };

const TURN = 'attribute vec3 turn;';
const LEAFMOVE = `float sway = turn.z; vec2 wx = uWind * (sin(uTime * 1.1 + at.x * .07 + at.z * .05) * .5 + .6) * uGust;
    at.xz += wx * .012 * max(at.y - instanceMatrix[3].y, 0.) * sway;
    at.xyz += vec3(sin(uTime * 2.7 + at.x * 1.7 + at.y), sin(uTime * 2.3 + at.z * 1.9), cos(uTime * 2.5 + at.x * 1.3)) * .022 * sway * uGust;
  float big = length(instanceMatrix[0].xyz);
  vec3 rt = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), up2 = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  float fl = sin(uTime * 1.9 + at.x * 3. + at.z * 2.) * .05 * uGust; at.xyz += (rt * (turn.x - turn.y * fl) + up2 * (turn.y + turn.x * fl)) * big;`;
// leaves that would come between the eye and him, or hang before the eye, draw themselves in (their shadows stay)
const ASIDE = LEAFMOVE.replace('float big = length(instanceMatrix[0].xyz);', `float big = length(instanceMatrix[0].xyz);
    vec3 toHim = vec3(uHero.x, uHero.z + 1.1, uHero.y) - uEye;
    float along = clamp(dot(at.xyz - uEye, toHim) / max(dot(toHim, toHim), .01), 0., 1.), wide = mix(3.2, 1.7, along);
    big *= smoothstep(wide * .45, wide, distance(at.xyz, uEye + toHim * along));`);
// leaves far away do not thin out
const THIN =
  'vec2 tx = vMapUv * 1024.; float lod = max(0., .5 * log2(max(dot(dFdx(tx), dFdx(tx)), dot(dFdy(tx), dFdy(tx))))); diffuseColor.a *= 1. + lod * .30;';

export function makeTrees(L, q, picture = leafPicture()) {
  const W = L.W, grp = new THREE.Group(); grp.name = 'trees';
  const leafMat = paint(new THREE.MeshLambertMaterial({ map: picture, alphaTest: 0.5, vertexColors: true, side: THREE.DoubleSide, alphaToCoverage: q.antialias }), {
    key: `leaf${q.antialias}`, vertHead: `${TURN} uniform vec3 uEye; varying vec3 vN;
        varying float vHigh;`, vert: 'vN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal); vHigh = position.y;', world: ASIDE, fragHead: 'varying vec3 vN; varying float vHigh; uniform float uWhite;',
    frag: `${THIN} vec3 n = normalize(vN); diffuseColor.rgb *= mix(1., .80 + .4 * n1(vAt.xz * .05), .8);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, 1.) * (.8 + .2 * vColor.r), uWhite * smoothstep(.40, .66, n.y * .75 + vColor.r * .32 + (n1(vAt.xy * .4) - .5) * .5));`,
    normal: 'normal = normalize((viewMatrix * vec4(normalize(normalize(vN) + uSun * .22), 0.)).xyz);',
    lit: 'float thru = pow(max(dot(normalize(vAt - uEye), uSun), 0.), 4.) * step(0., uSun.y); outgoingLight += diffuseColor.rgb * uSunCol * thru * smoothstep(.6, 1.05, vColor.r) * .75;',
  });
  const barkMat = paint(new THREE.MeshLambertMaterial({ vertexColors: true }), {
    key: 'bark', vertHead: 'varying vec3 vP, vUp;', vert: 'vP = position; vUp = normalize(mat3(instanceMatrix) * normal);',
      world: 'at.xz += uWind * (sin(uTime * 1.1 + at.x * .07 + at.z * .05) * .5 + .6) * uGust * .012 * max(at.y - instanceMatrix[3].y, 0.);',
      fragHead: 'varying vec3 vP, vUp; uniform float uWhite; uniform vec3 uBark, uGround;', uniforms: { uBark: { value: new THREE.Color(W.bark) } },
    frag: `float a = atan(vP.x, vP.z) * .32, f = n1(vec2(a * 3., vP.y * .13)) * .6 + n1(vec2(a * 9., vP.y * .5)) * .4;
        diffuseColor.rgb *= uBark * (.45 + 1.1 * f);
        diffuseColor.rgb = mix(diffuseColor.rgb, uGround * (.4 + .6 * f), smoothstep(1.5, .1, vP.y + (f - .5) * 2.) * .55 * (1. - uWhite));
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, 1.), uWhite * smoothstep(.35, .7, vUp.y + (f - .5) * .5));`,
  });
  const birchMat = paint(new THREE.MeshLambertMaterial({ vertexColors: true }), {
    key: 'birch', vertHead: 'varying vec3 vP; attribute float white; varying float vW;', vert: 'vP = position; vW = white;',
      world: 'at.xz += uWind * (sin(uTime * 1.1 + at.x * .07 + at.z * .05) * .5 + .6) * uGust * .012 * max(at.y - instanceMatrix[3].y, 0.);',
      fragHead: 'varying vec3 vP; varying float vW;',
    frag: 'float a = atan(vP.x, vP.z) * .32, d = smoothstep(.60, .68, n1(vec2(a * .9, vP.y * .55)) * .55 + n1(vec2(a * 2.6 + .4, vP.y * 1.9)) * .45), low = smoothstep(1.1, .1, vP.y + n1(vec2(a, vP.y * .3))); '
      + 'diffuseColor.rgb = mix(vec3(.22, .16, .12), mix(vec3(.86, .83, .76) * (.85 + .25 * n1(vec2(a * 2., vP.y * .2))), vec3(.10, .085, .075), max(d, low * .8)), vW);',
  });
  const plain = paint(new THREE.MeshLambertMaterial({ vertexColors: true }), { key: 'plain', frag: 'diffuseColor.rgb *= .8 + .4 * n1(vAt.xz * .3 + vAt.y * .4);' });
  // what throws the leaves' shadow moves as they do
  const dark = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: picture, alphaTest: 0.5, side: THREE.DoubleSide });
  dark.onBeforeCompile = (s) => { Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${TURN} uniform float uTime, uGust;
      uniform vec2 uWind;`).replace('#include <project_vertex>', `vec4 at = modelMatrix * instanceMatrix * vec4(transformed, 1.); ${LEAFMOVE} gl_Position = projectionMatrix * viewMatrix * at;`); };

  const sets = [], col = new THREE.Color(), leafCol = new THREE.Color(W.leaf), dry = new THREE.Color(W.dry);
  for (const what of Object.keys(KINDS)) {
    const list = L.things.filter((t) => t.what === what); if (!list.length) continue;
    list.forEach((t, i) => {
      const r = seeded(i * 7 + 1);
      t.m = new THREE.Matrix4().compose(new THREE.Vector3(t.x, t.y - 0.05, t.z),
        new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 0.08, t.yaw, (r() - 0.5) * 0.08)),
        new THREE.Vector3(t.s, t.s * (0.92 + r() * 0.16), t.s));
      t.c = col.copy(leafCol).multiply(new THREE.Color(TINT[what] || '#fff')).lerp(dry, r() * 0.28).multiplyScalar(1.02 + r() * 0.28).toArray();
    });
    const make = (near) => {
      const K = KINDS[what](near, seeded(what.length * 31 + 5)), o = [];
      for (const part of ['bark', 'leaf']) {
        if (!K[part]) continue;
        const M = new THREE.InstancedMesh(K[part], part === 'leaf' ? leafMat : K.plain ? plain : what === 'birch' ? birchMat : barkMat, list.length);
        M.count = 0; M.frustumCulled = false; M.castShadow = near && q.shadows; M.receiveShadow = near && part === 'bark';
        if (part === 'leaf') { M.setColorAt(0, col.set('#fff')); M.customDepthMaterial = dark; } M.name = `${what} ${part} ${near ? 'near' : 'far'}`;
        o.push(M); grp.add(M);
      }
      return o;
    };
    sets.push({ list, near: make(true), far: make(false) });
  }
  const last = new THREE.Vector3(1e9), was = new THREE.Vector3(), way = new THREE.Vector3(), f = new THREE.Frustum(), M = new THREE.Matrix4(), S = new THREE.Sphere();
  /** Chooses which are drawn, and how richly; only when the eye has moved or turned. */
  grp.tick = (cam, force) => {
    cam.getWorldDirection(way); if (!force && last.distanceToSquared(cam.position) < 2.2 && way.dot(was) > 0.997) return; last.copy(cam.position); was.copy(way);
    f.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const R2 = q.treesNear ** 2, F2 = q.treesFar ** 2;
    for (const s of sets) {
      let n = 0, m = 0;
      for (const t of s.list) {
        const dx = t.x - cam.position.x, dz = t.z - cam.position.z, d = dx * dx + dz * dz; if (d > F2) continue; const near = d < R2 * t.s;
        if (d > 1100) { S.center.set(t.x, t.y + 5, t.z); S.radius = 9 * t.s; if (!f.intersectsSphere(S)) continue; } const k = near ? n++ : m++;
        for (const I of near ? s.near : s.far) { I.setMatrixAt(k, t.m); if (I.instanceColor) I.instanceColor.setXYZ(k, t.c[0], t.c[1], t.c[2]); }
      }
      for (const [A, c] of [[s.near, n], [s.far, m]])
        for (const I of A) { I.count = c; I.visible = c > 0; I.instanceMatrix.needsUpdate = true; if (I.instanceColor) I.instanceColor.needsUpdate = true; }
    }
  };
  return grp;
}
export { leafPicture };
