// Grass and flowers: tufts laid in a square that goes with the eye and closes on itself, so the same tuft always stands in the same place. Their height, thickness and colour are
// read from the ground's own map (src/view/ground.js), so they are the ground, only taller. All of it is done by the graphics card; the script moves nothing.
import * as THREE from 'three';
import { TAU, seeded } from '../rules/maths.js';
import { HALF, CELL, N } from '../rules/land.js';
import { GROUND, NOISE, U, paint } from './shade.js';

const HIGH = `uniform sampler2D uHigh; float highAt(vec2 q) { return texture2D(uHigh, (q / ${CELL.toFixed(1)} + ${(HALF / CELL + 0.5).toFixed(1)}) / ${N.toFixed(1)}).r; }`;

function tuft(blades, parts, wide, R) {
  const P = [], T = [], I = [];
  for (let b = 0; b < blades; b++) {
    const a = R() * TAU, ox = Math.sin(a) * R() * wide, oz = Math.cos(a) * R() * wide, yaw = R() * TAU,
      w = 0.030 * (0.8 + R() * 0.5) * (parts === 1 ? 1.7 : 1), h = (0.62 + R() * 0.6) * (parts === 1 ? 0.8 : 1), lean = 0.12 + R() * 0.5, sx = Math.cos(yaw),
      sz = -Math.sin(yaw), fx = Math.sin(yaw), fz = Math.cos(yaw), at = P.length / 3;
    for (let k = 0; k <= parts; k++)
      for (const s of k === parts ? [0] : [-1, 1]) {
        const t = k / parts, q = w * s * (1 - t * 0.55);
        P.push(ox + sx * q + fx * lean * t * t * h, h * t * (1 - lean * 0.22 * t), oz + sz * q + fz * lean * t * t * h); T.push(t);
      }
    for (let k = 0; k < parts; k++) { const c = at + k * 2; if (k === parts - 1) I.push(c, c + 1, c + 2); else I.push(c, c + 1, c + 2, c + 1, c + 3, c + 2); }
  }
  return [P, T, I];
}

function layer(W, n, size, blades, parts, from, to, key, R) {
  const g = new THREE.InstancedBufferGeometry(), [P, T, I] = tuft(blades, parts, parts === 1 ? 0.62 : 0.20, R), A = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { A[i * 4] = R() * size; A[i * 4 + 1] = R() * size; A[i * 4 + 2] = R(); A[i * 4 + 3] = R(); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  g.setAttribute('t', new THREE.Float32BufferAttribute(T, 1)); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(A, 4)); g.setIndex(I);
  g.instanceCount = n;
  const mat = paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    key: `grass${key}`, uniforms: { uSize: { value: size }, uFrom: { value: from }, uTo: { value: to }, uLong: { value: W.long }, uMid: { value: new THREE.Vector2() } },
    vertHead: `${NOISE} ${GROUND} ${HIGH} attribute vec4 aAt; attribute float t; uniform float uSize, uFrom, uTo, uLong; uniform vec2 uMid; uniform vec3 uEye;
        varying float vT, vR; varying vec3 vC;`,
    world: `vec2 o = mod(aAt.xy - uMid + uSize * .5, uSize) - uSize * .5 + uMid; vec4 m = mapAt(o);
        float far = distance(o, uEye.xz) + (aAt.w - .5) * 5., big = n1(o * .021 + .2);
      float k = step(aAt.z * .96 + .03, m.b) * smoothstep(uTo, uTo - 9., far) * smoothstep(uFrom - 1., uFrom + 5., far) * (.55 + .65 * aAt.w) * mix(.65, 1.45, smoothstep(.3, .7, big));
      float a = aAt.z * 97.3; vec3 p = transformed; p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz;
      p *= vec3(mix(.8, 1.15, k), k * uLong, mix(.8, 1.15, k)) * step(.02, k); p.xz *= mix(.7, 1.3, uLong);
      float gust = n1(o * .017 - uWind * uTime * .055), flutter = sin(uTime * 3.1 + aAt.z * 40. + o.x * .7) * .5;
      vec2 bend = uWind * (gust * 1.5 - .35 + flutter * .13) * uGust * .55;
      vec2 off = o - uHero.xy; float q = smoothstep(.95, .15, length(off)) * step(abs(uHero.z - highAt(o)), 1.2); bend += normalize(off + 1e-4) * q * 1.6;
      p.y *= 1. - .55 * q; p.y *= .15 + .85 * smoothstep(1.0, 3.2, distance(vec3(o.x, highAt(o) + .3, o.y), uEye));
           // low where the eye itself stands in it
      p.xz += bend * p.y * t; p.y *= 1. - .22 * dot(bend, bend) * t; at = vec4(o.x + p.x, highAt(o) - .03 + p.y, o.y + p.z, 1.);
      float bare; vC = groundAt(o, at.y, 1., bare); vT = t * smoothstep(.0, .5, k); vR = aAt.w;`,
    fragHead: 'varying float vT, vR; varying vec3 vC;', frag: 'diffuseColor.rgb = vC * mix(.62, 1.42, vT * (.75 + .5 * vR)) + vC * vec3(.30, .20, -.02) * vT * vT * vR;',
    normal: 'normal = normalize((viewMatrix * vec4(normalize(vec3(0., 1., 0.) + uSun * .18), 0.)).xyz);',
    lit: 'float thru = pow(max(dot(normalize(vAt - uEye), uSun), 0.), 3.); outgoingLight += diffuseColor.rgb * uSunCol * thru * vT * .55 * step(0., uSun.y);',
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = parts > 1; m.name = `grass${key}`; m.matrixAutoUpdate = false; return m;
}

