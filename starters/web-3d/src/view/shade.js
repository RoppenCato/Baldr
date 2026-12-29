// What every material shares: the hour's light, the wind, the mist, and a way to put a few lines of our own into Three.js's Lambert shader (paint). Everything in the picture
// goes through here, so one change of light or mist changes all of it and nothing stands out.
import * as THREE from 'three';
import { HOURS } from '../data/worlds.js';
import { clamp, lerp, smooth } from '../rules/maths.js';

const col = (c) => ({ value: new THREE.Color(c) });
export const U = {
  uTime: { value: 0 }, uWind: { value: new THREE.Vector2(0.8, 0.35) }, uGust: { value: 1 }, uEye: { value: new THREE.Vector3() },
    uHero: { value: new THREE.Vector4(0, -99, 0, 0) },
  uSun: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: col('#fff'), uTop: col('#3f82cf'), uLow: col('#cfe4f2'), uGlow: col('#ffb070'), uAmb: col('#8fb0dc'),
  uMistD: { value: 1 / 500 }, uMistY: { value: 0.05 }, uNight: { value: 0 }, uWhite: { value: 0 }, uWet: { value: 0 },
  uMap: { value: null }, uHigh: { value: null }, uNoise: { value: null }, uHalf: { value: 180 },
  uGround: col('#6f9a34'), uDry: col('#a5a744'), uEarth: col('#8b6a45'), uRock: col('#8f8d84'), uSand: col('#d8c393'),
};

/* The sky's colour along d without its clouds; the mist takes the sky's colour just over the horizon, so the far land goes over into the sky and no edge is seen. */
export const SKY = /* glsl */`
uniform vec3 uSun, uSunCol, uTop, uLow, uGlow, uAmb, uEye; uniform float uMistD, uMistY, uNight, uTime;
vec3 skyAt(vec3 d) {
  float y = clamp(d.y, 0., 1.), h = pow(1. - y, 4.2), s = max(dot(d, uSun), 0.);
  float f = max(dot(normalize(vec3(d.x, 0., d.z) + 1e-5), normalize(vec3(uSun.x, 0., uSun.z) + 1e-5)), 0.);
  vec3 c = mix(uTop, uLow, h * .92 + .08 * (1. - y));
  return c + uGlow * (pow(f, 3.) * pow(1. - y, 7.) * .55 + pow(s, 7.) * .22 + pow(s, 60.) * .35);
}
float mistOf(float far, float y) { float k = far * uMistD * mix(.45, 1.25, exp(-max(y, 0.) * uMistY)); return 1. - exp(-k * sqrt(k) * .9 - k * .22); }
vec3 mistOn(vec3 c, vec3 at) { vec3 v = at - uEye; float l = length(v); v /= l;
return mix(c, skyAt(normalize(vec3(v.x, max(v.y, .02) * .35 + .015, v.z))), mistOf(l, at.y)); }`;

export const NOISE = /* glsl */`uniform sampler2D uNoise; float n1(vec2 p) { return texture2D(uNoise, p).r; }`;

