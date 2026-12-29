// What he holds, made by code: a function for each weapon of src/data/weapons.js. In the fist: y along it (the blade upward out of the hand), x its edge, z its flat; the hand is at 0.
import * as THREE from 'three';
import { TAU, lerp } from '../rules/maths.js';
import { paint } from './shade.js';
import { Shape } from './shapes.js';

const STEEL = '#c3cad2', DARK = '#5b6068', WOOD = '#8a643f', LEATHER = '#4a3324', BRASS = '#c79a4a', BONE = '#e4d8bd';
/* A blade: rows of [y, half its width, half its thickness, how far it leans to its edge]; four flat sides, so that it catches the light. */
function blade(S, rows, colour) {
  const c = new THREE.Color(colour).toArray(), lit = c.map((v) => Math.min(1, v * 1.25)), side = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  for (let k = 1; k < rows.length; k++) for (let s = 0; s < 4; s++) {
    const [a, b] = [side[s], side[(s + 1) % 4]], P = (r, q) => [r[1] * q[0] + (r[3] || 0), r[0], r[2] * q[1]],
      q = [P(rows[k - 1], a), P(rows[k - 1], b), P(rows[k], b), P(rows[k], a)], nx = a[0] + b[0], nz = a[1] + b[1], l = Math.hypot(nx * 0.35, nz),
      n = [nx * 0.35 / l, 0, nz / l], at = S.at;
    q.forEach((p, i) => S.corner(p, n, (i === 0 || i === 3) === (s % 2 === 0) ? lit : c)); S.i.push(at, at + 2, at + 1, at, at + 3, at + 2);
  }
  return S;
}
const haft = (S, from, to, r, colour = WOOD) => S.tube([[0, from, 0, r * 0.92], [0.004, lerp(from, to, 0.35), 0, r * 1.06],
  [-0.003, lerp(from, to, 0.7), 0, r], [0, to, 0, r * 0.9]], 7, colour);
const wound = (S, from, to, r) => {
  for (let y = from; y < to; y += 0.022) S.add(new THREE.TorusGeometry(r, 0.0065, 4, 8), LEATHER, { at: [0, y, 0], turn: [Math.PI / 2 + 0.2, 0, 0] }); return S;
};

