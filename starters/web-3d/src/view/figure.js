// A figure: a body with bones out of a .glb made by tools/squeeze.mjs, moved here by us and not by Three.js's own mixer, because the poses are laid over the movements bone by bone.
// All bones stand unturned at rest, so G[i], a bone's turning, is measured from the way he stands with his arms out; P[i] is where its joint is. Both in his own measure: metres,
// x to his left, y up, z before him. q[i] is the turning against the bone it hangs on.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paint } from './shade.js';

/* ---- the file ---- */
const KIND = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array },
  WIDE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
function readGlb(buffer) {
  const D = new DataView(buffer); if (D.getUint32(0, true) !== 0x46546c67) throw new Error('not a .glb file');
  const n = D.getUint32(12, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, n))), from = 20 + n + 8;
  const get = (k) => {      // numbers one after another, whatever the step between them in the file
    const a = J.accessors[k], v = J.bufferViews[a.bufferView], T = KIND[a.componentType], z = T.BYTES_PER_ELEMENT, c = WIDE[a.type],
      step = (v.byteStride || c * z) / z, at = from + (v.byteOffset || 0) + (a.byteOffset || 0);
    const src = new T(buffer.slice(at, at + (step * (a.count - 1) + c) * z)), norm = !!a.normalized; if (step === c) return { d: src, c, norm };
    const d = new T(a.count * c); for (let i = 0; i < a.count; i++) for (let j = 0; j < c; j++) d[i * c + j] = src[i * step + j]; return { d, c, norm };
  };
  return { J, get };
}
const known = new Map();
/** Reads a figure once: await load('people'). */
export function load(name, url = `${import.meta.env.BASE_URL}models/${name}.glb`) {
  if (!known.has(name)) known.set(name, fetch(url).then((r) => { if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.arrayBuffer(); }).then((b) => read(name, b)));
  return known.get(name);
}

