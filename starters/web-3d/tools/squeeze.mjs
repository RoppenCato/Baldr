// Cuts a big sculpted figure (a .glb with painted corners, bones and movements) down to one a phone can carry: fewer triangles, small numbers, only
// the clothes and movements named here, and bones that all stand unturned at rest (so src/view/body.js can lay poses on them in plain metres).
//
//   npm run squeeze                     the figures in FILES below, from Baldr's library/models into public/models/
//   npm run squeeze -- wolf             one of them
//   npm run squeeze -- --from "D:/art"  another folder for the big files      --to "D:/try"   another folder for what comes out, to compare before it is laid in
//
// `clips` is a list of what is let through; nothing else of the big file comes along. Name a movement here only when src/view uses it: each is 10 to 60 KB on a phone.
// Which of them come from Mixamo is written in public/models/CREDITS.md: see there before a game made of this is given to others than Robin's friends.
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const to = args.indexOf('--to'), OUT = to >= 0 ? args.splice(to, 2)[1] : join(HERE, '../public/models'), at = args.indexOf('--from');
const FROM = [at >= 0 ? args.splice(at, 2)[1] : null,
  ...['figures', 'beasts'].flatMap((d) => [join(HERE, '../../../library/models', d), join('C:/dev/Baldr/library/models', d)])].filter(Boolean);

/* What becomes what. `parts`: a mesh of the new file, made of meshes of the old: [name, how many triangles are left, what a dye colours it as]
   (0 never dyed: skin, hair; 1 what he wears above; 2 below; 3 shoes and leather). `drop`: bones that go, what hung on them hangs on their parent. */
const HERO = ['walk', 'jog', 'run', 'swim', 'idle@people', 'death'];      // 'idle@people': out of the second file
const FILES = {
  people: {
    from: ['hero.glb', 'people.glb'], clips: HERO, drop: /^(cape|lap|tail)/,
    parts: {
      head: [['body', 1900, 0], ['face', 1100, 0]],
      head_man: [['head_m2', 1700, 0], ['head_m2_hair', 700, 0]],
      head_helm: [['head_m1', 1200, 0], ['helm', 1000, 3]],
      head_woman: [['head_f1', 1500, 0], ['head_f1_hair', 1000, 0]],
      leather: [['tunic', 2300, 1], ['trousers', 900, 2], ['shoes', 700, 3]],
      rags: [['shirt', 1500, 1], ['bare', 500, 0], ['shorts', 700, 2], ['legs', 600, 0], ['feet', 700, 0]],
      tunic: [['tunicA', 1700, 1], ['tunicA_trim', 700, 3], ['trousers@people', 900, 2], ['boots', 700, 3]],
      mail: [['mail', 1900, 1], ['mail_trim', 500, 3], ['mail_under', 500, 2], ['trousers@people', 900, 2], ['boots', 700, 3]],
      dress: [['dress', 1700, 1], ['dress_shift', 700, 0], ['dress_trim', 1100, 3], ['boots', 500, 3]],
      looseL: [['looseL', 420, 0]], looseR: [['looseR', 420, 0]], fistL: [['fistL', 420, 0]], fistR: [['fistR', 420, 0]],
    },
  },
  wolf: { from: ['wolf.glb'], clips: /./, drop: /^eye/, parts: { body: [['body', 5200, 1]] } },
  boar: { from: ['boar.glb'], clips: /./, drop: /^$/, parts: { body: [['body', 5200, 1]] } },
};

// ---- reading -------------------------------------------------------------------------------------------------------------------------------------
const SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
const KIND = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
const clean = (n) => String(n).replace(/^mixamorig:?/, '').replace(/[.:]/g, '');