export const ARMS = {
  sword(S) {
    S.tube([[0, -0.085, 0, 0.017], [0, 0.085, 0, 0.016]], 7, LEATHER); wound(S, -0.07, 0.08, 0.0165);
    S.add(new THREE.SphereGeometry(0.030, 8, 6), BRASS, { at: [0, -0.105, 0], size: [1.15, 0.85, 0.8] }).hewn(0.19, 0.030, 0.036, BRASS, { at: [0, 0.098, 0] });
    blade(S, [[0.11, 0.030, 0.0085], [0.45, 0.027, 0.0075], [0.80, 0.023, 0.006], [0.90, 0.012, 0.0045], [0.945, 0.0005, 0.001]], STEEL);
  },
  axe(S) {
    haft(S, -0.26, 0.52, 0.0175); wound(S, -0.10, 0.08, 0.018); S.tube([[0, 0.40, 0, 0.028], [0, 0.49, 0, 0.028]], 7, DARK); const at = S.at;
    blade(S, [[0.0, 0.052, 0.014], [0.09, 0.048, 0.010], [0.145, 0.085, 0.005], [0.165, 0.092, 0.0006]], STEEL);
    turned(S, at, (p) => [p[1] + 0.012, 0.445 - p[0] * 1.05 - Math.max(0, p[1] - 0.09) * 0.35, p[2]]);
  },
  spear(S) {
    haft(S, -0.78, 1.00, 0.0165); wound(S, -0.05, 0.10, 0.0165); S.tube([[0, 0.96, 0, 0.022], [0, 1.09, 0, 0.012]], 7, DARK);
    blade(S, [[1.06, 0.010, 0.007], [1.13, 0.034, 0.008], [1.22, 0.026, 0.006], [1.34, 0.0005, 0.001]], STEEL);
  },
  club(S) {
    S.tube([[0, -0.20, 0, 0.020], [0, 0.08, 0, 0.020], [0.006, 0.28, 0, 0.036], [0, 0.48, 0.005, 0.058], [0, 0.60, 0, 0.054], [0, 0.645, 0, 0.026]], 9,
      '#74512f');
    for (let k = 0; k < 9; k++) {
      const a = k * 2.4, y = 0.36 + k * 0.026;
      S.add(new THREE.ConeGeometry(0.012, 0.045, 5), DARK, { at: [Math.sin(a) * 0.060, y, Math.cos(a) * 0.060], turn: [Math.PI / 2, a, 0] });
    }
  },
  fists() {},
  staff(S) {
    haft(S, -0.80, 0.88, 0.0185, '#6e4d31'); wound(S, -0.09, 0.12, 0.019);
    for (let k = 0; k < 4; k++) {
      const a = k / 4 * TAU, l = [];
      for (let j = 0; j <= 5; j++) {
        const u = j / 5, r = 0.018 + Math.sin(Math.PI * u) * 0.062;
        l.push([Math.sin(a + u * 0.8) * r, 0.86 + u * 0.21, Math.cos(a + u * 0.8) * r, 0.011 * (1 - u * 0.6)]);
      }
      S.tube(l, 5, '#5c4029');
    }
  },
  bow(S) {
    for (const s of [-1, 1])
      S.tube([[0, s * 0.02, 0, 0.018], [0.012, s * 0.18, 0, 0.0165], [0.000, s * 0.40, 0, 0.0135], [-0.075, s * 0.60, 0, 0.010], [-0.17, s * 0.735, 0, 0.0065],
        [-0.175, s * 0.765, 0, 0.004]], 7, '#94673c'); wound(S, -0.06, 0.06, 0.019);
  },
};
/* corners from `at` on, moved by f */
function turned(S, at, f) {
  for (let k = at; k < S.at; k++) {
    const p = f([S.p[k * 3], S.p[k * 3 + 1], S.p[k * 3 + 2]]), n = [S.n[k * 3], S.n[k * 3 + 1], S.n[k * 3 + 2]]; p.forEach((v, i) => { S.p[k * 3 + i] = v; });
    S.n[k * 3] = n[1]; S.n[k * 3 + 1] = -n[0];
  }
}
// the part that leaves a sweep in the air
export const TIP = { sword: [0.20, 0.94], axe: [0.30, 0.55], spear: [0.85, 1.34], club: [0.25, 0.64], staff: [0.55, 1.05], fists: [0, 0.08] };

/** The shield, its face along y: two colours in eight fields, a rim of hide, a boss. */
function shield(S, a = '#8d2f26', b = BONE) {
  const R = 0.43, dish = (r) => 0.035 - 0.13 * (r / R) ** 2 * 0.45;
  for (let q = 0; q < 8; q++) for (const face of [1, -1]) {
    const c = new THREE.Color(face < 0 ? '#7b5c3c' : q % 2 ? b : a), at = S.at, n = 5, m = 4;
    for (let i = 0; i <= m; i++)
      for (let j = 0; j <= n; j++) {
        const r = R * i / m, w = (q + j / n) / 8 * TAU, k = 0.9 + 0.2 * Math.abs(Math.sin(Math.sin(w) * r * 34)), g = 0.10 * r / R;
        S.corner([Math.sin(w) * r, dish(r) + (face < 0 ? -0.014 : 0), Math.cos(w) * r], [Math.sin(w) * g * face, face, Math.cos(w) * g * face],
          [c.r * k, c.g * k, c.b * k]);
      }
    for (let i = 0; i < m; i++)
      for (let j = 0; j < n; j++) {
        const o = at + i * (n + 1) + j, u = o + n + 1; if (face > 0) S.i.push(o, u, u + 1, o, u + 1, o + 1); else S.i.push(o, u + 1, u, o, o + 1, u + 1);
      }
  }
  S.add(new THREE.TorusGeometry(R, 0.014, 6, 40), LEATHER, { at: [0, dish(R) - 0.004, 0], turn: [Math.PI / 2, 0, 0] });
  S.add(new THREE.SphereGeometry(0.078, 14, 7, 0, TAU, 0, Math.PI / 2), STEEL, { at: [0, 0.028, 0], size: [1, 0.85, 1] })
    .add(new THREE.TorusGeometry(0.086, 0.010, 5, 20), DARK, { at: [0, 0.030, 0], turn: [Math.PI / 2, 0, 0] });
}

