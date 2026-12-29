// What happens is seen: the sweep of a weapon, sparks, dust, drops of blood where a blade goes in, rings, splashes, what flies, what lies to be taken, rain, snow and motes, and the
// soft shadow under every foot. It reads G.events and changes nothing. No flash over the picture and no shake, ever (Robin). All grains are one draw call and cost nothing between births:
// a grain is born with its place, its speed and its time, and the card does the rest.
import * as THREE from 'three';
import { TAU, clamp, lerp, smooth } from '../rules/maths.js';
import { U } from './shade.js';
import { glowing, makeArrow } from './arms.js';
import { ACT_COLOURS } from '../data/look.js';
import { Banner } from './props.js';

const QUAD = new THREE.PlaneGeometry(1, 1);
const over = {
  transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor,
  blendDst: THREE.OneMinusSrcAlphaFactor
};

/* ---- grains ---- kinds: 0 soft, 1 a spark drawn long along its way, 2 a ring lying on the ground, 3 a drop, 4 a star that faces the eye. glow: 0 covers, 1 adds light. */
const MANY = 900;
class Grains {
  constructor() {
    const g = this.g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', QUAD.attributes.position); g.setIndex(QUAD.index); this.a = {};
    for (const [n, k] of [['aAt', 4], ['aWay', 4], ['aInk', 4], ['aMore', 4]]) {
      this.a[n] = new THREE.InstancedBufferAttribute(new Float32Array(MANY * k), k).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, this.a[n]);
    }
    for (let i = 0; i < MANY; i++) this.a.aAt.setW(i, -99); g.instanceCount = MANY; this.n = 0; this.from = MANY; this.to = 0;
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      ...over, uniforms: { uTime: U.uTime, uAmb: U.uAmb, uSunCol: U.uSunCol },
      vertexShader: /* glsl */`attribute vec4 aAt, aWay, aInk, aMore; uniform float uTime; varying vec4 vInk; varying vec3 vQ; varying float vU, vGlow;
        void main() { float t = uTime - aAt.w, life = aWay.w, u = t / life; vInk = aInk; vU = u; vGlow = aMore.w; float kind = floor(aMore.x + .5);
        vQ = vec3(position.xy * 2., kind);
          if (u < 0. || u > 1.) { gl_Position = vec4(0., 0., 9., 1.); return; }
          float drag = kind == 0. ? 3.2 : kind == 1. ? 4. : 0.; float s = drag > 0. ? (1. - exp(-drag * t)) / drag : t;
          vec3 at = aAt.xyz + aWay.xyz * s + vec3(0., aMore.z * .5 * t * t, 0.); float size = aMore.y;
          if (kind == 2.) { size *= .25 + .75 * sqrt(u); vec3 p = at + vec3(position.x, 0., position.y) * size * 2.;
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); return; }
          vec4 v = viewMatrix * vec4(at, 1.); vec2 q = position.xy;
          if (kind == 0.) size *= .55 + .9 * sqrt(u); if (kind == 4.) size *= .35 + .65 * sqrt(u);
          if (kind == 1. || kind == 3.) { vec3 w = (viewMatrix * vec4(aWay.xyz * (drag > 0. ? exp(-drag * t) : 1.) + vec3(0., aMore.z * t, 0.), 0.)).xyz;
          float l = length(w.xy) + 1e-4; vec2 d = w.xy / l; float lng = kind == 1. ? size * (1.5 + min(l * .9, 9.)) : size * (1. + min(l * .16, 1.4));
          q = d * q.x * lng + vec2(-d.y, d.x) * q.y * size; } else q *= size;
          v.xy += q; gl_Position = projectionMatrix * v; }`,
      fragmentShader: /* glsl */`uniform vec3 uAmb, uSunCol; varying vec4 vInk; varying vec3 vQ; varying float vU, vGlow;
        void main() { float r = length(vQ.xy), a; if (vQ.z < .5) a = exp(-r * r * 3.2) * smoothstep(1., .75, r) * (1. - vU) * smoothstep(0., .08, vU);
        else if (vQ.z < 1.5) a = exp(-vQ.y * vQ.y * 5.) * smoothstep(1., .2, abs(vQ.x)) * (1. - vU * vU);
        else if (vQ.z < 2.5) a = smoothstep(.22, 0., abs(r - .82)) * (1. - vU) * (1. - vU);
        else if (vQ.z < 3.5) a = smoothstep(1., .7, r) * smoothstep(1., .8, vU);
          else { float an = atan(vQ.y, vQ.x), st = pow(abs(cos(an * 2. + .5)), 14.) * .9 + pow(abs(cos(an * 3. + 1.7)), 30.) * .6;
          a = (exp(-r * r * 26.) * 1.4 + st * exp(-r * 4.2)) * smoothstep(1., .6, r) * (1. - vU) * (1. - vU); }
          a *= vInk.a; if (a < .004) discard;
          vec3 c = vInk.rgb * mix(min(uAmb * .9 + uSunCol * .55, vec3(1.3)), vec3(1.), max(vGlow, step(1.5, vQ.z) * step(vQ.z, 2.5) * .5));
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
          gl_FragColor.rgb *= a; gl_FragColor.a = a * (1. - vGlow); }`,
    })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 8;
  }
  add(kind, at, way, { size = 0.1, life = 0.5, fall = 0, ink = [1, 1, 1], a = 1, glow = 0, wait = 0 } = {}) {
    const i = this.n; this.n = (i + 1) % MANY; const A = this.a; A.aAt.setXYZW(i, at[0], at[1], at[2], U.uTime.value + wait);
    A.aWay.setXYZW(i, way[0], way[1], way[2], life); A.aInk.setXYZW(i, ink[0], ink[1], ink[2], a); A.aMore.setXYZW(i, kind, size, -fall, glow);
    this.from = Math.min(this.from, i); this.to = Math.max(this.to, i + 1);
  }
  send() {
    if (this.to <= this.from) return;
    for (const n in this.a) { const b = this.a[n]; b.clearUpdateRanges(); b.addUpdateRange(this.from * 4, (this.to - this.from) * 4); b.needsUpdate = true; }
    this.from = MANY; this.to = 0;
  }
}