const ATTR = [['position', 'POSITION'], ['normal', 'NORMAL'], ['color', 'COLOR_0'], ['skinIndex', 'JOINTS_0'], ['skinWeight', 'WEIGHTS_0']];
export function read(name, buffer) {
  const { J, get } = readGlb(buffer), skin = J.skins[0], joints = skin.joints, B = joints.length;
  // mover: the bone the movements carry about
  const S = { name, bones: joints.map((k) => J.nodes[k].name), at: {}, par: joints.map(() => -1), rest: [], whole: [], ib: [], parts: {}, clips: {}, mover: 0 };
  joints.forEach((k, i) => {
    S.at[S.bones[i]] = i; S.rest.push(new THREE.Vector3(...(J.nodes[k].translation || [0, 0, 0])));
    for (const c of J.nodes[k].children || []) if (joints.includes(c)) S.par[joints.indexOf(c)] = i;
  });
  S.rest.forEach((r, i) => { S.whole.push(S.par[i] < 0 ? r.clone() : r.clone().add(S.whole[S.par[i]])); });
  const ib = get(skin.inverseBindMatrices).d; for (let i = 0; i < B; i++) S.ib.push(new THREE.Matrix4().fromArray(ib, i * 16));
  for (const n of J.nodes) if (n.mesh !== undefined) {
    const pr = J.meshes[n.mesh].primitives[0], g = new THREE.BufferGeometry();
    for (const [a, k] of ATTR) { const q = get(pr.attributes[k]); g.setAttribute(a, new THREE.BufferAttribute(q.d, q.c, q.norm)); }
    g.setIndex(new THREE.BufferAttribute(get(pr.indices).d, 1)); S.parts[n.name] = g;
  }
  S.mover = S.at.Hips ?? S.at.body ?? 0; for (const a of J.animations || []) S.clips[a.name] = clip(a, J, get, joints, S);
  for (const n of ['walk', 'jog', 'trot', 'run']) if (S.clips[n]) stride(S, S.clips[n]);
  return S;
}
/** A movement laid out frame after frame: q for each bone, p for the one that carries the others. */
function clip(a, J, get, joints, S) {
  let n = 2, t = 0.001; const B = joints.length;
  const chan = a.channels.map((c) => {
    const s = a.samplers[c.sampler], T = get(s.input).d; n = Math.max(n, T.length); t = Math.max(t, T[T.length - 1]);
    return { i: joints.indexOf(c.target.node), path: c.target.path, T, V: get(s.output) };
  });
  const C = { name: a.name, n, t, q: new Float32Array(n * B * 4), p: new Float32Array(n * 3) };
  for (let j = 0; j < n; j++) { for (let i = 0; i < B; i++) C.q[(j * B + i) * 4 + 3] = 1; S.rest[S.mover].toArray(C.p, j * 3); }
  for (const c of chan) {
    const w = c.path === 'rotation' ? 4 : 3, d = c.V.d, m = c.V.norm ? 1 / (d instanceof Int16Array ? 32767 : 127) : 1;
    if (c.i < 0 || (w === 3 && c.i !== S.mover) || c.path === 'scale') continue;
    for (let j = 0; j < n; j++) {
      const f = j * (c.T.length - 1) / (n - 1), k = Math.floor(f), k2 = Math.min(c.T.length - 1, k + 1), u = f - k, o = w === 4 ? C.q : C.p,
        to = w === 4 ? (j * B + c.i) * 4 : j * 3; let dot = 0;
      for (let x = 0; x < w; x++) dot += d[k * w + x] * d[k2 * w + x]; const sg = w === 4 && dot < 0 ? -1 : 1;
      for (let x = 0; x < w; x++) o[to + x] = (d[k * w + x] * (1 - u) + d[k2 * w + x] * u * sg) * m;
    }
  }
  return C;
}
/** How fast a gait goes by its own feet, and when his left foot is furthest before him: so his steps fit his pace and nothing slides. */
function stride(S, C) {
  const X = new Bones(S), i = S.at.LeftFoot ?? S.at.fL_ft, N = C.n - 1, z = [], y = [], dt = C.t / N;
  for (let j = 0; j < N; j++) { X.clear(); X.pose(C, j / N); X.fk(); z.push(X.P[i].z); y.push(X.P[i].y); }
  const lo = Math.min(...y), hi = Math.max(...y); let far = 0, v = 0, k = 0;
  for (let j = 0; j < N; j++) { if (z[j] > z[far]) far = j; const d = z[j] - z[(j + 1) % N]; if (y[j] < lo + (hi - lo) * 0.22 && d > 0) { v += d / dt; k++; } }
  C.ph = far / N; C.v = v / Math.max(1, k); C.long = C.v * C.t;
  if (S.at.fL_ft !== undefined && C === S.clips.run) C.v = C.long * 2.4;      // a beast's run goes round 2.4 times a second, however many poses it is laid out in
}

