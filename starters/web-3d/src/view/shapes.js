// A small box of tools for shapes made by code: tubes, boxes, lathes, cards, all gathered into one geometry with painted corners.
import * as THREE from 'three';
import { TAU, noise } from '../rules/maths.js';

const C = new THREE.Color(), A = new THREE.Vector3(), B = new THREE.Vector3(), T = new THREE.Vector3(), M = new THREE.Matrix4();
export class Shape {
  constructor() { this.p = []; this.n = []; this.c = []; this.i = []; this.x = []; this.uv = []; }
  get at() { return this.p.length / 3; }
  corner(p, n, c, x = 0, u = 0, v = 0) {
    this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c[0], c[1], c[2]); this.x.push(x); this.uv.push(u, v); return this.at - 1;
  }
  /** A tube along a line of points [x, y, z, radius]. x: a number carried along (how much the wind moves it). */
  tube(line, sides, colour, { cap = true, x = () => 0, flat = 1 } = {}) {
    const c = typeof colour === 'function' ? colour : (() => { const q = C.set(colour).toArray(); return () => q; })(), from = this.at; let side = new THREE.Vector3(1, 0, 0);
    line.forEach((q, k) => {
      const a = line[Math.max(0, k - 1)], b = line[Math.min(line.length - 1, k + 1)]; T.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize();
      A.copy(side).addScaledVector(T, -side.dot(T)); if (A.lengthSq() < 1e-4) A.set(0, 0, 1).addScaledVector(T, -T.z); A.normalize(); side = A.clone(); B.crossVectors(T, A);
      for (let s = 0; s <= sides; s++) {
        const w = s / sides * TAU, cs = Math.cos(w), sn = Math.sin(w) * flat, n = [A.x * cs + B.x * sn, A.y * cs + B.y * sn, A.z * cs + B.z * sn];
        this.corner([q[0] + n[0] * q[3], q[1] + n[1] * q[3], q[2] + n[2] * q[3]], n, c(k / (line.length - 1), w, q), x(k / (line.length - 1)), s / sides,
          k / (line.length - 1));
      }
      if (k) for (let s = 0; s < sides; s++) { const o = from + (k - 1) * (sides + 1) + s, u = o + sides + 1; this.i.push(o, o + 1, u, o + 1, u + 1, u); }
    });
    if (cap) {
      const q = line[line.length - 1], a = line[line.length - 2]; T.set(q[0] - a[0], q[1] - a[1], q[2] - a[2]).normalize();
      const t = [T.x, T.y, T.z], m = this.corner(q, t, c(1, 0, q), x(1)), o = from + (line.length - 1) * (sides + 1);
      for (let s = 0; s < sides; s++) this.i.push(o + s, o + s + 1, m);
    }
    return this;
  }
  /** Any geometry of Three.js, placed, in one colour (or by a function of its corner). */
  add(g, colour, { at = [0, 0, 0], turn = [0, 0, 0], size = [1, 1, 1], x = 0 } = {}) {
    M.compose(new THREE.Vector3(...at), new THREE.Quaternion().setFromEuler(new THREE.Euler(...turn, 'YXZ')),
      new THREE.Vector3(...(typeof size === 'number' ? [size, size, size] : size)));
    const q = g.clone().applyMatrix4(M); if (!q.attributes.normal) q.computeVertexNormals();
    const P = q.attributes.position, N = q.attributes.normal, from = this.at, one = typeof colour === 'function' ? null : C.set(colour).toArray();
    for (let k = 0; k < P.count; k++) {
      const p = [P.getX(k), P.getY(k), P.getZ(k)];
      this.corner(p, [N.getX(k), N.getY(k), N.getZ(k)], one || colour(p), x, q.attributes.uv?.getX(k) || 0, q.attributes.uv?.getY(k) || 0);
    }
    if (q.index) for (const v of q.index.array) this.i.push(from + v); else for (let k = 0; k < P.count; k++) this.i.push(from + k);
    return this;
  }
  box(w, h, d, colour, o) { return this.add(new THREE.BoxGeometry(w, h, d), colour, o); }
  /** A hewn thing: a box with its edges taken off and a little out of true, so that nothing looks ruled. */
  hewn(w, h, d, colour, o = {}, seed = 1) {
    const g = new THREE.BoxGeometry(w, h, d, 2, 2, 2), P = g.attributes.position, m = Math.min(w, h, d) * (o.rough ?? 0.10);
    for (let k = 0; k < P.count; k++) {
      const x = P.getX(k), y = P.getY(k), z = P.getZ(k), e = (Math.abs(x) > w * 0.45) + (Math.abs(y) > h * 0.45) + (Math.abs(z) > d * 0.45), r = e >= 2 ? m : 0;
      P.setXYZ(k, x - Math.sign(x) * r * (0.5 + 0.7 * noise(x * 3 + seed, z * 3, 1)) ,
        y - Math.sign(y) * r * 0.7 + noise(x * 2 + seed, z * 2 + seed, 2) * m * 0.7, z - Math.sign(z) * r * (0.5 + 0.7 * noise(y * 3 + seed, x * 3, 3)));
    }
    g.computeVertexNormals(); return this.add(g, colour, o);
  }
  geometry({ x = null, uv = false } = {}) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    if (x) g.setAttribute(x, new THREE.Float32BufferAttribute(this.x, 1)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.i); return g;
  }
}