/* ---- the sweep a weapon leaves in the air: its last places, drawn as one smooth band that is gone in 0.13 s ---- */
const KEPT = 14, FINE = 4, LONG = 0.13;
class Sweep {
  constructor() {
    const n = (KEPT - 1) * FINE + 1, g = this.g = new THREE.BufferGeometry(), i = []; this.p = new Float32Array(n * 6); this.k = new Float32Array(n * 4);
    for (let j = 0; j < n - 1; j++) i.push(j * 2, j * 2 + 1, j * 2 + 3, j * 2, j * 2 + 3, j * 2 + 2);
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('k', new THREE.BufferAttribute(this.k, 2)); g.setIndex(i); this.was = [];
    this.ink = new THREE.Color('#fff');
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...over, side: THREE.DoubleSide, uniforms: { uInk: { value: this.ink }, uA: { value: 0.5 } },
      vertexShader: 'attribute vec2 k; varying vec2 vK; void main() { vK = k; gl_Position = projectionMatrix * viewMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform vec3 uInk; uniform float uA; varying vec2 vK; void main() { float a = pow(clamp(vK.x, 0., 1.), 1.5) * smoothstep(0., .55, vK.y) * (.35 + .65 * smoothstep(.55, 1., vK.y)) * uA; '
        + 'gl_FragColor = vec4(uInk, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb *= a; gl_FragColor.a = a * .55; }' }));
      this.mesh.frustumCulled = false; this.mesh.visible = false; this.mesh.renderOrder = 7;
  }
  tick(t, tip) {
    if (tip) this.was.unshift([t, tip[0].x, tip[0].y, tip[0].z, tip[1].x, tip[1].y, tip[1].z]);
    this.was = this.was.filter((w) => t - w[0] < LONG).slice(0, KEPT); const W = this.was; if (!(this.mesh.visible = W.length > 2)) return;
    const n = (KEPT - 1) * FINE + 1, at = (i) => W[clamp(i, 0, W.length - 1)];
    for (let j = 0; j < n; j++) {
      const f = j / FINE, i = Math.floor(f), u = f - i, a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
      for (let q = 0; q < 6; q++)
        this.p[j * 6 + q] = 0.5 * (2 * b[q + 1] + (c[q + 1] - a[q + 1]) * u + (2 * a[q + 1] - 5 * b[q + 1] + 4 * c[q + 1] - d[q + 1]) * u * u
          + (3 * b[q + 1] - a[q + 1] - 3 * c[q + 1] + d[q + 1]) * u * u * u); const k = 1 - (t - lerp(b[0], c[0], u)) / LONG; this.k.set([k, 0, k, 1], j * 4);
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.k.needsUpdate = true;
  }
}