let steel = null;
export const metal = () => (steel ||= paint(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), {
  key: 'arms', frag: 'float gy = min(min(diffuseColor.r, diffuseColor.g), diffuseColor.b), mt = smoothstep(.38, .55, gy) * (1. - smoothstep(.10, .20, max(max(diffuseColor.r, diffuseColor.g), diffuseColor.b) - gy));',
  lit: 'vec3 vd = normalize(vAt - uEye), wn = inverseTransformDirection(normal, viewMatrix), r = reflect(vd, wn); outgoingLight = mix(outgoingLight, outgoingLight * .55 + diffuseColor.rgb * mix(uAmb * .5, skyAt(vec3(r.x, abs(r.y), r.z)), .75) * .75 + uSunCol * pow(max(dot(r, uSun), 0.), 26.) * 1.4, mt);',
}));
const made = new Map(), shape = (key, f) => { if (!made.has(key)) { const S = new Shape(); f(S); made.set(key, S.at ? S.geometry() : null); } return made.get(key); };
const mesh = (g) => { const m = new THREE.Mesh(g, metal()); m.castShadow = true; m.receiveShadow = true; return m; };
export function makeArm(name) { const g = shape(name, ARMS[name]); if (!g) return null; const m = mesh(g); if (name === 'staff') m.add(gem()); return m; }
export const makeShield = (a, b) => mesh(shape(`shield${a}${b}`, (S) => shield(S, a, b)));
/** An arrow along y, its nock at 0. */
export const makeArrow = () => mesh(shape('arrow', (S) => {
  S.tube([[0, 0, 0, 0.0048], [0, 0.72, 0, 0.0048]], 5, '#a3814f'); blade(S, [[0.70, 0.004, 0.003], [0.735, 0.014, 0.004], [0.80, 0.0004, 0.001]], STEEL);
  for (let k = 0; k < 3; k++)
    S.add(new THREE.PlaneGeometry(0.030, 0.13), k ? '#d8d0bd' : '#a84a36',
      { at: [Math.sin(k * TAU / 3) * 0.017, 0.10, Math.cos(k * TAU / 3) * 0.017], turn: [0, k * TAU / 3 - Math.PI / 2, 0] });
}));
export function makeQuiver() {
  return mesh(shape('quiver', (S) => {
    S.tube([[0, -0.30, 0, 0.045], [0, 0.0, 0, 0.055], [0, 0.22, 0, 0.060]], 9, '#6a472b', { cap: false })
      .add(new THREE.TorusGeometry(0.060, 0.008, 5, 14), LEATHER, { at: [0, 0.22, 0], turn: [Math.PI / 2, 0, 0] });
    for (let k = 0; k < 7; k++) {
      const a = k * 2.4, r = 0.034;
      S.tube([[Math.sin(a) * r, 0.0, Math.cos(a) * r, 0.004], [Math.sin(a) * r * 1.2, 0.30, Math.cos(a) * r * 1.2, 0.004]], 4, '#a3814f')
        .add(new THREE.PlaneGeometry(0.035, 0.09), k % 2 ? '#d8d0bd' : '#a84a36',
          { at: [Math.sin(a) * r * 1.2, 0.30, Math.cos(a) * r * 1.2], turn: [0, a, 0] });
    }
  }));
}
const glows = new Map();
export function glowing(colour, k = 1) {
  const key = `${colour}${k}`;
  if (!glows.has(key)) glows.set(key, new THREE.MeshBasicMaterial({ color: new THREE.Color(colour).multiplyScalar(k), toneMapped: false }));
  return glows.get(key);
}
function gem() { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0).scale(1, 1.5, 1), glowing('#8fe6ff', 1.1)); m.position.y = 0.985; return m; }

/** The string of a drawn bow: from tip to tip by way of the hand (in the bow's own measure). */
export class String {
  constructor() {
    this.group = new THREE.Group(); const g = new THREE.CylinderGeometry(0.0022, 0.0022, 1, 4).translate(0, 0.5, 0);
    this.m = [0, 1].map(() => { const m = new THREE.Mesh(g, glowing('#d9cfb8', 0.55)); this.group.add(m); return m; });
  }
  to(p) {
    [[-0.175, 0.76], [-0.175, -0.76]].forEach(([x, y], i) => {
      const m = this.m[i], d = new THREE.Vector3(p.x - x, p.y - y, p.z), l = d.length(); m.position.set(x, y, 0); m.scale.set(1, l, 1);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.multiplyScalar(1 / l));
    });
  }
}
