// The ramps on screen (sim/ramps.js says how high): each a wedge with its own curve, its sides and its back, painted
// steel with a yellow edge at the lip. One mesh for all of them.
import * as THREE from 'three';
import { profileAt } from '../sim/ramps.js';

export function createRampsView(scene) {
  let mesh = null;
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true });

  return {
    /** Builds the ramps; `groundAt(x, z)` the ground under them. */
    build(ramps, groundAt) {
      this.clear();
      const pos = [];
      const col = [];
      const C = (hex) => new THREE.Color(hex);
      // (The corners go round against the clock seen from outside: turned the other way a face shades itself.)
      const quad = (a, b, c, d, color) => {
        for (const p of [a, b, c, a, c, d]) {
          pos.push(p[0], p[1], p[2]);
          col.push(color.r, color.g, color.b);
        }
      };
      const [top, side, lip] = [C(0xd7dbe0), C(0x8d949c), C(0xf2b705)];
      for (const r of ramps) {
        const N = r.profile === 'kicker' ? 1 : 9;
        const y0 = groundAt(r.x + r.fx * r.len * 0.5, r.z + r.fz * r.len * 0.5) + 0.02;
        const at = (t, v, y) => [r.x + r.fx * r.len * t - r.fz * v, y0 + y, r.z + r.fz * r.len * t + r.fx * v];
        const hw = r.w / 2;
        for (let i = 0; i < N; i++) {
          const t0 = i / N;
          const t1 = (i + 1) / N;
          const h0 = r.h * profileAt(r.profile, t0);
          const h1 = r.h * profileAt(r.profile, t1);
          quad(at(t0, -hw, h0), at(t0, hw, h0), at(t1, hw, h1), at(t1, -hw, h1), top);
          quad(at(t0, hw, 0), at(t1, hw, 0), at(t1, hw, h1), at(t0, hw, h0), side);
          quad(at(t1, -hw, 0), at(t0, -hw, 0), at(t0, -hw, h0), at(t1, -hw, h1), side);
        }
        // The back (a box comes down to the ground by itself), and the yellow edge along the lip.
        if (r.profile !== 'box') {
          quad(at(1, hw, 0), at(1, -hw, 0), at(1, -hw, r.h), at(1, hw, r.h), side);
          const y = r.h * profileAt(r.profile, 0.94) + 0.012;
          quad(at(0.94, -hw, y), at(0.94, hw, y), at(1, hw, r.h + 0.012), at(1, -hw, r.h + 0.012), lip);
        }
      }
      if (!pos.length) return;
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      g.computeVertexNormals();
      mesh = new THREE.Mesh(g, mat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      scene.add(mesh);
    },
    clear() {
      if (!mesh) return;
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh = null;
    },
    get mesh() {
      return mesh;
    },
  };
}