/* ---- the bones of one figure ---- */
const V = new THREE.Vector3(), Q = new THREE.Quaternion(), QA = new THREE.Quaternion(), M = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1);
export class Bones {
  constructor(S) {
    this.S = S; this.n = S.bones.length; this.q = S.bones.map(() => new THREE.Quaternion()); this.G = S.bones.map(() => new THREE.Quaternion());
    this.P = S.whole.map((v) => v.clone()); this.root = S.rest[S.mover].clone(); this.w = 0; this.moved = new Uint8Array(this.n);
  }
  /** Begin a new pose; then lay movements into it with their weights. */
  clear() { this.w = 0; }
  /** Lay a movement at u (0 to 1) over what is there, w of it. */
  pose(C, u, w = 1) {
    if (w <= 0) return; this.w += w;
    const s = w / this.w, N = C.n - 1, f = Math.min(1, Math.max(0, u)) * N, a = Math.min(N, Math.floor(f)), b = Math.min(N, a + 1), k = f - a, B = this.n,
      p = C.p;
    for (let i = 0; i < B; i++) {
      Q.fromArray(C.q, (a * B + i) * 4); if (k > 0) { QA.fromArray(C.q, (b * B + i) * 4); nlerp(Q, QA, k); }
      if (s >= 1) this.q[i].copy(Q); else nlerp(this.q[i], Q, s);
    }
    V.fromArray(p, a * 3); if (k > 0) { V.x += (p[b * 3] - V.x) * k; V.y += (p[b * 3 + 1] - V.y) * k; V.z += (p[b * 3 + 2] - V.z) * k; }
    if (s >= 1) this.root.copy(V); else this.root.lerp(V, s);
  }
  one(i) {
    const p = this.S.par[i], r = i === this.S.mover ? this.root : this.S.rest[i];
    if (p < 0) { this.G[i].copy(this.q[i]); this.P[i].copy(r); }
    else { this.G[i].multiplyQuaternions(this.G[p], this.q[i]); this.P[i].copy(r).applyQuaternion(this.G[p]).add(this.P[p]); }
  }
  /** Where all are, from what they are turned. */
  fk() { for (let i = 0; i < this.n; i++) this.one(i); }
  after(i) { const m = this.moved, par = this.S.par; m.fill(0); m[i] = 1; for (let j = i + 1; j < this.n; j++) if (m[par[j]]) { m[j] = 1; this.one(j); } }
  /** Bone i stands so (a turning from rest), w of it; what hangs on it goes with it. */
  set(i, g, w = 1) {
    if (w <= 0) return; const G = this.G[i]; if (w >= 0.999) G.copy(g); else G.slerp(g, w); const p = this.S.par[i];
    if (p < 0) this.q[i].copy(G); else this.q[i].copy(this.G[p]).invert().multiply(G); this.after(i);
  }
  /** Bone i turned by g more, about its own joint. */
  turn(i, g) { QA.multiplyQuaternions(g, this.G[i]); this.set(i, QA); }
  around(i, axis, a) { if (Math.abs(a) < 1e-5 || axis.lengthSq() < 1e-12) return; Q.setFromAxisAngle(V.copy(axis).normalize(), a); this.turn(i, Q); }
  /** The root turned and put there. */
  place(g, p) { this.q[0].copy(g); this.root.copy(p); this.fk(); }
}
function nlerp(a, b, k) {
  const s = a.x * b.x + a.y * b.y + a.z * b.z + a.w * b.w < 0 ? -k : k, r = 1 - k;
  a.set(a.x * r + b.x * s, a.y * r + b.y * s, a.z * r + b.z * s, a.w * r + b.w * s).normalize();
}

class Skin extends THREE.Skeleton {
  constructor(X) { super(X.S.bones.map(() => new THREE.Bone()), X.S.ib); this.X = X; }
  update() {
    const X = this.X; if (!X) return; for (let i = 0; i < X.n; i++) M.compose(X.P[i], X.G[i], ONE).multiply(X.S.ib[i]).toArray(this.boneMatrices, i * 16);
    if (this.boneTexture) this.boneTexture.needsUpdate = true;
  }
}

/* ---- how he is painted: his corners' colours, three of them dyed; uFlash: x white as he is struck, y a warm rim as he is about to strike, z dark; uFade: gone, in grains ---- */
export function skinPaint(fur = 0) {
  const v4 = () => ({ value: new THREE.Vector4(0, 0, 0, 0) }), uniforms = { uDyeA: v4(), uDyeB: v4(), uDyeC: v4(), uFlash: v4(), uFade: { value: 0 } };
  return paint(new THREE.MeshLambertMaterial({ vertexColors: true }), {
    key: `figure${fur}`, uniforms, fragHead: 'uniform vec4 uDyeA, uDyeB, uDyeC, uFlash; uniform float uFade; vec3 dyed(vec3 c, vec4 d) { return mix(c, d.rgb * (dot(c, vec3(.35, .5, .15)) * 3.4 + .06), d.a); }',
    frag: `float id = floor(vColor.a * 3. + .5); diffuseColor.a = 1.; if (id == 1.) diffuseColor.rgb = dyed(diffuseColor.rgb, uDyeA);
        else if (id == 2.) diffuseColor.rgb = dyed(diffuseColor.rgb, uDyeB); else if (id == 3.) diffuseColor.rgb = dyed(diffuseColor.rgb, uDyeC);
      if (uFade > 0. && texture2D(uNoise, gl_FragCoord.xy / 97.).g < uFade) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1., .96, .9), uFlash.x);`,
    lit: `vec3 vd = normalize(uEye - vAt), wn = inverseTransformDirection(normal, viewMatrix); float rim = pow(1. - max(dot(wn, vd), 0.), 3.);
        outgoingLight += (uAmb * .22 + uSunCol * max(dot(wn, uSun), 0.) * .35) * rim * ${fur ? '1.3' : '1.'} + vec3(1., .45, .12) * uFlash.y * (rim * 1.6 + .10);
        outgoingLight *= 1. - uFlash.z;`,
  });
}
const joined = new Map();      // the same clothes on two men are one shape