function open(name) {
  const path = FROM.map((d) => join(d, name)).find(existsSync);
  if (!path) throw new Error(`${name} is not in ${FROM.join(' or ')}`);
  const b = readFileSync(path);
  const n = b.readUInt32LE(12);
  const j = JSON.parse(b.subarray(20, 20 + n));
  const bin = b.subarray(20 + n + 8);
  const acc = (k) => {
    const a = j.accessors[k];
    const v = j.bufferViews[a.bufferView];
    const T = KIND[a.componentType];
    const off = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0);
    // byteStride: how far apart they lie; the library's normals are three bytes, laid four apart
    const n = SIZE[a.type], step = (v.byteStride || n * T.BYTES_PER_ELEMENT) / T.BYTES_PER_ELEMENT;
    const all = new T(bin.buffer.slice(off, off + ((a.count - 1) * step + n) * T.BYTES_PER_ELEMENT));
    const d = step === n ? all : Float64Array.from({ length: a.count * n }, (_, i) => all[Math.floor(i / n) * step + (i % n)]);
    if (!a.normalized) return Float64Array.from(d);
    const top = { 5120: 127, 5121: 255, 5122: 32767, 5123: 65535 }[a.componentType];
    return Float64Array.from(d, (x) => x / top);
  };
  console.log(`  ${path}  ${(b.length / 1e6).toFixed(1)} MB`);
  return { name: name.replace('.glb', ''), j, acc };
}

// ---- small sums: a quaternion is [x, y, z, w], a place [x, y, z] ------------------------------------------------------------------------------------
const mul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0],
  a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const inv = (q) => [-q[0], -q[1], -q[2], q[3]];
const unit = (q) => { const l = Math.hypot(...q) || 1; return q.map((v) => v / l); };
const spin = (q, v) => {
  const [x, y, z, w] = q, [a, b, c] = v; const tx = 2 * (y * c - z * b), ty = 2 * (z * a - x * c), tz = 2 * (x * b - y * a);
  return [a + w * tx + y * tz - z * ty, b + w * ty + z * tx - x * tz, c + w * tz + x * ty - y * tx];
};
const quatOf = (m) => { // from a turning as columns
  const [a, b, c, d, e, f, g, h, i] = m; const t = a + e + i;
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return unit([(f - h) / s, (g - c) / s, (b - d) / s, s / 4]); }
  if (a > e && a > i) { const s = Math.sqrt(1 + a - e - i) * 2; return unit([s / 4, (b + d) / s, (g + c) / s, (f - h) / s]); }
  if (e > i) { const s = Math.sqrt(1 + e - a - i) * 2; return unit([(b + d) / s, s / 4, (f + h) / s, (g - c) / s]); }
  const s = Math.sqrt(1 + i - a - e) * 2; return unit([(g + c) / s, (f + h) / s, s / 4, (b - d) / s]);
};

/** The bones as they stand at rest: { name, parent, p (where), q (how turned) }. */
function bones(S) {
  const s = S.j.skins[0];
  const ib = S.acc(s.inverseBindMatrices);
  const up = new Map();
  S.j.nodes.forEach((n, i) => (n.children || []).forEach((c) => up.set(c, i)));
  return s.joints.map((node, i) => {
    const m = ib.slice(i * 16, i * 16 + 16);
    const k = Math.hypot(m[0], m[1], m[2]);
    const r = [m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]].map((v) => v / k);
    const q = inv(quatOf(r));
    const t = spin(q, [m[12], m[13], m[14]]);
    let p = up.get(node);
    while (p !== undefined && !s.joints.includes(p)) p = up.get(p);
    return { node, name: clean(S.j.nodes[node].name), parent: p === undefined ? -1 : s.joints.indexOf(p), p: t.map((v) => -v / k), q };
  });
}

