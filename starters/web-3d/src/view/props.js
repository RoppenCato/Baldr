// Stones and what people have left: the camp he begins at, the broken tower with its fire, a sign. All made by code; a prop of your own is a function in PROPS here and an add('its name', x, z) in src/rules/land.js. A model from a file: src/view/models.js.
import * as THREE from 'three';
import { CELL, HALF, N } from '../rules/land.js';
import { TAU, fbm, lerp, noise, seeded, toward } from '../rules/maths.js';
import { GROUND, U, paint } from './shade.js';
import { Shape } from './shapes.js';

function stone(k, near) {
  const g = new THREE.IcosahedronGeometry(1, near ? 5 : 2), P = g.attributes.position, R = seeded(k * 13 + 4);
  // flat sides, as where it has split
  const cuts = Array.from({ length: 9 },
    () => {
      const a = R() * TAU, y = R() * 1.7 - 0.7, q = Math.sqrt(Math.max(0, 1 - y * y)); return [Math.sin(a) * q, y, Math.cos(a) * q, 0.60 + R() * 0.24];
    });
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    for (const [a, b, c, d] of cuts) { const o = x * a + y * b + z * c - d; if (o > 0) { x -= a * o * 0.94; y -= b * o * 0.94; z -= c * o * 0.94; } }
    const f = 1 + fbm(x * 1.7 + k * 9, z * 1.7 + y * 1.3, k, 4) * 0.16; P.setXYZ(i, x * f * 1.12, (y * 0.80 + 0.12) * f, z * f * 0.98);
  }
  const m = new Map(), idx = [], pos = [];      // corners that lie on each other made one, so that it is lit as one body
  for (let i = 0; i < P.count; i++) {
    const q = [P.getX(i), P.getY(i), P.getZ(i)], s = q.map((v) => v.toFixed(3)).join(); if (!m.has(s)) { m.set(s, pos.length / 3); pos.push(...q); }
    idx.push(m.get(s));
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setIndex(idx); o.computeVertexNormals(); return o;
}

const FOOT = `uniform sampler2D uHigh; float highAt(vec2 q) { return texture2D(uHigh, (q / ${CELL.toFixed(1)} + ${(HALF / CELL + 0.5).toFixed(1)}) / ${N.toFixed(1)}).r; }`;
/* Grain, moss or snow on what looks up, and the ground's own colour at the foot, so a thing stands in the land and not on it. */
const WORN = `float gy = vAt.y - highAt(vAt.xz), a = n1(vAt.xz * .31 + vAt.y * .23), b = n1(vAt.zx * 1.3 - vAt.y * .9), c = texture2D(uNoise, vAt.xz * 1.9 + vAt.y * 1.7).a;
    vec3 up = normalize(vUp);
  diffuseColor.rgb *= .62 + .42 * a + .28 * b + .14 * c;
  diffuseColor.rgb = mix(diffuseColor.rgb, uGround * vec3(.72, .82, .5) * (.55 + .7 * b), smoothstep(.50, .86, up.y * .8 + a * .5 - .06) * .85 * (1. - uWhite) * uMoss);
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, 1.), uWhite * smoothstep(.45, .72, up.y + (b - .5) * .5));
  float bare; vec3 g = groundAt(vAt.xz, highAt(vAt.xz), 1., bare); diffuseColor.rgb = mix(diffuseColor.rgb, g * .82, smoothstep(.20, .0, gy + (b - .5) * .22) * .9);`;
const worn = (key, W, { moss = 1, colors = false } = {}) => paint(new THREE.MeshLambertMaterial({ vertexColors: colors, color: colors ? '#fff' : W.rock }), {
  key, uniforms: { uMoss: { value: W.hum === 'desert' ? 0 : moss } }, vertHead: 'varying vec3 vUp;',
    vert: '#ifdef USE_INSTANCING\nvUp = mat3(instanceMatrix) * normal;\n#else\nvUp = mat3(modelMatrix) * normal;\n#endif',
  fragHead: `varying vec3 vUp; uniform float uMoss; ${GROUND} ${FOOT} float grit(vec2 q) { return n1(q * 1.1) + texture2D(uNoise, q * 1.7).a * .3; }`, frag: WORN,
  normal: 'vec2 q = vAt.xz + vAt.y * vec2(.7, -.6); float e = .06, n0 = grit(q); normal = normalize(normal + (viewMatrix * vec4(n0 - grit(q + vec2(e, 0.)), 0., n0 - grit(q + vec2(0., e)), 0.)).xyz * .9);',
});