/** What stands in the scene: group, bones, and what he has in his hands. wear: names of the file's parts; size: 1 is as tall as the file has him. */
export class Figure {
  constructor(S, { wear = Object.keys(S.parts), size = 1, dyes = {}, shadow = true } = {}) {
    this.S = S; this.X = new Bones(S); this.size = size; this.group = new THREE.Group(); this.group.scale.setScalar(size); this.held = [];
    const key = S.name + wear.join(); for (const n of wear) if (!S.parts[n]) throw new Error(`${S.name}.glb has no part "${n}" (${Object.keys(S.parts).join(', ')})`);
    if (!joined.has(key)) joined.set(key, wear.length > 1 ? mergeGeometries(wear.map((n) => S.parts[n])) : S.parts[wear[0]]);
    this.mat = skinPaint(S.name === 'people' ? 0 : 1); this.u = this.mat.userData.u; this.dye(dyes);
    const m = this.mesh = new THREE.SkinnedMesh(joined.get(key), this.mat); m.bindMode = THREE.DetachedBindMode; m.bind(new Skin(this.X), new THREE.Matrix4());
    m.frustumCulled = false; m.castShadow = shadow; m.receiveShadow = true; this.group.add(m);
  }
  dye({ upper, lower, trim }) {
    const c = new THREE.Color();
    for (const [n, v] of [['uDyeA', upper], ['uDyeB', lower], ['uDyeC', trim]]) if (v) { c.set(v); this.u[n].value.set(c.r, c.g, c.b, 1); }
  }
  /** Hang a thing at a grip (GRIPS): it goes with that bone. */
  hold(grip, mesh) { const o = { grip, mesh }; mesh.matrixAutoUpdate = false; this.held.push(o); this.group.add(mesh); return o; }
  carry() { for (const o of this.held) if (o.mesh.visible) { gripAt(this.X, o.grip, V, Q); o.mesh.matrix.compose(V, Q, ONE); o.mesh.matrixWorldNeedsUpdate = true; } }
  drop() { this.group.removeFromParent(); this.mat.dispose(); this.mesh.skeleton.dispose(); }
}

/* ---- where a thing lies in the fist, on the arm and on the back, set as he stands with his arms out: its length is y, its edge x ---- */
const grip = (bone, p, x, y) => {
  const Y = new THREE.Vector3(...y).normalize(), X = new THREE.Vector3(...x); X.addScaledVector(Y, -X.dot(Y)).normalize();
  return {
    bone, p: new THREE.Vector3(...p),
    q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)))
  };
};
export const GRIPS = {
  R: grip('RightHand', [-0.820, 1.384, -0.003], [-0.94, 0, -0.34], [-0.34, 0, 0.94]),
    L: grip('LeftHand', [0.820, 1.384, -0.003], [0.94, 0, -0.34], [0.34, 0, 0.94]), arm: grip('LeftHand', [0.836, 1.431, -0.008], [0, 0, 1], [0, 1, 0]),
  back: grip('Spine2', [-0.075, 1.215, -0.192], [0.90, 0.43, 0], [-0.43, 0.90, 0]),
    shieldBack: grip('Spine2', [0.01, 1.165, -0.222], [-1, 0, 0], [0, -0.03, -1]),
    hip: grip('Hips', [0.218, 1.070, 0.012], [0, -0.42, 0.91], [0.05, -0.91, -0.42]),
    quiver: grip('Spine2', [-0.10, 1.10, -0.17], [0.94, 0.33, 0], [-0.33, 0.94, 0]),
};
export function gripAt(X, name, p, q) {
  const g = GRIPS[name], i = X.S.at[g.bone]; const off = (g.off ||= g.p.clone().sub(X.S.whole[i])); p.copy(off).applyQuaternion(X.G[i]).add(X.P[i]);
  q.multiplyQuaternions(X.G[i], g.q);
}
