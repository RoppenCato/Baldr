// The ground as it is drawn: the rules' own heights as a mesh, a map of what lies where (road, shade under trees, where grass grows), hills far away, and the water.
import * as THREE from 'three';
import { CELL, HALF, N } from '../rules/land.js';
import { TAU, clamp, fbm, noise, smooth } from '../rules/maths.js';
import { GROUND, U, paint } from './shade.js';

// how wide each thing darkens the ground under it
const SHADE = { oak: 4.6, birch: 3.0, spruce: 2.7, palm: 2.4, dead: 1.2, thorn: 3, cactus: 0.8, stone: 1.1, tent: 2.6, bush: 1.0, tower: 5.4, log: 0.9 };

/** The map: r road, g shade under trees, b how much grass, a flowers; and the heights for the grass. */
export function layMap(L, small) {
  const n = small ? 256 : 512, d = new Uint8Array(n * n * 4), step = HALF * 2 / n, shade = new Float32Array(n * n), W = L.W;
  for (const t of L.things) {
    const R = (SHADE[t.what] || 0) * t.s * 1.25; if (!R) continue;
    const from = (v) => Math.max(0, Math.floor((v - R + HALF) / step)), to = (v) => Math.min(n - 1, Math.ceil((v + R + HALF) / step)),
      dark = t.what === 'stone' || t.what === 'bush' ? 0.75 : 0.9;
    for (let j = from(t.z); j <= to(t.z); j++)
      for (let i = from(t.x); i <= to(t.x); i++) {
        const q = Math.hypot((i + 0.5) * step - HALF - t.x, (j + 0.5) * step - HALF - t.z) / R;
        if (q < 1) shade[j * n + i] = Math.max(shade[j * n + i], (1 - q * q) * dark);
      }
  }
  const { far, camp } = L.places, G = W.grass, houses = (W.models || []).filter((m) => Array.isArray(m.solid) || m.solid > 0);
  // bare earth under a house and round its walls
  const trod = (x, z) => {
    let k = 0;
    for (const m of houses) {
      const [w, h] = Array.isArray(m.solid) ? m.solid : [m.solid * 1.4, m.solid * 1.4], X = x - m.at[0], Z = z - m.at[1], c = Math.cos(m.turn),
        t = Math.sin(m.turn), u = Math.max(0, Math.abs(X * c - Z * t) - w / 2), v = Math.max(0, Math.abs(X * t + Z * c) - h / 2);
      k = Math.max(k, smooth(1.5, 0.3, Math.hypot(u, v)));
    }
    return k;
  };
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * step - HALF, z = (j + 0.5) * step - HALF, k = j * n + i, y = L.ground(x, z);
    const road = Math.max(smooth(3.1, 0.7, L.toRoad(x, z)), W.far ? smooth(8.5, 4, Math.hypot(x - far.x, z - far.z)) : 0,
      W.hills ? smooth(3.4, 1.2, Math.hypot(x - camp.x, z - camp.z)) * 0.8 : 0, trod(x, z)) * (W.hills ? 1 : 0);
    const patch = noise(x / 11, z / 11, L.seed + 31) * 0.5 + 0.5, grows = clamp(G * 1.15 - (1 - patch) * (G < 0.3 ? 1.6 : 0.5), 0, 1)
      * smooth(0.55, 0.15, road) * smooth(0.55, 0.95, y) * smooth(0.95, 0.55, L.steep(x, z)) * (1 - shade[k] * (G < 0.7 ? 0.25 : 0.55));
    d[k * 4] = 255 * road; d[k * 4 + 1] = 255 * shade[k]; d[k * 4 + 2] = 255 * grows; d[k * 4 + 3] = 255 * smooth(0.10, 0.42, fbm(x / 19, z / 19, L.seed + 77, 3)) * grows;
  }
  const map = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); map.magFilter = THREE.LinearFilter; map.minFilter = THREE.LinearMipmapLinearFilter;
  map.generateMipmaps = true; map.anisotropy = 4; map.needsUpdate = true;
  const h = new Uint16Array(N * N); for (let k = 0; k < N * N; k++) h[k] = THREE.DataUtils.toHalfFloat(L.H[k]);
  const high = new THREE.DataTexture(h, N, N, THREE.RedFormat, THREE.HalfFloatType); high.magFilter = high.minFilter = THREE.LinearFilter; high.needsUpdate = true;
  U.uMap.value?.dispose(); U.uHigh.value?.dispose(); U.uMap.value = map; U.uHigh.value = high; U.uHalf.value = HALF;
  U.uGround.value.set(W.ground); U.uDry.value.set(W.dry); U.uEarth.value.set(W.earth); U.uRock.value.set(W.rock); U.uSand.value.set(W.shore || '#a99a72');
}