function flowers(W, n, size, R) {
  const P = [0, 0.02, 0], N_ = [0, 1, 0], I = [], C = [1];
  for (let k = 0; k < 10; k++) {
    const a = k / 10 * TAU, r = k % 2 ? 0.030 : 0.062; P.push(Math.sin(a) * r, k % 2 ? 0.012 : 0.026, Math.cos(a) * r); N_.push(0, 1, 0); C.push(0);
    I.push(0, 1 + k, 1 + (k + 1) % 10);
  }
  const g = new THREE.InstancedBufferGeometry(), A = new Float32Array(n * 4), K = new Float32Array(n * 3), c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    A[i * 4] = R() * size; A[i * 4 + 1] = R() * size; A[i * 4 + 2] = R(); A[i * 4 + 3] = R(); c.set(W.flowers[Math.floor(R() * W.flowers.length)]);
    c.toArray(K, i * 3);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N_, 3));
  g.setAttribute('t', new THREE.Float32BufferAttribute(C, 1)); g.setAttribute('aAt', new THREE.InstancedBufferAttribute(A, 4));
  g.setAttribute('aC', new THREE.InstancedBufferAttribute(K, 3)); g.setIndex(I); g.instanceCount = n;
  const mat = paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    key: 'flowers', uniforms: { uSize: { value: size }, uTo: { value: size * 0.48 }, uLong: { value: W.long }, uMid: { value: new THREE.Vector2() } },
    vertHead: `${NOISE} ${GROUND} ${HIGH} attribute vec4 aAt; attribute float t; attribute vec3 aC; uniform float uSize, uTo, uLong; uniform vec2 uMid;
        uniform vec3 uEye; varying float vT; varying vec3 vC;`,
    world: `vec2 o = mod(aAt.xy - uMid + uSize * .5, uSize) - uSize * .5 + uMid;
        float far = distance(o, uEye.xz), k = step(aAt.z * .8 + .04, mapAt(o).a) * smoothstep(uTo, uTo - 6., far) * (.8 + .7 * aAt.w) * mix(1., 1.7, smoothstep(5., 22., far));
      vec3 p = transformed; float a = aAt.w * 50., tilt = .55; p = vec3(p.x, p.y * cos(tilt) - p.z * sin(tilt), p.y * sin(tilt) + p.z * cos(tilt));
      p.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * p.xz; p *= k; vec2 off = o - uHero.xy; float q = smoothstep(.9, .15, length(off));
      vec2 bend = uWind * (n1(o * .017 - uWind * uTime * .055) * 1.5 - .35) * uGust * .16;
      at = vec4(o.x + p.x + bend.x, highAt(o) + p.y + uLong * (.62 + .35 * aAt.w) * (1. - q * .6) * step(.01, k), o.y + p.z + bend.y, 1.); vT = t; vC = aC;`,
    fragHead: 'varying float vT; varying vec3 vC;', frag: 'diffuseColor.rgb = mix(vC, vec3(.85, .55, .08), smoothstep(.55, .75, vT));',
      normal: 'normal = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);',
    lit: 'outgoingLight += diffuseColor.rgb * uSunCol * .18;',
  });
  const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.name = 'flowers'; m.matrixAutoUpdate = false; return m;
}

/** q: the level's row in quality.js. */
export function makeGrass(L, q) {
  const W = L.W, R = seeded(L.seed + 5), all = [], grp = new THREE.Group(); grp.name = 'grass';
  if (W.grass > 0) {
    all.push(layer(W, q.tufts, q.grassNear * 1.7, 7, 3, -9, q.grassNear, 'near', R));
    if (q.tuftsFar) all.push(layer(W, q.tuftsFar, q.grassFar * 1.7, 9, 1, q.grassNear - 9, q.grassFar, 'far', R));
  }
  if (W.flowers && q.flowers) all.push(flowers(W, q.flowers, 64, R));
  for (const m of all) grp.add(m);
  /** The square lies a little before the eye, where one looks. */
  grp.tick = (cam, fx, fz) => { for (const m of all) { const u = m.material.userData.u, s = u.uSize.value * 0.30; u.uMid.value.set(cam.x + fx * s, cam.z + fz * s); } };
  return grp;
}