/* ---- what is in the air all the time: motes by day, glow-worms by night, rain, snow ---- */
function makeAir(weather, q) {
  const wet = weather === 'rain', snow = weather === 'snow', n = Math.round(wet ? q.motes * 7 : snow ? q.motes * 9 : q.motes),
    g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', QUAD.attributes.position); g.setIndex(QUAD.index); g.instanceCount = n;
  const s = new Float32Array(n * 4).map(() => Math.random()); g.setAttribute('aSeed', new THREE.InstancedBufferAttribute(s, 4)); const kind = wet ? 1 : snow ? 2 : 0;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ ...over, side: THREE.DoubleSide, defines: { KIND: kind },
    uniforms: { uTime: U.uTime, uEye: U.uEye, uNight: U.uNight, uWind: U.uWind, uAmb: U.uAmb, uSunCol: U.uSunCol },
    vertexShader: /* glsl */`attribute vec4 aSeed; uniform float uTime, uNight; uniform vec3 uEye; uniform vec2 uWind; varying vec2 vQ; varying float vA;
      void main() { vQ = position.xy * 2.; vec3 box = KIND == 0 ? vec3(26., 7., 26.) : vec3(24., 14., 24.), p = aSeed.xyz * box;
        ${wet ? 'p += vec3(uWind.x * 2., -17. - aSeed.w * 3., uWind.y * 2.) * uTime;' : snow ? 'p += vec3(uWind.x * 1.1 + sin(uTime * .7 + aSeed.w * 40.) * .25, -1.25 - aSeed.w * .7, uWind.y * 1.1) * uTime * 1.;' : 'p += vec3(uWind.x * .35, .03, uWind.y * .35) * uTime + vec3(sin(uTime * .5 + aSeed.w * 50.), sin(uTime * .37 + aSeed.w * 90.) * .6, cos(uTime * .43 + aSeed.w * 70.)) * .5;'}
        vec3 o = uEye - box * .5; p = o + mod(p - o, box); vec4 v = viewMatrix * vec4(p, 1.);
        float d = length(v.xyz), k = ${wet ? '.0075' : snow ? '.022 + .016 * aSeed.w' : 'mix(.011, .020, uNight)'};
        vA = smoothstep(${snow ? '.8, 2.4' : '1., 3.'}, d) * smoothstep(12.5, 8., d);
        ${wet ? 'vec3 w = normalize((viewMatrix * vec4(uWind.x * 2., -18., uWind.y * 2., 0.)).xyz); v.xyz += w * position.y * .85 + normalize(cross(w, v.xyz)) * position.x * k * 2.;' : 'v.xy += position.xy * k * 2. * (1. + .5 * float(KIND == 0) * uNight * 2.);'}
        ${kind ? '' : 'vA *= mix(.55, pow(.5 + .5 * sin(uTime * (1.2 + aSeed.w) + aSeed.w * 77.), 3.), uNight) * step(aSeed.x, mix(1., .35, uNight));'} gl_Position = projectionMatrix * v;
        }`,
    fragmentShader: /* glsl */`uniform vec3 uAmb, uSunCol; uniform float uNight; varying vec2 vQ; varying float vA; void main() {
        float a = ${wet ? 'smoothstep(1., .0, abs(vQ.x)) * smoothstep(1., .3, abs(vQ.y)) * .34' : 'smoothstep(1., .2, length(vQ))'} * vA, glow = ${kind ? '0.' : '.75'};
        if (a < .004) discard;
        vec3 c = ${kind ? 'min(uAmb * 1.2 + uSunCol * .55, vec3(1.15))' : 'mix(uSunCol * .9 + .1, vec3(.75, 1., .35) * 1.6, uNight)'};
        gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb *= a; gl_FragColor.a = a * (1. - glow); }` })); m.frustumCulled = false; m.renderOrder = 9; return m;
}