export function makeGround(L) {
  const P = new Float32Array(N * N * 3), Q = new Float32Array(N * N * 3), I = new Uint32Array((N - 1) * (N - 1) * 6),
    h = (i, j) => L.H[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)];
  for (let j = 0, k = 0; j < N; j++) for (let i = 0; i < N; i++, k += 3) {
    const a = (h(i - 1, j) - h(i + 1, j)) / (2 * CELL), b = (h(i, j - 1) - h(i, j + 1)) / (2 * CELL), l = Math.hypot(a, 1, b);
    P[k] = i * CELL - HALF; P[k + 1] = h(i, j); P[k + 2] = j * CELL - HALF; Q[k] = a / l; Q[k + 1] = 1 / l; Q[k + 2] = b / l;
  }
  for (let j = 0, k = 0; j < N - 1; j++)
    for (let i = 0; i < N - 1; i++) { const a = j * N + i, b = a + 1, c = a + N; I[k++] = a; I[k++] = c; I[k++] = b; I[k++] = b; I[k++] = c; I[k++] = c + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3));
  g.setIndex(new THREE.BufferAttribute(I, 1));
  const mat = paint(new THREE.MeshLambertMaterial(), {
    key: 'ground', vertHead: 'varying vec3 vUp;', vert: 'vUp = normal;', fragHead: `varying vec3 vUp; ${GROUND} float bare, shade;
      float bumpAt(vec2 q) { return n1(q * .21) * .6 + n1(q * .9) * .25; }`,
    frag: 'vec3 up = normalize(vUp); diffuseColor.rgb = groundAt(vAt.xz, vAt.y, up.y, bare); shade = mapAt(vAt.xz).g;',
    normal: 'vec2 q = vAt.xz; float e = .35, n0 = bumpAt(q); vec3 bump = normalize(up + vec3(n0 - bumpAt(q + vec2(e, 0.)), 0., n0 - bumpAt(q + vec2(0., e))) * mix(1.1, 1.9, bare)); '
      + 'normal = normalize((viewMatrix * vec4(bump, 0.)).xyz);',
    lit: 'outgoingLight *= 1. - .42 * shade;',
  });
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.name = 'ground'; m.matrixAutoUpdate = false; return m;
}