// ---- fewer triangles: the shortest edges that change the shape and the paint least are pulled together ---------------------------------------------
function fewer(M, most) {
  const n = M.p.length / 3;
  // corners that lie on each other are one corner
  const key = new Map(); const to = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    const k = `${Math.round(M.p[i * 3] * 2e4)},${Math.round(M.p[i * 3 + 1] * 2e4)},${Math.round(M.p[i * 3 + 2] * 2e4)}`; if (!key.has(k)) key.set(k, i);
    to[i] = key.get(k);
  }
  let T = [];
  for (let i = 0; i < M.i.length; i += 3) { const a = to[M.i[i]], b = to[M.i[i + 1]], c = to[M.i[i + 2]]; if (a !== b && b !== c && a !== c) T.push([a, b, c]); }
  const P = (i) => [M.p[i * 3], M.p[i * 3 + 1], M.p[i * 3 + 2]];
  const Q = new Float64Array(n * 10);
  const of = Array.from({ length: n }, () => new Set());
  const plane = (i, a, b, c, d, w) => {
    const q = [a * a, a * b, a * c, a * d, b * b, b * c, b * d, c * c, c * d, d * d]; for (let k = 0; k < 10; k++) Q[i * 10 + k] += q[k] * w;
  };
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const edge = new Map();
  T.forEach((t, k) => {
    const [a, b, c] = t.map(P); const x = cross(sub(b, a), sub(c, a)); const l = Math.hypot(...x) || 1e-12; const m = x.map((v) => v / l);
    const d = -(m[0] * a[0] + m[1] * a[1] + m[2] * a[2]);
    t.forEach((i) => { plane(i, ...m, d, l / 2); of[i].add(k); });
    for (let e = 0; e < 3; e++) {
      const i = t[e], j = t[(e + 1) % 3]; const q = i < j ? i * n + j : j * n + i; const w = edge.get(q); if (w) w.n++; else edge.set(q, { i, j, n: 1, m });
    }
  });
  // an open rim (a sleeve's end, a hem) stands
  for (const { i, j, n: c, m } of edge.values())
    if (c === 1) {
      const e = sub(P(j), P(i)); const x = cross(e, m); const l = Math.hypot(...x) || 1e-12; const u = x.map((v) => v / l); const a = P(i);
      const d = -(u[0] * a[0] + u[1] * a[1] + u[2] * a[2]); const w = Math.hypot(...e) ** 2 * 12; plane(i, ...u, d, w); plane(j, ...u, d, w);
    }
  const err = (i, j, p) => {
    const [x, y, z] = p; let s = 0;
    for (const o of [i * 10, j * 10])
      s += Q[o] * x * x + 2 * Q[o + 1] * x * y + 2 * Q[o + 2] * x * z + 2 * Q[o + 3] * x + Q[o + 4] * y * y + 2 * Q[o + 5] * y * z + 2 * Q[o + 6] * y
        + Q[o + 7] * z * z + 2 * Q[o + 8] * z + Q[o + 9]; return s;
  };
  const paint = (i, j) => { let s = 0; for (let k = 0; k < 3; k++) { const a = Math.sqrt(M.c[i * 4 + k]) - Math.sqrt(M.c[j * 4 + k]); s += a * a; } return s; };
  const stamp = new Int32Array(n); const gone = new Uint8Array(n); const dead = new Uint8Array(T.length); let left = T.length;
  const heap = [];
  const less = (a, b) => a.e < b.e;
  const push = (h) => {
    let i = heap.push(h) - 1; while (i > 0) { const p = (i - 1) >> 1; if (!less(heap[i], heap[p])) break; [heap[i], heap[p]] = [heap[p], heap[i]]; i = p; }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last; let i = 0;
      for (;;) {
        let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++; if (!less(heap[c], heap[i])) break;
        [heap[i], heap[c]] = [heap[c], heap[i]]; i = c;
      }
    }
    return top;
  };
  const offer = (i, j) => {
    const a = P(i), b = P(j); const l2 = (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; const ei = err(i, j, a), ej = err(i, j, b);
    const keep = ei <= ej ? i : j;
    push({ e: Math.min(ei, ej) + paint(i, j) * l2 * 0.05 + l2 * l2 * 0.02, a: keep, b: keep === i ? j : i, sa: stamp[keep], sb: stamp[keep === i ? j : i] });
  };
  for (const { i, j } of edge.values()) offer(i, j);
  while (left > most && heap.length) {
    const h = pop();
    if (gone[h.a] || gone[h.b] || stamp[h.a] !== h.sa || stamp[h.b] !== h.sb) continue;
    // no triangle may turn over, and the two may share no more than two neighbours
    let bad = false; const na = new Set(), nb = new Set();
    for (const k of of[h.a]) for (const v of T[k]) na.add(v);
    for (const k of of[h.b]) for (const v of T[k]) nb.add(v);
    let both = 0; for (const v of nb) if (v !== h.a && v !== h.b && na.has(v)) both++;
    if (both > 2) bad = true;
    const pa = P(h.a);
    if (!bad)
      for (const k of of[h.b]) {
        const t = T[k]; if (t.includes(h.a)) continue; const o = t.map(P), w = t.map((v) => (v === h.b ? pa : P(v)));
        const u = cross(sub(o[1], o[0]), sub(o[2], o[0])), v = cross(sub(w[1], w[0]), sub(w[2], w[0]));
        if (u[0] * v[0] + u[1] * v[1] + u[2] * v[2] < 0.25 * Math.hypot(...u) * Math.hypot(...v)) { bad = true; break; }
      }
    if (bad) continue;
    for (const k of [...of[h.b]]) {
      const t = T[k];
      if (t.includes(h.a)) { dead[k] = 1; left--; t.forEach((v) => of[v].delete(k)); } else { T[k] = t.map((v) => (v === h.b ? h.a : v)); of[h.a].add(k); }
    }
    gone[h.b] = 1; for (let k = 0; k < 10; k++) Q[h.a * 10 + k] += Q[h.b * 10 + k];
    stamp[h.a]++;
    const round = new Set(); for (const k of of[h.a]) for (const v of T[k]) if (v !== h.a) round.add(v);
    for (const v of round) offer(h.a, v);
  }
  T = T.filter((_, k) => !dead[k]);
  const now = new Map(); const I = [];
  for (const t of T) for (const v of t) { if (!now.has(v)) now.set(v, now.size); I.push(now.get(v)); }
  const O = { p: [], n: [], c: [], j: [], w: [], i: I };
  for (const v of now.keys()) {
    for (let k = 0; k < 3; k++) { O.p.push(M.p[v * 3 + k]); O.n.push(M.n[v * 3 + k]); }
    for (let k = 0; k < 4; k++) { O.c.push(M.c[v * 4 + k]); O.j.push(M.j[v * 4 + k]); O.w.push(M.w[v * 4 + k]); }
  }
  return O;
}