export function makeStones(L, q) {
  const grp = new THREE.Group(), mat = worn('stone', L.W), c = new THREE.Color(), o = new THREE.Object3D(); grp.name = 'stones';
  for (let k = 0; k < 3; k++) {
    const list = L.things.filter((t) => t.what === 'stone' && t.n === k); if (!list.length) continue;
    const M = new THREE.InstancedMesh(stone(k, q.name !== 'low'), mat, list.length);
    list.forEach((t, i) => {
      const r = seeded(i + k * 100); o.position.set(t.x, t.y - 0.12 * t.s, t.z); o.rotation.set((r() - 0.5) * 0.3, t.yaw, (r() - 0.5) * 0.3);
      o.scale.set(t.s, t.s * (0.8 + r() * 0.3), t.s * (0.85 + r() * 0.3)); o.updateMatrix(); M.setMatrixAt(i, o.matrix);
      M.setColorAt(i, c.setScalar(0.85 + r() * 0.3));
    });
    M.castShadow = q.shadows; M.receiveShadow = true; M.frustumCulled = false; grp.add(M);
  }
  return grp;
}

const WOOD = '#7d5f41', DARK = '#4d3a2a', PALE = '#a98a62', RED = '#9a3a2c';
const fromDoor = (a) => Math.abs(((a + Math.PI) % TAU + TAU) % TAU - Math.PI);
export const PROPS = {
  tent(S) {
    const w = 1.45, h = 1.95, l = 2.9, stripe = (p) => (Math.floor((p[2] + 9) / 0.48) % 2 ? [0.62, 0.55, 0.40] : [0.46, 0.13, 0.09]);
    for (const s of [-1, 1]) {      // the cloth, hanging a little between its poles
      const g = new THREE.PlaneGeometry(1, 1, 7, 10), P = g.attributes.position;
      for (let i = 0; i < P.count; i++) {
        const u = P.getX(i) + 0.5, v = P.getY(i) + 0.5, sag = Math.sin(Math.PI * u) * 0.14 + Math.sin(Math.PI * v) * 0.10;
        P.setXYZ(i, s * (w * (1 - u) - sag * 0.4), h * u - sag + 0.02 - (1 - Math.abs(v * 2 - 1)) * 0.06 * u, (v - 0.5) * l * (1 + 0.08 * (1 - u)));
      }
      g.computeVertexNormals(); const Q = g.attributes.normal;
      for (let i = 0; i < Q.count; i++) if (Q.getX(i) * s < 0) Q.setXYZ(i, -Q.getX(i), -Q.getY(i), -Q.getZ(i)); S.add(g, stripe);
      for (const z of [-l / 2 - 0.02, l / 2 + 0.02]) S.tube([[s * (w + 0.12), -0.15, z, 0.045], [0, h, z, 0.042], [-s * 0.24, h + 0.36, z, 0.036]], 6, WOOD);
    }
    S.tube([[0, h - 0.02, -l / 2 - 0.25, 0.045], [0, h - 0.05, 0, 0.045], [0, h - 0.02, l / 2 + 0.25, 0.045]], 6, WOOD);
    S.hewn(1.2, 0.10, 2.0, '#8b6d4a', { at: [0, 0.10, -0.2] }).hewn(0.9, 0.12, 0.5, '#b7a585', { at: [0, 0.19, -0.9] });
  },
  log(S) {
    S.tube([[0, 0.20, -0.85, 0.20], [0.03, 0.23, 0, 0.215], [0, 0.20, 0.85, 0.19]], 9, '#6b5038');
    S.add(new THREE.CircleGeometry(0.19, 10), PALE, { at: [0, 0.20, 0.853] })
      .add(new THREE.CircleGeometry(0.2, 10), PALE, { at: [0, 0.20, -0.853], turn: [0, Math.PI, 0] });
  },
  sign(S) {
    S.tube([[0, -0.2, 0, 0.065], [0.02, 1.0, 0, 0.06], [0, 2.0, 0.01, 0.05]], 7, WOOD)
    .hewn(0.95, 0.24, 0.055, PALE, { at: [0.14, 1.62, 0.07], turn: [0, 0.05, 0.04] }, 2)
    .hewn(0.78, 0.20, 0.05, '#8f7350', { at: [-0.08, 1.30, 0.07], turn: [0, -0.1, -0.05] }, 5);
  },
  fire(S) {
    const R = seeded(5);
    for (let k = 0; k < 11; k++) {
      const a = k / 11 * TAU, r = 0.52 + R() * 0.05;
      S.add(new THREE.IcosahedronGeometry(0.14 + R() * 0.05, 1), '#7c7a74',
        { at: [Math.sin(a) * r, 0.04, Math.cos(a) * r], size: [1.1, 0.75, 1], turn: [0, R() * 6, 0] });
    }
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU + 0.3;
      S.tube([[Math.sin(a) * 0.44, 0.03, Math.cos(a) * 0.44, 0.052], [Math.sin(a) * 0.05, 0.36, Math.cos(a) * 0.05, 0.04]], 6, k % 2 ? DARK : '#2c211b');
    }
  },
  tower(S) {
    const R = seeded(9), top = (a) => 3.0 + 4.6 * Math.max(0, Math.cos(a - 2.5)) ** 1.4 + 0.9 * noise(a * 2.2, 3, 4),
      grey = (c) => { const q = new THREE.Color('#9a958a').multiplyScalar(c).toArray(); return () => q; };
    for (let row = 0; row < 18; row++) for (let k = 0; k < 19; k++) {
      const y = row * 0.44, a = (k + (row % 2) * 0.5) / 19 * TAU, d = fromDoor(a), c = 0.75 + R() * 0.45, j = [R(), R(), R(), R(), R(), R()].map((v) => v - 0.5);
      if (y > top(a) || (d < 0.42 && y < 2.5) || (row > 8 && y < 5 && Math.abs(d - 1.9) < 0.10)) continue;
      const r = 4.15 - y * 0.035;
      S.hewn(1.36, 0.45, 0.80, grey(c), {
        at: [Math.sin(a) * r + j[0] * 0.06, y + 0.12 + j[1] * 0.03, Math.cos(a) * r + j[2] * 0.06], turn: [j[3] * 0.05, a + j[4] * 0.06, j[5] * 0.04],
        rough: 0.13
      }, row * 40 + k);
    }
    S.hewn(2.9, 0.42, 0.95, '#8d887d', { at: [0, 2.66, 4.1] }, 3);
    for (let k = 0; k < 16; k++) {
      const a = R() * TAU, r = 5 + R() * 2.4;
      if (fromDoor(a) > 0.6)
        S.hewn(0.8 + R() * 0.6, 0.42, 0.7, '#8d897f',
          { at: [Math.sin(a) * r, 0.1 + R() * 0.1, Math.cos(a) * r], turn: [(R() - 0.5) * 0.7, R() * 6, (R() - 0.5) * 0.7], rough: 0.13 }, k);
    }
    S.tube([[-2.0, 0, 4.9, 0.075], [-2.0, 3.0, 4.9, 0.065], [-1.98, 5.4, 4.9, 0.05]], 7, WOOD);
  },
};