/** Hills beyond the land, three rows of them, each fainter: they make a small land feel like a part of a big one. With the sea round it: low islands far out. */
export function makeFarHills(L) {
  const P = [], C = [], I = [], W = L.W, S = 220, rows = W.sea ? [[620, 26, 0.35], [900, 60, 0.2]] : [[270, 34, 1], [430, 86, 1], [760, 190, 1]];
  for (const [r, tall, much] of rows) for (let k = 0; k <= S; k++) for (let j = 0; j < 4; j++) {
    const a = k / S * TAU, x = Math.sin(a), z = Math.cos(a), n = fbm(x * (2.2 + r / 400), z * (2.2 + r / 400), L.seed + r, 5) * 0.9 + 0.5, u = j / 3;
    const h = tall * (W.sea ? Math.max(-0.5, (n - 1.02 + much) * 2.2) : clamp(n, 0.12, 1.5)), d = r + (u - 1) * tall * 1.9 + noise(a * 40 + j, r, 3) * tall * 0.16;
    P.push(x * d, (W.sea ? -6 : W.rim * 0.2) + h * smooth(0, 1, u) ** 0.8, z * d); C.push(u);
    if (k < S && j < 3) { const b = P.length / 3 - 1; I.push(b, b + 4, b + 1, b + 1, b + 4, b + 5); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  g.setAttribute('u', new THREE.Float32BufferAttribute(C, 1)); g.setIndex(I); g.computeVertexNormals();
  const mat = paint(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), {
    key: 'farhills', vertHead: 'varying vec3 vUp; attribute float u;', vert: 'vUp = normal;', fragHead: `varying vec3 vUp; ${GROUND} uniform vec3 uLeaf;
        uniform float uWoods;`, uniforms: { uLeaf: { value: new THREE.Color(W.leaf) }, uWoods: { value: W.woods > 0.3 ? 0.9 : 0 } },
    frag: `vec2 p = vAt.xz * .02 + vAt.y * .013; float a = n1(p), b = n1(p * 4.1 + .2), steep = smoothstep(.80, .55, abs(normalize(vUp).y));
      vec3 g = mix(uGround, uDry, a * .5) * (.72 + .4 * b); g = mix(g, uLeaf * (.55 + .5 * b), smoothstep(.30, .52, a * .6 + b * .4) * uWoods);
      g = mix(g, uRock * (.7 + .5 * b), steep);
      diffuseColor.rgb = mix(g, vec3(.93, .95, 1.), max(uWhite * .7, smoothstep(120., 165., vAt.y + b * 60.)) * (1. - steep * .7));`,
  });
  const m = new THREE.Mesh(g, mat); m.name = 'farhills'; m.frustumCulled = false; m.matrixAutoUpdate = false; return m;
}

/** The pond and the sea: clear at the edge, deeper outward, the sky in it, foam where it meets the land. As ice in the land of snow. */
export function makeWater(L) {
  const W = L.W; if (!L.pond && !W.sea) return null;
  const g = W.sea ? new THREE.CircleGeometry(1500, 96) : new THREE.PlaneGeometry(L.pond.a * 3.2, L.pond.b * 3.2, 1, 1); g.rotateX(-Math.PI / 2);
  if (L.pond) g.translate(L.pond.x, 0, L.pond.z);
  const waves = `float k = mix(1., .22, smoothstep(10., 130., length(vAt - uEye))), e = .02;
      vec2 a = q * .043 + uTime * vec2(.010, .006), b = q * .11 - uTime * vec2(.009, .016), c = q * .37 + uTime * vec2(.03, -.02);
      vec2 s = vec2(n1(a + vec2(e, 0.)) - n1(a - vec2(e, 0.)), n1(a + vec2(0., e)) - n1(a - vec2(0., e))) * 1.1 + vec2(n1(b + vec2(e, 0.)) - n1(b - vec2(e, 0.)), n1(b + vec2(0., e)) - n1(b - vec2(0., e))) * .8 + (vec2(texture2D(uNoise, c).a, texture2D(uNoise, c + .37).a) - .5) * .10;
      upW = normalize(vec3(-s.x * k, 1., -s.y * k)); diffuseColor.rgb = mix(uShoal, uDeep, smoothstep(.1, 2.4, deep));
      diffuseColor.a = smoothstep(-.02, .16, deep) * mix(.42, .96, smoothstep(.1, 1.9, deep));`;
  const ice = `upW = vec3(0., 1., 0.); float crack = smoothstep(.035, .0, abs(n1(q * .03) - .5)) + smoothstep(.02, 0., abs(n1(q * .081 + .4) - .47)) * .6;
      diffuseColor.rgb = mix(vec3(.55, .70, .80), vec3(.30, .47, .60), smoothstep(.2, 2.5, deep)) + crack * .30;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.93, .96, 1.), smoothstep(.45, .68, n1(q * .02 + .1)) * .85);
      diffuseColor.a = smoothstep(-.02, .05, deep);`;
  const foam = `float lap = deep + sin(uTime * .8 + n1(vAt.xz * .05) * 14.) * .05, w = n1(vAt.xz * .33 + uTime * .02), foam = smoothstep(.17, .02, lap) * smoothstep(.30, .55, w + .12) + smoothstep(.05, .0, abs(lap - .33 - w * .16)) * .32;
      outgoingLight = mix(outgoingLight, (uSunCol + uAmb) * .85, clamp(foam, 0., 1.) * .8 * step(0., deep));
      diffuseColor.a = max(diffuseColor.a, foam * .8 * step(-.02, deep));`;
  const mat = paint(new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false }), {
    key: W.ice ? 'ice' : 'water', fragHead: `uniform sampler2D uHigh; ${GROUND} uniform vec3 uShoal, uDeep; vec3 upW;
        float deep;`, uniforms: { uShoal: { value: new THREE.Color(W.sea ? '#57b8b4' : '#5f8f7c') }, uDeep: { value: new THREE.Color(W.sea ? '#125a80' : '#1c4a52') } },
    frag: `vec2 q = vAt.xz; float inside = step(max(abs(q.x), abs(q.y)), uHalf - 1.);
        deep = -mix(-12., texture2D(uHigh, (q / ${CELL.toFixed(1)} + ${((N - 1) / 2 + 0.5).toFixed(1)}) / ${N.toFixed(1)}).r, inside);\n${W.ice ? ice : waves}`,
    normal: 'normal = normalize((viewMatrix * vec4(upW, 0.)).xyz);',
    lit: `vec3 v = normalize(vAt - uEye), r = reflect(v, upW); r.y = abs(r.y); r = normalize(r);
        float fr = .03 + .97 * pow(1. - max(dot(-v, upW), 0.), ${W.ice ? '4.' : '5.'}), gl = max(dot(r, uSun), 0.);
      outgoingLight = mix(outgoingLight, skyAt(r), fr * ${W.ice ? '.45' : '.92'}); diffuseColor.a = max(diffuseColor.a, fr * step(0., deep));
      outgoingLight += uSunCol * (pow(gl, 420.) * 5. + pow(gl, 60.) * .25) * step(0., uSun.y);\n${W.ice ? '' : foam}`,
  });
  const m = new THREE.Mesh(g, mat); m.name = 'water'; m.renderOrder = 8; m.matrixAutoUpdate = false; return m;
}
