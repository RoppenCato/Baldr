// The sky: its colours by the hour, sun, moon, stars, and clouds with a body, lit from where the sun stands. The clouds are marched through once in small squares and kept as a
// picture of the whole dome (Dome), so they cost a phone next to nothing while one plays; as the sun moves the next picture is made a square at a time and faded into.
import * as THREE from 'three';
import { NOISE, SKY, U } from './shade.js';

const QUAD = new THREE.PlaneGeometry(2, 2), FLAT = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const TILES = 8;

/* The dome as a disc: the zenith in the middle, the horizon on the rim. The clouds lie between 1 and 1.95 (kilometres, say) over a flat land. */
const CLOUDS = /* glsl */`
precision highp float; varying vec2 v; uniform sampler2D uNoise; uniform vec3 uSun; uniform float uSeed, uCover;
float n3(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
vec2 q = (i.xy + vec2(37., 17.) * i.z) + f.xy, r = textureLod(uNoise, (q + .5) / 256., 0.).bg; return mix(r.y, r.x, f.z); }
float puff(vec3 p) { float s = 0., a = .5; for (int k = 0; k < 5; k++) { s += a * n3(p); p = p * 2.03 + 3.1; a *= .5; } return s; }
float cloud(vec3 p, float fine) {
  float h = (p.y - 1.) / .95; if (h < 0. || h > 1.) return 0.;
  float w = n3(vec3(p.xz * .85, uSeed)) * .56 + n3(vec3(p.xz * 2.1 + 7., uSeed)) * .30 + n3(vec3(p.xz * 5.3 + 3., uSeed)) * .14; w = smoothstep(1. - uCover, 1.30 - uCover, w);
  float top = .18 + .82 * w, body = w * smoothstep(0., .07, h) * smoothstep(top, top * .35, h); if (body <= 0.) return 0.;
  float e = fine > .5 ? puff(p * 5.6 + uSeed) : .47; return clamp((body * 1.45 - (1. - e) * 1.30 * mix(.70, 1.10, h)) * 1.5, 0., 1.);
}
void main() {
  float r = length(v); if (r > 1.02) { gl_FragColor = vec4(0.); return; } r = min(r, .9995);
  float y = (1. - r * r) / (1. + r * r); vec3 d = normalize(vec3(v.x * (1. + y), max(y, .004) + .035, v.y * (1. + y)));
  float a = min(1. / d.y, 24.), b = min(1.95 / d.y, 28.), s = (b - a) / 44., t = a + s * fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453), clear = 1.;
  vec2 lit = vec2(0.);
  vec3 sun = normalize(vec3(uSun.x, max(uSun.y, .10), uSun.z)); float ahead = mix(.55, 1.6, pow(max(dot(d, sun), 0.), 5.));
  for (int i = 0; i < 44; i++) {
    vec3 p = d * t; float q = cloud(p, 1.);
    if (q > .004) {
      float sh = 0.; for (int j = 1; j <= 5; j++) { float w = float(j); sh += cloud(p + sun * w * w * .028, j < 4 ? 1. : 0.) * (2. * w - 1.) * .028; }
      float body = 1. - exp(-q * s * 15.), light = exp(-sh * 9.) * .85 + exp(-sh * 2.2) * .28, h = clamp((p.y - 1.) / .9, 0., 1.);
      lit += clear * body * vec2(light * ahead, .45 + .55 * h); clear *= 1. - body; if (clear < .02) break;
    }
    t += s;
  }
  float k = 1. - clear; gl_FragColor = vec4(lit / max(k, .001), 0., k * smoothstep(23., 11., a));
}`;