export function makeProps(L, q) {
  const grp = new THREE.Group(), mat = worn('prop', L.W, { moss: 0.35, colors: true }); mat.side = THREE.DoubleSide; grp.name = 'props'; grp.fires = [];
  for (const t of L.things) {
    if (!PROPS[t.what]) continue;
    const S = new Shape(); PROPS[t.what](S);
    const m = new THREE.Mesh(S.geometry(), mat); m.position.set(t.x, t.y - (t.what === 'tower' ? 0.25 : 0.03), t.z); m.rotation.y = t.yaw;
    m.scale.setScalar(t.s); m.castShadow = q.shadows; m.receiveShadow = true; m.updateMatrixWorld(); m.matrixAutoUpdate = false; grp.add(m);
    if (t.what === 'fire') grp.fires.push(new THREE.Vector3(t.x, t.y + 0.1, t.z));
    if (t.what === 'tower') { const b = banner(L.W.banner || RED); b.position.set(t.x, t.y - 0.2, t.z); b.rotation.y = t.yaw; b.updateMatrixWorld(); grp.add(b); }
  }
  return grp;
}

function banner(colour, w = 1.5, h = 2.1, at = [-1.22, 4.15, 4.9]) {      // the cloth on the pole by the tower: seen from the first step
  const g = new THREE.PlaneGeometry(w, h, 10, 12).translate(...at);
  const mat = paint(new THREE.MeshLambertMaterial({ color: colour, side: THREE.DoubleSide }), {
    key: 'banner', vertHead: 'varying vec2 vQ;', vert: 'vQ = uv; float w = uv.x * uv.x; transformed.z += sin(uv.x * 7. - uTime * 5.2 + uv.y * 1.6) * .17 * w * uGust + w * .12; transformed.y -= w * .18 * (1.4 - uGust);',
      fragHead: 'varying vec2 vQ;',
    frag: 'if (vQ.x > .80 + abs(vQ.y - .5) * .4) discard; float ring = smoothstep(.028, .018, abs(length((vQ - .5) * vec2(1., 1.4)) - .24)) + step(vQ.y, .07) + step(.93, vQ.y); '
      + 'diffuseColor.rgb = mix(diffuseColor.rgb * (.85 + .3 * n1(vQ * .7)), vec3(.86, .76, .55), clamp(ring, 0., 1.));',
  });
  const m = new THREE.Mesh(g, mat); m.castShadow = true; return m;
}