// ---- writing --------------------------------------------------------------------------------------------------------------------------------------
class Glb {
  constructor() {
    this.parts = []; this.at = 0;
    this.j = {
      asset: { version: '2.0', generator: 'Baldr web-3d tools/squeeze.mjs' }, extensionsUsed: ['KHR_mesh_quantization'],
      extensionsRequired: ['KHR_mesh_quantization'], scene: 0, scenes: [{ nodes: [] }], nodes: [], meshes: [], skins: [], accessors: [], bufferViews: [],
      animations: [], materials: [{ name: 'paint', pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: 0.9 } }]
    };
  }
  view(d, stride, target) {
    const b = Buffer.from(d.buffer, d.byteOffset, d.byteLength); const pad = (4 - (b.length % 4)) % 4;
    this.j.bufferViews.push({ buffer: 0, byteOffset: this.at, byteLength: b.length, ...(stride ? { byteStride: stride } : {}), ...(target ? { target } : {}) });
    this.parts.push(b, Buffer.alloc(pad)); this.at += b.length + pad; return this.j.bufferViews.length - 1;
  }
  acc(d, type, o = {}) { const stride = o.stride; const componentType = Number(Object.keys(KIND).find((k) => KIND[k] === d.constructor));
  const per = stride ? stride / d.BYTES_PER_ELEMENT : SIZE[type];
  this.j.accessors.push({
    bufferView: this.view(d, stride, o.target), componentType, count: d.length / per, type, ...(o.normalized ? { normalized: true } : {}),
    ...(o.min ? { min: o.min, max: o.max } : {})
  });
  return this.j.accessors.length - 1; }
  bytes() {
    this.j.buffers = [{ byteLength: this.at }]; if (!this.j.animations.length) delete this.j.animations; let s = Buffer.from(JSON.stringify(this.j));
    s = Buffer.concat([s, Buffer.alloc((4 - (s.length % 4)) % 4, 32)]); const bin = Buffer.concat(this.parts); const h = Buffer.alloc(20); h.write('glTF', 0);
    h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + s.length + bin.length, 8); h.writeUInt32LE(s.length, 12); h.write('JSON', 16); const k = Buffer.alloc(8);
    k.writeUInt32LE(bin.length, 0); k.write('BIN\0', 4); return Buffer.concat([h, s, k, bin]);
  }
}