/* ---- the soft shadow under a foot: all there is on Low, a little darkness where he meets the ground on the others ---- */
const FEET = 26;
class Shades {
  constructor(k) {
    this.mesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, uniforms: { uK: { value: k } },
      vertexShader: 'varying vec2 vQ; void main() { vQ = position.xz; gl_Position = projectionMatrix * viewMatrix * instanceMatrix * vec4(position, 1.); }',
      fragmentShader: 'uniform float uK; varying vec2 vQ; void main() { float r = length(vQ), a = smoothstep(1., .0, r); gl_FragColor = vec4(.03, .05, .06, a * a * uK); }'
    }), FEET);
    this.mesh.frustumCulled = false; this.mesh.renderOrder = 2; this.o = new THREE.Object3D(); this.up = new THREE.Vector3(0, 1, 0);
    this.n = new THREE.Vector3();
  }
  tick(list, L) {
    let i = 0;
    for (const [p, r, long, yaw] of list) {
      if (i >= FEET) break; const e = 0.4, h = L.floor(p[0], p[2], p[1] + 0.2);
      this.n.set(L.ground(p[0] - e, p[2]) - L.ground(p[0] + e, p[2]), 2 * e, L.ground(p[0], p[2] - e) - L.ground(p[0], p[2] + e)).normalize();
      this.o.position.set(p[0], Math.max(h, 0) + 0.035, p[2]); this.o.quaternion.setFromUnitVectors(this.up, this.n); this.o.rotateY(yaw);
      const k = clamp(1 - (p[1] - h) / 2.2, 0.15, 1); this.o.scale.set(r * k, 1, r * long * k); this.o.updateMatrix();
      this.mesh.setMatrixAt(i++, this.o.matrix);
    }
    this.mesh.count = i; this.mesh.instanceMatrix.needsUpdate = true;
  }
}

const rnd = (a, b) => a + Math.random() * (b - a), hue = (c) => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };
export class Fx {
  constructor(spec, q, L) {
    this.group = new THREE.Group(); this.q = q; this.spec = spec; this.L = L; this.k = { high: 1, medium: 0.75, low: 0.5 }[q.name]; const C = ACT_COLOURS;
    this.dust = hue(spec.world.W.ground ? C.dust[spec.world.kind] || C.dust.meadow : C.dust.meadow); this.steel = hue(C.spark); this.magic = hue(C.magic);
    this.blood = hue(C.blood); this.tint = spec.goal.tint || C.find;
    this.grains = new Grains(); this.sweeps = new Map(); this.air = makeAir(spec.world.weather, q); this.shades = new Shades(q.shadows ? 0.30 : 0.62);
    this.group.add(this.grains.mesh, this.air, this.shades.mesh);
    this.shots = new Map(); this.lies = new Map(); this.steps = 0; this.ripple = 0;
    // one of each thing that turns up later, unseen, drawn once while the land is made: nothing is new to the card in the middle of a fight
    this.group.add(this.spare = new THREE.Group()); this.spare.add(makeFood(), makeFind(this.tint), makeFlying(), makeBolt(C.magic)); this.spare.visible = false;
    if (spec.goal.kind === 'reach') this.group.add(this.beam = makeBeam(this.tint));
  }
  many(n, f) { for (let i = 0; i < Math.max(1, Math.round(n * this.k)); i++) f(i); }
  puff(at, n, { v = 1.2, size = 0.22, a = 0.5, ink = this.dust, life = 0.7, up = 0.7, way = null } = {}) {
    this.many(n, () => {
      const w = way === null ? rnd(0, TAU) : way + rnd(-0.7, 0.7), s = v * rnd(0.4, 1);
      this.grains.add(0, [at[0] + rnd(-0.1, 0.1), at[1] + 0.05, at[2] + rnd(-0.1, 0.1)], [Math.sin(w) * s, up * rnd(0.3, 1), Math.cos(w) * s],
        { size: size * rnd(0.7, 1.3) * 2, life: life * rnd(0.7, 1.2), fall: -0.2, ink, a });
    });
  }
  sparks(at, n, ink, { v = 5, way = null, life = 0.32, size = 0.016 } = {}) {
    this.many(n, () => {
      const a = way === null ? rnd(0, TAU) : way + rnd(-1.1, 1.1), s = v * rnd(0.35, 1), e = rnd(-0.3, 1.1);
      this.grains.add(1, at, [Math.sin(a) * Math.cos(e) * s, Math.sin(e) * s, Math.cos(a) * Math.cos(e) * s],
        { size: size * rnd(0.7, 1.4), life: life * rnd(0.6, 1.2), fall: 9, ink, glow: 1 });
    });
  }
  drops(at, n, ink, way, v = 2.6) {
    this.many(n, () => {
      const a = way + rnd(-0.6, 0.6), s = v * rnd(0.3, 1);
      this.grains.add(3, at, [Math.sin(a) * s, rnd(0.2, 2.2), Math.cos(a) * s], { size: rnd(0.022, 0.055), life: rnd(0.35, 0.6), fall: 11, ink, a: 0.95 });
    });
  }
  ring(at, size, ink, { life = 0.5, a = 0.8, glow = 0.6 } = {}) { this.grains.add(2, [at[0], at[1] + 0.06, at[2]], [0, 0, 0], { size, life, ink, a, glow }); }