/* ---- what is guarded (the goal `guard`): a banner on its stones. The cloth sinks as it is struck down, the pole gives at each blow and falls at the last. ---- */
export class Banner {
  constructor(L, T, colour, q) {
    const S = new Shape(), R = seeded(12), g = this.group = new THREE.Group();
    for (let k = 0; k < 19; k++) {
      const row = k < 9 ? 0 : k < 15 ? 1 : 2, n = [9, 6, 4][row], a = k / n * TAU + row * 0.3, r = [0.50, 0.33, 0.16][row];
      S.add(new THREE.IcosahedronGeometry(0.19 + R() * 0.05, 1), k % 3 ? '#8b887f' : '#77756f',
        { at: [Math.sin(a) * r, 0.05 + row * 0.22, Math.cos(a) * r], size: [1.15, 0.8, 1], turn: [R(), R() * 6, 0] });
    }
    S.tube([[0, 0, 0, 0.062], [0.01, 2.2, 0, 0.055], [0, 4.25, 0, 0.042]], 8, WOOD).tube([[-0.12, 3.98, 0, 0.026], [1.36, 4.02, 0, 0.022]], 6, DARK);
    S.add(new THREE.OctahedronGeometry(0.09, 0), '#c9a24a', { at: [0, 4.36, 0], size: [1, 1.8, 1] });
    const mat = worn('prop', L.W, { moss: 0.2, colors: true }), m = new THREE.Mesh(S.geometry(), mat); m.castShadow = q.shadows; m.receiveShadow = true;
    this.cloth = banner(colour || L.W.banner || RED, 1.3, 1.9, [0.69, 3.02, 0.02]); this.cloth.castShadow = q.shadows; g.add(m, this.cloth);
    g.position.set(T.p[0], T.p[1] - 0.04, T.p[2]); g.rotation.order = 'YXZ'; this.low = 1 - T.hp / T.max; this.x = this.z = this.vx = this.vz = this.down = this.fast = 0;
  }
  /** A blow from this way. */
  struck(way, k) { this.vx += Math.cos(way) * k; this.vz -= Math.sin(way) * k; this.way = way; }
  tick(dt, T) {
    const s = Math.min(dt, 0.033); this.low = toward(this.low, 1 - T.hp / T.max, 4, dt); this.cloth.position.y = -1.75 * this.low;
    this.vx += (-this.x * 170 - this.vx * 7) * s; this.vz += (-this.z * 170 - this.vz * 7) * s; this.x += this.vx * s; this.z += this.vz * s;
    if (T.hp <= 0) {      // it falls as a tree does: slowly, then all at once, and springs a little where it lands
      this.fast += (0.5 + Math.sin(this.down) * 9) * s; this.down += this.fast * s; if (this.down > 1.50) { this.down = 1.50; this.fast *= -0.22; }
    } else this.down = this.fast = 0;
    const a = this.way || 0; this.group.rotation.set(this.x + Math.cos(a) * this.down, 0, this.z - Math.sin(a) * this.down);
  }
}

