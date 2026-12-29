// The figures as three.js will read them: the way the surface faces is of length one and mostly out of the body, weights add up to one. A wrong reading here looks like chrome in the game and is no error anywhere.
import { readFileSync } from 'node:fs';
import { expect, test } from 'vitest';

const KIND = {
  5120: [Int8Array, 127], 5121: [Uint8Array, 255], 5122: [Int16Array, 32767], 5123: [Uint16Array, 65535], 5125: [Uint32Array, 1], 5126: [Float32Array, 1]
}, SIZE = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4 };
function read(name) {
  const b = readFileSync(new URL(`../public/models/${name}.glb`, import.meta.url)), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n)), bin = b.subarray(28 + n);
  return j.meshes.map((m) => {
    const pr = m.primitives[0], get = (k) => {
      const a = j.accessors[k], v = j.bufferViews[a.bufferView], [T, top] = KIND[a.componentType], s = SIZE[a.type],
        w = v.byteStride || s * T.BYTES_PER_ELEMENT, o = bin.byteOffset + (v.byteOffset || 0) + (a.byteOffset || 0);
      return Array.from({ length: a.count },
        (_, i) => Array.from(new T(bin.buffer.slice(o + i * w, o + i * w + s * T.BYTES_PER_ELEMENT)), (x) => (a.normalized ? x / top : x)));
    };
    return {
      name: m.name, p: get(pr.attributes.POSITION), n: get(pr.attributes.NORMAL), w: get(pr.attributes.WEIGHTS_0), c: get(pr.attributes.COLOR_0),
      i: get(pr.indices).flat()
    };
  });
}
test.each(['people', 'wolf', 'boar'])('%s', (name) => {
  for (const m of read(name)) {
    for (const v of m.n) expect(Math.hypot(...v), `${m.name}: a normal's length`).toBeCloseTo(1, 1);
    for (const w of m.w) expect(w.reduce((a, b) => a + b), `${m.name}: the weights`).toBeCloseTo(1, 1);
    let with_ = 0, all = 0;
    for (let k = 0; k < m.i.length; k += 3) {
      const [a, b, c] = [m.p[m.i[k]], m.p[m.i[k + 1]], m.p[m.i[k + 2]]], u = b.map((x, q) => x - a[q]), v = c.map((x, q) => x - a[q]),
        f = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...f); if (l < 1e-9) continue; all++;
      if (f.reduce((s, x, q) => s + x * (m.n[m.i[k]][q] + m.n[m.i[k + 1]][q] + m.n[m.i[k + 2]][q]), 0) > 0) with_++;
    }
    // thinned fur lies over itself, so a beast has less; a file read wrongly has about half
    expect(with_ / all, `${m.name}: triangles that face as their normals do`).toBeGreaterThan(name === 'people' ? 0.85 : 0.8);
  }
});