const REACH = 2.5;      // metres a corner may lie from the middle: places are kept as whole numbers of this

function make(name, F) {
  console.log(name);
  const src = F.from.map(open);
  const skel = bones(src[0]);
  const stays = skel.map((b) => !F.drop.test(b.name));
  const real = (i) => { while (i >= 0 && !stays[i]) i = skel[i].parent; return i; };
  const keep = skel.map((_, i) => i).filter((i) => stays[i]);
  keep.sort((a, b) => depth(a) - depth(b));
  function depth(i) { let d = 0; while (skel[i].parent >= 0) { i = skel[i].parent; d++; } return d; }
  const num = new Map(keep.map((k, i) => [k, i]));
  const byName = new Map(skel.map((b, i) => [b.name, i]));
  const G = new Glb();
  // the bones: unturned at rest, each a step from its parent
  keep.forEach((k, i) => {
    const b = skel[k], p = real(b.parent);
    G.j.nodes.push({
      name: b.name, translation: b.p.map((v, a) => v - (p >= 0 ? skel[p].p[a] : 0)),
      children: keep.filter((q) => real(skel[q].parent) === k).map((q) => num.get(q))
    });
    if (!G.j.nodes[i].children.length) delete G.j.nodes[i].children;
  });
  const root = G.j.nodes.push({ name: 'figure', children: keep.filter((k) => real(skel[k].parent) < 0).map((k) => num.get(k)) }) - 1;
  G.j.scenes[0].nodes.push(root);
  const ib = new Float32Array(keep.length * 16);
  keep.forEach((k, i) => { const m = [REACH, 0, 0, 0, 0, REACH, 0, 0, 0, 0, REACH, 0, ...skel[k].p.map((v) => -v), 1]; ib.set(m, i * 16); });
  G.j.skins.push({ joints: keep.map((k) => num.get(k)), inverseBindMatrices: G.acc(ib, 'MAT4'), skeleton: G.j.nodes[root].children[0] });
  let tris = 0;
  for (const [part, list] of Object.entries(F.parts)) {
    const A = { p: [], n: [], c: [], j: [], w: [], i: [] };
    for (const [mesh, most, dye] of list) {
      const [mn, file] = mesh.split('@');
      const S = src.find((s) => (!file || s.name === file) && s.j.meshes.some((m) => m.name === mn));
      if (!S) throw new Error(`no mesh ${mesh}`);
      const pr = S.j.meshes.find((m) => m.name === mn).primitives[0];
      const names = S.j.skins[0].joints.map((q) => clean(S.j.nodes[q].name));
      const at = pr.attributes;
      const M = { p: S.acc(at.POSITION), n: S.acc(at.NORMAL), c: S.acc(at.COLOR_0), j: S.acc(at.JOINTS_0), w: S.acc(at.WEIGHTS_0), i: S.acc(pr.indices) };
      M.j = M.j.map((v, k) => {
        if (!M.w[k]) return 0; let n = byName.get(names[v]); if (n === undefined) n = byName.get(/^cape/.test(names[v]) ? 'Spine2' : 'Hips');
        return num.get(real(n));
      });
      const O = fewer(M, most);
      const base = A.p.length / 3;
      for (let k = 3; k < O.c.length; k += 4) O.c[k] = dye / 3;
      for (const k of ['p', 'n', 'c', 'j', 'w']) A[k].push(...O[k]);
      A.i.push(...O.i.map((v) => v + base));
    }
    const n = A.p.length / 3;
    const V = new Int16Array(n * 4), N = new Int8Array(n * 4), J = new Uint8Array(n * 4), W = new Uint8Array(n * 4), C = new Uint16Array(n * 4);
    const min = [1, 1, 1], max = [-1, -1, -1];
    for (let i = 0; i < n; i++) {
      const l = Math.hypot(A.n[i * 3], A.n[i * 3 + 1], A.n[i * 3 + 2]) || 1;
      for (let k = 0; k < 3; k++) {
        V[i * 4 + k] = Math.round((A.p[i * 3 + k] / REACH) * 32767); N[i * 4 + k] = Math.round((A.n[i * 3 + k] / l) * 127);
        min[k] = Math.min(min[k], V[i * 4 + k] / 32767); max[k] = Math.max(max[k], V[i * 4 + k] / 32767);
      }
      // the four bones that hold most of it; the shares come to 255 together
      const m = new Map(); for (let k = 0; k < 4; k++) if (A.w[i * 4 + k] > 0) m.set(A.j[i * 4 + k], (m.get(A.j[i * 4 + k]) || 0) + A.w[i * 4 + k]);
      const L = [...m].sort((a, b) => b[1] - a[1]); const sum = L.reduce((s, q) => s + q[1], 0) || 1; let rest = 255;
      L.forEach(([j, w], k) => { J[i * 4 + k] = j; W[i * 4 + k] = Math.round((w / sum) * 255); rest -= W[i * 4 + k]; }); W[i * 4] += rest;
      for (let k = 0; k < 4; k++) C[i * 4 + k] = Math.round(Math.min(1, Math.max(0, A.c[i * 4 + k])) * 65535);
    }
    const attributes = {
      POSITION: G.acc(V, 'VEC3', { stride: 8, normalized: true, target: 34962, min, max }),
      NORMAL: G.acc(N, 'VEC3', { stride: 4, normalized: true, target: 34962 }), COLOR_0: G.acc(C, 'VEC4', { normalized: true, target: 34962 }),
      JOINTS_0: G.acc(J, 'VEC4', { target: 34962 }), WEIGHTS_0: G.acc(W, 'VEC4', { normalized: true, target: 34962 })
    };
    G.j.meshes.push({ name: part, primitives: [{ attributes, indices: G.acc(Uint16Array.from(A.i), 'SCALAR', { target: 34963 }), material: 0 }] });
    G.j.nodes[root].children.push(G.j.nodes.push({ name: part, mesh: G.j.meshes.length - 1, skin: 0 }) - 1);
    tris += A.i.length / 3;
    console.log(`    ${part.padEnd(12)} ${String(A.i.length / 3).padStart(5)} triangles, ${n} corners`);
  }
  // the movements, thirty poses a second, on the unturned bones
  const wanted = Array.isArray(F.clips)
    ? F.clips.map((c) => { const [n, file] = c.split('@'); return [src.find((s) => (file ? s.name === file : s.j.animations?.some((a) => a.name === n))), n]; })
    : src[0].j.animations.filter((a) => F.clips.test(a.name)).map((a) => [src[0], a.name]);
  for (const [S, clip] of wanted) {
    const J = S.j, an = J.animations.find((a) => a.name === clip), up = new Map(); J.nodes.forEach((n, i) => (n.children || []).forEach((c) => up.set(c, i)));
    const own = S === src[0] ? skel : bones(S), of = skel.map((b) => own.find((o) => o.name === b.name));
    const ch = an.channels.map((c) => { const s = an.samplers[c.sampler]; return { node: c.target.node, path: c.target.path, t: S.acc(s.input), v: S.acc(s.output) }; });
    const long = Math.max(...ch.map((c) => c.t[c.t.length - 1])), first = Math.min(...ch.map((c) => c.t[0]));
    const nf = Math.max(2, Math.round((long - first) * 30) + 1);
    const Rq = keep.map(() => []), Tp = keep.map(() => []);
    for (let f = 0; f < nf; f++) {
      const t = first + ((long - first) * f) / (nf - 1); const loc = new Map();
      for (const c of ch) {
        let k = 0; while (k < c.t.length - 2 && c.t[k + 1] < t) k++;
        const u = c.t.length > 1 ? Math.min(1, Math.max(0, (t - c.t[k]) / (c.t[k + 1] - c.t[k] || 1))) : 0; const z = c.path === 'rotation' ? 4 : 3;
        const a = Array.from(c.v.slice(k * z, k * z + z)); const b = c.t.length > 1 ? Array.from(c.v.slice((k + 1) * z, (k + 1) * z + z)) : a;
        const s = z === 4 && a.reduce((q, v, i) => q + v * b[i], 0) < 0 ? -1 : 1; let r = a.map((v, i) => v + (b[i] * s - v) * u); if (z === 4) r = unit(r);
        loc.set(`${c.node}${c.path}`, r);
      }
      const seen = new Map();
      const world = (n) => {
        if (seen.has(n)) return seen.get(n); const N = J.nodes[n];
        const q = loc.get(`${n}rotation`) || N.rotation || [0, 0, 0, 1], p = loc.get(`${n}translation`) || N.translation || [0, 0, 0],
          s = loc.get(`${n}scale`) || N.scale || [1, 1, 1]; const u = up.has(n) ? world(up.get(n)) : { q: [0, 0, 0, 1], p: [0, 0, 0], s: 1 };
        const w = { q: mul(u.q, q), p: spin(u.q, p.map((v) => v * u.s)).map((v, i) => v + u.p[i]), s: u.s * s[0] }; seen.set(n, w); return w;
      };
      const now = keep.map((k) => { const w = world(of[k].node); return { d: unit(mul(w.q, inv(of[k].q))), p: w.p }; });
      keep.forEach((k, i) => {
        const p = real(skel[k].parent); const u = p >= 0 ? now[num.get(p)] : null; let q = u ? mul(inv(u.d), now[i].d) : now[i].d; const last = Rq[i].at(-1);
        if (last && last.reduce((s, v, a) => s + v * q[a], 0) < 0) q = q.map((v) => -v); Rq[i].push(q);
        Tp[i].push(u ? spin(inv(u.d), now[i].p.map((v, a) => v - u.p[a])) : now[i].p);
      });
    }
    const times = G.acc(Float32Array.from({ length: nf }, (_, f) => f / 30), 'SCALAR', { min: [0], max: [(nf - 1) / 30] });
    const A = { name: an.name, channels: [], samplers: [] };
    const add = (i, path, d, type, normalized) => {
      A.samplers.push({ input: times, output: G.acc(d, type, { normalized }), interpolation: 'LINEAR' });
      A.channels.push({ sampler: A.samplers.length - 1, target: { node: i, path } });
    };
    keep.forEach((k, i) => {
      if (Rq[i].some((q) => Math.abs(q[3]) < 0.99999)) add(i, 'rotation', Int16Array.from(Rq[i].flat(), (v) => Math.round(v * 32767)), 'VEC4', true);
      const rest = G.j.nodes[i].translation;
      if (Tp[i].some((p) => p.some((v, a) => Math.abs(v - rest[a]) > 0.002))) add(i, 'translation', Float32Array.from(Tp[i].flat()), 'VEC3');
    });
    G.j.animations.push(A);
  }
  const b = G.bytes();
  writeFileSync(join(OUT, `${name}.glb`), b);
  console.log(`  -> ${join(OUT, `${name}.glb`)}  ${(b.length / 1e3).toFixed(0)} KB, ${tris} triangles, ${keep.length} bones, movements: ${G.j.animations?.map((a) => a.name).join(' ') || 'none'}`);
}

for (const [n, F] of Object.entries(FILES)) if (!args.length || args.includes(n)) make(n, F);