/* How a place of the ground looks: used by the ground itself, by the grass on it and by the foot of stones, so that they are one. (xz, height, the ground's own up) */
export const GROUND = /* glsl */`
uniform sampler2D uMap; uniform vec3 uGround, uDry, uEarth, uRock, uSand; uniform float uHalf, uWhite, uWet;
vec4 mapAt(vec2 p) { return texture2D(uMap, p / (uHalf * 2.) + .5); }
vec3 groundAt(vec2 p, float y, float up, out float bare) {
  vec4 m = mapAt(p); float a = n1(p * .0117), b = n1(p * .053 + .3), c = texture2D(uNoise, p * .23 + .7).a, d = texture2D(uNoise, p * .9 + .1).a;
  vec3 g = mix(uGround, uDry, smoothstep(.42, .78, a * .62 + b * .38) * .75); g *= .80 + .40 * mix(b, c, .55);
  float e = texture2D(uNoise, p * 2.7 + .4).a, k = texture2D(uNoise, p * 7.3 + .6).a, peb = smoothstep(.70, .80, texture2D(uNoise, p * 1.9 + .2).a) * smoothstep(.35, .6, d);
       // e, k: the fine grain, seen near the eye; farther off the picture's smaller copies even it out
  float road = smoothstep(.42, .60, m.r + (c - .5) * .30 + (b - .5) * .34);
  float sand = smoothstep(.95, .30, y + (b - .5) * .7 + (c - .5) * .25);
  float rock = smoothstep(.80, .66, up + (c - .5) * .16);
  g = mix(g, uEarth * (.66 + .16 * b + .12 * c + .12 * d + .34 * e) + vec3(.10, .09, .075) * peb, road * (1. - uWhite * .55));
  g = mix(g, uSand * (.68 + .12 * b + .12 * c + .08 * d + .16 * e + .12 * k) * mix(.62, 1., smoothstep(.02, .30, y)), sand * (1. - uWhite));
  g = mix(g, uRock * (.62 + .7 * b) * (.8 + .4 * c), rock);
  g *= 1. + uWhite * (e * .6 + k * .4 - .5) * .10;
  bare = max(max(road, sand), rock); return g * (1. - .25 * uWet);
}`;

/**
 * Lines of ours in a material of Three.js. vert: after the place in the model is known (`transformed`, `at`: in the world, change either before it is used); frag: after the colour is known
 * (`diffuseColor`, `vAt`: in the world); normal: after the way it faces is known (`normal`, in the eye's own measure); lit: after the light (`outgoingLight`). Head: uniforms, attributes, functions.
 * All get the mist. key: a name of its own for each different set of lines.
 */
export function paint(mat, { key, vertHead = '', vert = '', world = '', fragHead = '', frag = '', normal = '', lit = '', uniforms = {}, mist = true } = {}) {
  mat.userData.u = uniforms;
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt; uniform float uTime, uGust; uniform vec2 uWind;
        uniform vec4 uHero;\n${vertHead}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${vert}`)
      .replace('#include <project_vertex>', `vec4 at = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nat = instanceMatrix * at;\n#endif\nat = modelMatrix * at;\n${world}\nvAt = at.xyz;
          vec4 mvPosition = viewMatrix * at; gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <worldpos_vertex>', '#if defined(USE_SHADOWMAP) || defined(USE_ENVMAP)\nvec4 worldPosition = at;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAt;\n${SKY}\n${NOISE}\n${fragHead}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${frag}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <opaque_fragment>', `${lit}\n${mist ? 'outgoingLight = mistOn(outgoingLight, vAt);' : ''}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', '');
  };
  mat.customProgramCacheKey = () => key;
  return mat;
}