  /** What happened since the last picture. */
  see(events, G) {
    const g = this.grains, foe = (e) => G.foes.find((f) => f.id === e.who), foot = (at) => [at[0], Math.max(0, this.L.ground(at[0], at[2])), at[2]];
    for (const e of events) {
      if (e.k === 'hit') {
        const f = foe(e), jelly = f?.B.figure === 'blob', k = e.big ? 1.6 : 1;
        g.add(4, e.at, [0, 0, 0], { size: 0.95 * k, life: 0.15, ink: [1, 0.96, 0.86], a: 0.9, glow: 1 });
        this.drops(e.at, (jelly ? 14 : 8) * k, jelly ? hue(f.tint || '#5fc27a') : this.blood, e.way, jelly ? 3.4 : 2.6);
        this.sparks(e.at, 5 * k, [1, 0.9, 0.7], { way: e.way, v: 4.5, life: 0.2 }); if (e.big) this.puff(foot(e.at), 6);
      }
      else if (e.k === 'parry') {
        g.add(4, e.at, [0, 0, 0], { size: 1.9, life: 0.24, ink: [1, 0.9, 0.6], glow: 1 }); this.sparks(e.at, 26, this.steel, { v: 8, life: 0.45, size: 0.02 });
        g.add(0, e.at, [0, 0, 0], { size: 1.6, life: 0.25, ink: [1, 0.8, 0.45], a: 0.5, glow: 1 });
      }
      else if (e.k === 'block') {
        g.add(4, e.at, [0, 0, 0], { size: 0.8, life: 0.13, ink: [1, 0.95, 0.85], a: 0.7, glow: 1 }); this.sparks(e.at, 7, this.steel, { v: 4, life: 0.25 });
      }
      else if (e.k === 'ouch') {
        this.drops(e.at, 7, this.blood, e.way, 2.2); if (!e.shot) g.add(4, e.at, [0, 0, 0], { size: 0.8, life: 0.14, ink: [1, 0.85, 0.75], a: 0.8, glow: 1 });
      }
      else if (e.k === 'fell') this.puff(foot(e.at), 9, { v: 1.6, size: 0.3 });
      else if (e.k === 'burst') {
        this.ring(e.at, e.r, this.magic, { life: 0.55, a: 1, glow: 1 }); this.ring(e.at, e.r * 0.6, [1, 1, 1], { life: 0.4, a: 0.6, glow: 1 });
        this.sparks([e.at[0], e.at[1] + 0.2, e.at[2]], 26, this.magic, { v: 7, life: 0.5 }); this.puff(e.at, 12, { v: 3, size: 0.32 });
      }
      else if (e.k === 'fizz') { this.sparks(e.at, 12, this.magic, { v: 4 }); g.add(4, e.at, [0, 0, 0], { size: 0.9, life: 0.2, ink: this.magic, glow: 1 }); }
      else if (e.k === 'thud') {
        this.sparks(e.at, e.what === 'stone' || e.what === 'tower' ? 9 : 0, this.steel, { v: 3.6 });
        this.drops(e.at, e.what === 'stone' ? 0 : 6, [0.42, 0.28, 0.15], G.hero.yaw + Math.PI, 2); this.puff(e.at, 3, { size: 0.15 });
      }
      else if (e.k === 'struck') { this.drops(e.at, 9, [0.50, 0.36, 0.20], e.way, 2.6); this.puff(e.at, 3, { size: 0.15 }); this.banner?.struck(e.way, 1.3); }
      else if (e.k === 'broken') { this.drops(e.at, 24, [0.50, 0.36, 0.20], e.way, 3.6); this.puff(foot(e.at), 14, { v: 2, size: 0.34 }); this.banner?.struck(e.way, 1.6); }
      else if (e.k === 'stick') this.puff(e.at, 3, { v: 0.6, size: 0.10 });
      else if (e.k === 'dodge') this.puff(foot(e.at), 7, { v: 1.8, size: 0.22, a: 0.42 });
      else if (e.k === 'jump') this.puff(foot(e.at), 4, { v: 1, size: 0.16, a: 0.36 });
      else if (e.k === 'land') {
        if (e.wet) this.splash(e.at, 0.6 + e.hard); else if (e.hard > 0.3) this.puff(foot(e.at), 4 + 8 * e.hard, { v: 1 + 1.6 * e.hard, size: 0.22, a: 0.42 });
      }
      else if (e.k === 'splash') this.splash(e.at, 1.4);
      else if (e.k === 'mend')
        this.many(9, () => g.add(0, [e.at[0] + rnd(-0.3, 0.3), e.at[1] + rnd(0.2, 1), e.at[2] + rnd(-0.3, 0.3)], [0, rnd(0.6, 1.3), 0],
          { size: 0.10, life: 0.8, ink: [0.65, 1, 0.45], glow: 0.9 }));
      else if (e.k === 'take') {
        const c = hue(this.tint), p = [e.at[0], e.at[1] + 0.9, e.at[2]]; g.add(4, p, [0, 0, 0], { size: 1.6, life: 0.3, ink: c, glow: 1 });
        this.sparks(p, 18, c, { v: 3.4, life: 0.6 }); this.ring(e.at, 1.2, c);
      }
      else if (e.k === 'warn' && e.who !== undefined) {
        const f = foe(e);
        if (f && typeof f.B.figure !== 'string')
          g.add(4, [f.p[0], f.p[1] + f.tall * 1.02, f.p[2]], [0, 0, 0], { size: 0.42, life: 0.35, ink: [1, 0.72, 0.3], glow: 1 });
      }
    }
  }
  splash(at, k) {
    this.many(16 * k, () => {
      const a = rnd(0, TAU), s = rnd(0.6, 2.2) * k;
      this.grains.add(3, [at[0], 0.03, at[2]], [Math.sin(a) * s, rnd(1, 3) * k, Math.cos(a) * s],
        { size: rnd(0.025, 0.055), life: rnd(0.35, 0.65), fall: 10, ink: [0.85, 0.95, 1], a: 0.8 });
    });
    for (let i = 0; i < 3; i++)
      this.grains.add(2, [at[0], 0.03, at[2]], [0, 0, 0],
        { size: (0.7 + i * 0.45) * k, life: 0.9 + i * 0.3, ink: [0.9, 0.97, 1], a: 0.5, glow: 0.3, wait: i * 0.12 });
  }