/* ---- fire: a flame turned to the eye, its glow, and one lamp that stands at the nearest ---- */
export function makeFires(at) {
  const grp = new THREE.Group(); grp.name = 'fires'; if (!at.length) { grp.tick = () => {}; return grp; }
  const add = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending };
  const flame = new THREE.ShaderMaterial({
    ...add, uniforms: { uTime: U.uTime, uNoise: U.uNoise },
    vertexShader: 'varying vec2 v; varying float s; void main() { v = uv; s = instanceMatrix[3].x; vec4 c = modelViewMatrix * vec4(instanceMatrix[3].xyz, 1.); '
      + 'float k = length(instanceMatrix[0].xyz); c.xy += vec2(position.x * .95, position.y * 1.35) * k; c.z += .25; gl_Position = projectionMatrix * c; }',
    fragmentShader: `varying vec2 v; varying float s; uniform float uTime; uniform sampler2D uNoise;
      void main() { vec2 p = vec2((v.x - .5) * 2., v.y);
      float t = uTime * .9 + s, n = texture2D(uNoise, vec2(p.x * .16 + s, p.y * .20 - t * .42)).r, m = texture2D(uNoise, vec2(p.x * .33 - s, p.y * .42 - t * .75)).r;
        p.x += (n - .5) * 1.5 * p.y;
        float w = mix(.62, .10, pow(p.y, .75)), k = (1. - smoothstep(w * .25, w, abs(p.x))) * smoothstep(1.05, .15, p.y + (m - .42) * 1.5) * smoothstep(0., .08, p.y);
        vec3 c = mix(vec3(1., .22, .03), vec3(1., .72, .22), smoothstep(.15, .7, k)); c = mix(c, vec3(1., .95, .75), smoothstep(.65, 1., k));
        gl_FragColor = vec4(c * k * 1.5, 1.); }`,
  });
  const M = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.42, 0), flame, at.length), o = new THREE.Object3D();
  at.forEach((p, i) => { o.position.copy(p); o.scale.setScalar(1.15); o.updateMatrix(); M.setMatrixAt(i, o.matrix); }); M.frustumCulled = false; M.renderOrder = 12; grp.add(M);
  const glow = new THREE.ShaderMaterial({
    ...add, uniforms: { uTime: U.uTime, uNight: U.uNight },
    vertexShader: 'varying vec2 v; void main() { v = uv * 2. - 1.; vec4 c = modelViewMatrix * vec4(instanceMatrix[3].xyz + vec3(0., .5, 0.), 1.); '
      + 'c.xy += position.xy * (3.4 + length(c.xyz) * .035); c.z += .6; gl_Position = projectionMatrix * c; }',
    fragmentShader: 'varying vec2 v; uniform float uTime, uNight; void main() { float r = 1. - min(1., length(v)); gl_FragColor = vec4(vec3(1., .55, .20) * r * r * r * (.10 + .30 * uNight) * (.9 + .1 * sin(uTime * 9.)), 1.); }',
  });
  const H = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), glow, at.length); H.instanceMatrix = M.instanceMatrix; H.frustumCulled = false;
  H.renderOrder = 13; grp.add(H);
  const lamp = new THREE.PointLight('#ff9a4a', 0, 15, 1.5); grp.add(lamp);
  grp.tick = (t, eye, night) => {
    const p = at.reduce((a, b) => (a.distanceToSquared(eye) < b.distanceToSquared(eye) ? a : b));
    lamp.position.set(p.x + Math.sin(t * 7) * 0.05, p.y + 0.95, p.z + Math.cos(t * 6.1) * 0.05);
    lamp.intensity = lerp(5, 30, night) * (0.88 + 0.12 * Math.sin(t * 11) * Math.sin(t * 5.3));
  };
  return grp;
}