/* ---- the hour ---- */
const A = new THREE.Color(), B = new THREE.Color(), P = new THREE.Color();
// where the sun stands, degrees from north by the east: in the morning and evening before him to the side, so the light comes through the leaves
const AZ = [[0, 0], [5, 35], [8, 72], [12, 180], [16, 283], [19, 322], [20.5, 336], [24, 360]];
const along = (T, h) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] <= h) i++; return [T[i], T[i + 1], clamp((h - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)]; };
/** Lays the hour's light into U and gives what the lamps need: { dir, colour, power, sky, bounce, ambient, night, high, low, dull }. */
export function light(W, hour, weather) {
  const [a, b, u] = along(HOURS, hour), at = (i) => lerp(a[i], b[i], u), [c, d, v] = along(AZ, hour), dull = weather === 'clear' ? 0 : weather === 'cloudy' ? 0.45 : 0.7;
  const high = at(1), night = at(6), az = lerp(c[1], d[1], v) * Math.PI / 180, up = high * Math.PI / 180, sky = at(5);
  const sun = new THREE.Vector3(Math.sin(az) * Math.cos(up), Math.sin(up), -Math.cos(az) * Math.cos(up)).normalize();
  const colour = new THREE.Color(W.sun).lerp(A.set(a[4]).lerp(B.set(b[4]), u), at(3) * 0.85), low = smooth(26, 2, high) * (1 - night);
  U.uSun.value.copy(sun); U.uNight.value = night;
  U.uTop.value.set(W.skyTop).multiplyScalar(lerp(1, 0.055, night) * (0.72 + 0.28 * sky))
    .lerp(P.set('#8d99a6').multiplyScalar(lerp(0.8, 0.05, night)), dull * 0.8).lerp(P.set('#101b3a'), night * 0.7);
  U.uLow.value.set(W.skyLow).multiplyScalar(lerp(1, 0.07, night)).lerp(P.set('#ffd2a0').multiplyScalar(0.92), low * 0.42)
    .lerp(P.set('#b4bcc4').multiplyScalar(lerp(0.9, 0.07, night)), dull * 0.7).lerp(P.set('#26365c'), night * 0.75);
  U.uGlow.value.set(W.sun).lerp(P.set('#ff8b45'), low).multiplyScalar((0.32 + low) * (1 - night) * (1 - dull * 0.85));
  U.uMistD.value = 1 / W.mist * (1 + dull * 0.9) * (1 + low * 0.25);
  U.uWet.value = weather === 'rain' ? 1 : 0; U.uWhite.value = W.white ? 1 : 0;
  const moon = smooth(-1, -8, high), dir = moon > 0 ? new THREE.Vector3(0.42, 0.62, -0.5).normalize() : sun,
    power = moon > 0 ? 0.85 * moon * (1 - dull * 0.6) : at(2) * (1 - dull * 0.72);
  if (moon > 0) colour.set('#a9c0ff');
  U.uSunCol.value.copy(colour).multiplyScalar(power / 3);
  const ambient = new THREE.Color(W.shade).lerp(P.set(W.skyLow), 0.25).lerp(P.set('#c6cdd6'), dull * 0.6).lerp(P.set('#5f7fd0'), night * 0.7);
  U.uAmb.value.copy(ambient).multiplyScalar(sky);
  return {
    dir, colour, power, sky: ambient, bounce: new THREE.Color(W.bounce).lerp(P.set('#2a3550'), night * 0.8), ambient: sky * (2.25 + dull * 0.9), night, high,
    low, dull
  };
}

/** Clouds of chance, 256 by 256, without a seam: r soft, g rough, b rough and moved by (37, 17) (two of them make a third measure: src/view/sky.js), a fine. */
export function noiseTexture() {
  const n = 256, d = new Uint8Array(n * n * 4), r = new Float32Array(n * n); let a = 1234567;
  for (let i = 0; i < n * n; i++) { a = (Math.imul(a, 1103515245) + 12345) & 0x7fffffff; r[i] = ((a >> 8) & 0xffff) / 65535; }
  const soft = (step) => {
    const o = new Float32Array(n * n), m = n / step, q = (i, j) => r[(j % m) * step * n + (i % m) * step + step * 3 % 7];
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = Math.floor(x / step), j = Math.floor(y / step), s = x / step - i, t = y / step - j, f = s * s * (3 - 2 * s), g = t * t * (3 - 2 * t);
        o[y * n + x] = lerp(lerp(q(i, j), q(i + 1, j), f), lerp(q(i, j + 1), q(i + 1, j + 1), f), g);
      }
    return o;
  };
  const s2 = soft(2), s4 = soft(4), s8 = soft(8), s16 = soft(16), s32 = soft(32);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x, k = ((y + 17) % n) * n + (x + 37) % n;
    d[i * 4] = 255 * (s32[i] * 0.42 + s16[i] * 0.28 + s8[i] * 0.16 + s4[i] * 0.09 + s2[i] * 0.05); d[i * 4 + 1] = 255 * r[i]; d[i * 4 + 2] = 255 * r[k];
    d[i * 4 + 3] = 255 * (s4[i] * 0.5 + s2[i] * 0.3 + r[i] * 0.2);
  }
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