  tick(dt, G, cast, a, eye) {
    const h = G.hero, t = U.uTime.value, L = this.L, moves = G.hold <= 0;
    // ---- the weapon's way through the air ----
    const all = [[-1, cast.hero, h.act], ...[...cast.foes].map(([id, A]) => [id, A, null])];
    for (const [id, A, act] of all) {
      if (!A.tip && !this.sweeps.has(id)) continue; let s = this.sweeps.get(id);
      if (!s) { if (this.sweeps.size > 5) continue; s = new Sweep(); this.sweeps.set(id, s); this.group.add(s.mesh); }
      s.mesh.material.uniforms.uA.value = act && act.kind !== 'cut' ? 0.62 : 0.40; if (moves) s.tick(t, A.tip);
    }
    for (const [id, s] of this.sweeps) if (id !== -1 && !cast.foes.has(id)) { s.mesh.removeFromParent(); s.g.dispose(); s.mesh.material.dispose(); this.sweeps.delete(id); }
    // ---- his feet: dust at a sprint, rings in the water ----
    const pace = Math.hypot(h.v[0], h.v[2]), depth = L.depth(h.p[0], h.p[2]); this.steps -= dt; this.ripple -= dt;
    if (h.sprints && h.ground && depth < 0 && this.steps < 0) {
      this.steps = 0.17; this.puff([cast.at[0], cast.at[1], cast.at[2]], 2, { v: 0.5, size: 0.17, a: 0.30, up: 0.5 });
    }
    if (depth > 0.05 && (pace > 0.4 || h.swims) && this.ripple < 0) {
      this.ripple = pace > 0.4 ? 0.22 : 0.8; this.ring([cast.at[0], -0.02, cast.at[2]], h.swims ? 1.1 : 0.7, [0.92, 0.98, 1], { life: 1.0, a: 0.4, glow: 0.3 });
    }
    // ---- the shadow under them ----
    const feet = [[cast.at, h.dead ? 0.75 : 0.46, 1, h.yaw]];
    for (const f of G.foes)
      if (Math.hypot(f.p[0] - eye.x, f.p[2] - eye.z) < 60) {
        const beast = typeof f.B.figure === 'string' && f.B.figure !== 'blob', q = [lerp(f.q[0], f.p[0], a), lerp(f.q[1], f.p[1], a), lerp(f.q[2], f.p[2], a)];
        feet.push([q, (f.dead ? 0.7 : f.wide * 1.35) * (f.dead > 7 ? clamp(1 - (f.dead - 7), 0, 1) : 1), beast ? 1.7 : 1, f.yaw]);
      }
    this.shades.tick(feet, L);
    // ---- what flies ----
    const gone = new Set(this.shots.keys());
    for (const s of G.shots) {
      gone.delete(s.id); let m = this.shots.get(s.id);
      if (!m) { m = s.look === 'bolt' ? makeBolt(ACT_COLOURS.magic) : makeFlying(); this.shots.set(s.id, m); this.group.add(m); }
      const p = [0, 1, 2].map((i) => lerp(s.q[i], s.p[i], a)); m.position.set(...p);
      if (s.look === 'bolt') {
        if (moves) {
          m.children[1].rotation.z += dt * 5;
          if (Math.random() < 0.8 * this.k)
            this.grains.add(0, [p[0] + rnd(-0.06, 0.06), p[1] + rnd(-0.06, 0.06), p[2] + rnd(-0.06, 0.06)], [rnd(-0.3, 0.3), rnd(-0.1, 0.5), rnd(-0.3, 0.3)],
              { size: 0.17, life: 0.42, ink: this.magic, a: 0.7, glow: 1 });
        }
        m.children[1].quaternion.copy(eye.q);
      } else { m.quaternion.setFromUnitVectors(UP, V.set(...s.v).normalize()); m.children[0].visible = s.stuck === undefined; }
    }
    for (const id of gone) { this.shots.get(id).removeFromParent(); this.shots.delete(id); }
    // ---- what lies there to be taken ----
    const rest = new Set(this.lies.keys());
    for (const [list, make] of [[G.finds.filter((f) => !f.got), () => makeFind(this.tint)], [G.drops, makeFood]])
      for (const o of list) {
        rest.delete(o.id); let m = this.lies.get(o.id); if (!m) { m = make(); this.lies.set(o.id, m); this.group.add(m); } const up = m.userData.up;
        m.position.set(o.p[0], o.p[1] + up + Math.sin(t * 1.7 + o.id) * 0.05, o.p[2]); m.children[0].rotation.y = t * 1.1 + o.id;
        m.children[1].quaternion.copy(eye.q); m.visible = Math.hypot(o.p[0] - eye.x, o.p[2] - eye.z) < 130;
      }
    for (const id of rest) { this.lies.get(id).removeFromParent(); this.lies.delete(id); }
    if (G.thing && !G.thing.own) {
      if (!this.banner) { this.banner = new Banner(L, G.thing, this.spec.goal.tint, this.q); this.group.add(this.banner.group); } this.banner.tick(dt, G.thing);
    }
    if (this.beam) {
      const P = G.goal.place; this.beam.visible = !!P && G.goal.state === 'on';
      if (P) {
        this.beam.position.set(P.x, L.ground(P.x, P.z), P.z); this.beam.material.uniforms.uA.value = 0.5 * smooth(6, 40, Math.hypot(P.x - eye.x, P.z - eye.z));
        this.beam.rotation.y = Math.atan2(eye.x - P.x, eye.z - P.z);
      }
    }
    this.grains.send();
  }
  drop() {
    this.group.removeFromParent();
    this.group.traverse((o) => {
      if (o.geometry && o.geometry !== QUAD && !o.userData.shared) o.geometry.dispose?.(); if (o.material && !o.userData.shared) o.material.dispose?.();
    });
  }
}