export class Dome {
  constructor(gl, size, { cover = 0.52, seed = 3 } = {}) {
    const T = () => new THREE.WebGLRenderTarget(size, size, { depthBuffer: false, type: THREE.HalfFloatType, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter });
    this.gl = gl; this.size = size; this.T = [T(), T(), T()]; this.at = 0; this.tile = 0; this.first = true; this.wait = 0; this.mix = { value: 1 };
    this.a = { value: null }; this.b = { value: null };
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uNoise: U.uNoise, uSun: { value: new THREE.Vector3() }, uSeed: { value: seed * 1.7 }, uCover: { value: cover } },
      vertexShader: 'varying vec2 v; void main() { v = position.xy; gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: CLOUDS, depthTest: false,
      depthWrite: false
    });
    const quad = new THREE.Mesh(QUAD, this.mat); quad.frustumCulled = false; this.scene = new THREE.Scene(); this.scene.add(quad);
  }
  /** Draws n squares of the next picture. True when a picture was finished. */
  draw(n) {
    const gl = this.gl, S = this.size / TILES, was = gl.getRenderTarget(), T = this.T[this.at], auto = gl.autoClear;
    if (this.tile === 0) this.mat.uniforms.uSun.value.copy(U.uSun.value);
    gl.autoClear = false; T.scissorTest = true;
    for (; n > 0 && this.tile < TILES * TILES; n--, this.tile++) {
      T.scissor.set((this.tile % TILES) * S, Math.floor(this.tile / TILES) * S, S, S); gl.setRenderTarget(T); gl.render(this.scene, FLAT);
    }
    gl.setRenderTarget(was); gl.autoClear = auto;
    if (this.tile < TILES * TILES) return false;
    this.a.value = this.first ? T.texture : this.b.value; this.b.value = T.texture; this.mix.value = this.first ? 1 : 0; this.first = false; this.tile = 0;
    this.at = (this.at + 1) % 3; return true;
  }
  /** Every frame: fades to the newest picture, and begins another when the sun has gone on. */
  tick(dt, live) {
    if (this.first) return; this.mix.value = Math.min(1, this.mix.value + dt / 5); this.wait -= dt;
    if (!live || this.mix.value < 1 || (this.tile === 0 && this.mat.uniforms.uSun.value.angleTo(U.uSun.value) < 0.05)) return;
    if (this.wait <= 0) { this.draw(1); this.wait = 0.05; }
  }
}

export function makeSky(dome) {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { ...U, uA: dome.a, uB: dome.b, uMix: dome.mix, uDull: { value: 0 } },
    vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * viewMatrix * vec4(position + cameraPosition, 1.); ' + 'gl_Position = p.xyww; }',
    fragmentShader: /* glsl */`varying vec3 d; ${SKY} ${NOISE} uniform sampler2D uA, uB; uniform float uMix, uDull;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      void main() {
        vec3 q = normalize(d), c = skyAt(q); float s = max(dot(q, uSun), 0.), up = smoothstep(-.02, .06, q.y);
        c += uSunCol * (smoothstep(.99965, .99985, s) * 14. + pow(s, 900.) * 1.2) * step(0., uSun.y + .03) * (1. - uDull);
        if (uNight > .02) {
          vec2 g = q.xz / (1. + q.y) * 150., i = floor(g), f = fract(g) - .5 - (vec2(hash(i + 3.), hash(i + 7.)) - .5) * .7; float h = hash(i);
          c += uNight * uNight * step(.90, h) * smoothstep(.10 * (h - .87) * 9., 0., length(f)) * vec3(.85, .92, 1.) * up * (.65 + .35 * sin(uTime * 2.3 + h * 90.)) * 1.3;
          float k = dot(q, normalize(vec3(.42, .62, -.5)));
          c += uNight * (smoothstep(.99935, .99955, k) * vec3(.95, .96, 1.) * (.72 + .28 * n1(q.xy * 14.)) + pow(max(k, 0.), 260.) * .22 * vec3(.6, .7, 1.));
        }
        vec2 w = q.xz / (1. + max(q.y, 0.)); float a = uTime * .0011; w = mat2(cos(a), -sin(a), sin(a), cos(a)) * w;
        vec4 o = mix(texture2D(uA, w * .5 + .5), texture2D(uB, w * .5 + .5), smoothstep(0., 1., uMix));
        vec3 warm = uSunCol * o.r * 1.18, cool = mix(uAmb, uLow, .55) * o.g * .92; c = mix(c, warm + cool * mix(1., .75, uNight), o.a * up * .97);
        c = mix(c, skyAt(normalize(vec3(q.x, .02, q.z))), smoothstep(.13, -.01, q.y) * .92);
        gl_FragColor = vec4(c, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        gl_FragColor.rgb += (hash(gl_FragCoord.xy) - .5) / 255.;
      }`,
  });
  const m = new THREE.Mesh(new THREE.IcosahedronGeometry(100, 4), mat); m.frustumCulled = false; m.renderOrder = 5; m.name = 'sky'; m.matrixAutoUpdate = false; return m;
}