/* ---- the things themselves ---- */
const UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(); let halo = null;
const haloPicture = () => {
  if (halo) return halo; const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.25, 'rgba(255,255,255,.42)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (halo = new THREE.CanvasTexture(c));
};
const shine = (colour, size, k = 0.8) => {
  const m = new THREE.Mesh(QUAD, new THREE.MeshBasicMaterial({
    map: haloPicture(), color: new THREE.Color(colour).multiplyScalar(k), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false
  }));
  m.scale.setScalar(size); m.renderOrder = 8; return m;
};
const keep = (m) => { m.traverse((o) => { o.userData.shared = true; }); return m; };
function makeFlying() {
  const g = new THREE.Group(), trail = new THREE.Mesh(new THREE.ConeGeometry(0.018, 2.2, 6, 1, true).rotateX(Math.PI),
    new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.22, depthWrite: false })); trail.position.y = -1.1;
  const a = keep(makeArrow()); a.position.y = -0.74; a.scale.setScalar(1.25); g.add(trail, a); return g;
}
function makeBolt(colour) {
  const g = new THREE.Group(); g.add(keep(new THREE.Mesh(new THREE.IcosahedronGeometry(0.10, 1), glowing('#eafcff', 1.2))), shine(colour, 1.1, 1)); return g;
}
function makeFind(tint) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 0).scale(1, 1.45, 1),
    new THREE.MeshLambertMaterial({ color: tint, emissive: tint, emissiveIntensity: 0.75, flatShading: true })); m.castShadow = true;
  g.add(m, shine(tint, 1.7, 0.55)); g.userData.up = 0.75; return g;
}
function makeFood() {
  const g = new THREE.Group(), a = new THREE.Group(),
    red = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10).scale(1, 0.92, 1), new THREE.MeshLambertMaterial({ color: '#d8402f' })),
    stem = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.012, 0.09, 5).translate(0, 0.14, 0), new THREE.MeshLambertMaterial({ color: '#5b3d22' })),
    leaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 5).scale(1, 0.2, 0.5).translate(0.06, 0.16, 0),
      new THREE.MeshLambertMaterial({ color: '#5f9c36' })); red.castShadow = true; a.add(red, stem, leaf); g.add(a, shine('#ffd9a0', 0.8, 0.28));
  g.userData.up = 0.38; return g;
}
/* The far goal as a beam of soft light, seen over the trees and gone when he is near. */
function makeBeam(tint) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 60).translate(0, 30, 0), new THREE.ShaderMaterial({
    ...over, side: THREE.DoubleSide, uniforms: { uInk: { value: new THREE.Color(tint) }, uA: { value: 0.5 } },
    vertexShader: 'varying vec2 vQ; void main() { vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'uniform vec3 uInk; uniform float uA; varying vec2 vQ; void main() { float x = abs(vQ.x - .5) * 2., a = (exp(-x * x * 9.) * .6 + exp(-x * x * 90.) * .5) * smoothstep(1., .1, vQ.y) * smoothstep(1., .8, x) * uA; '
      + 'gl_FragColor = vec4(uInk, 1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\ngl_FragColor.rgb *= a; gl_FragColor.a = a * .25; }'
  }));
  m.renderOrder = 6; m.frustumCulled = false; return m;
}
