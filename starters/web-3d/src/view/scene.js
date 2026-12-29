// The picture put together: land, sky, light and the lamp's shadow, and what is drawn each frame. A game that changes its land or its level of quality makes a new one and lets
// the old one go (dispose).
import * as THREE from 'three';
import { U, light, noiseTexture } from './shade.js';
import { Dome, makeSky } from './sky.js';
import { layMap, makeFarHills, makeGround, makeWater } from './ground.js';
import { makeGrass } from './grass.js';
import { leafPicture, makeTrees } from './trees.js';
import { makeFires, makeProps, makeStones } from './props.js';
import { QUALITY } from './quality.js';

let leaves = null;
export function makeRenderer(canvas, q) {
  // The page never shows through the picture: leaves write how much of a point they cover, and with an open canvas the page's own colour would stand round every leaf.
  const context = canvas.getContext('webgl2', { alpha: false, antialias: q.antialias, powerPreference: 'high-performance', stencil: false, depth: true });
  if (!context) throw new Error('This browser has no WebGL 2');
  const gl = new THREE.WebGLRenderer({ canvas, context, antialias: q.antialias });
  gl.toneMapping = THREE.NeutralToneMapping; gl.shadowMap.enabled = q.shadows; gl.shadowMap.type = THREE.PCFShadowMap; gl.info.autoReset = false; return gl;
}

export function makeScene(gl, land, spec, level) {
  const q = QUALITY[level], W = land.W, weather = spec.world.weather, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(54, 1, 0.12, 2600);
  cam.rotation.order = 'YXZ';
  U.uNoise.value ||= noiseTexture(); leaves ||= leafPicture(q.name === 'low' ? 512 : 1024);
  layMap(land, q.name === 'low'); let now = light(W, spec.world.hour, weather);
  const sun = new THREE.DirectionalLight('#fff', 3), sky = new THREE.HemisphereLight('#fff', '#888', 1); scene.add(sun, sun.target, sky);
  sun.castShadow = q.shadows; sun.shadow.mapSize.set(q.shadowSize, q.shadowSize);
  Object.assign(sun.shadow.camera, { left: -q.shadowWide, right: q.shadowWide, top: q.shadowWide, bottom: -q.shadowWide, near: 1, far: 190 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.045; sun.shadow.radius = 2.2;
  const dome = new Dome(gl, q.clouds,
    { cover: { clear: 0.50, cloudy: 0.78, rain: 0.95, snow: 0.9 }[weather] * (W.hum === 'desert' ? 0.72 : 1), seed: Math.abs(spec.world.seed) % 97 + 3 });
  const grass = makeGrass(land, q), trees = makeTrees(land, q, leaves), props = makeProps(land, q), fires = makeFires(props.fires), water = makeWater(land),
    skyMesh = makeSky(dome);
  scene.add(makeGround(land), makeFarHills(land), makeStones(land, q), props, grass, trees, fires, skyMesh); if (water) scene.add(water);
  const f = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3(), mid = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0); let shownHour = -1;

  const S = {
    scene, cam, dome, q, level, sun, trees,
    /** Before the first picture: the clouds, a few squares at a time. True when they stand. */
    ready(n = 6) { return !dome.first || dome.draw(n); },
    hour(h, force) {
      if (!force && Math.abs(h - shownHour) < 0.004) return; shownHour = h; now = light(W, h, weather);
      sun.color.copy(now.colour); sun.intensity = now.power; sky.color.copy(now.sky); sky.groundColor.copy(now.bounce); sky.intensity = now.ambient;
      skyMesh.material.uniforms.uDull.value = now.dull;
    },
    get light() { return now; },
    /** One picture. at: whom the shadow and the grass go with. */
    draw(dt, at, live = true) {
      cam.updateMatrixWorld(); U.uTime.value += dt; U.uEye.value.copy(cam.position); cam.getWorldDirection(f); const flat = Math.hypot(f.x, f.z) || 1, t = U.uTime.value;
      U.uGust.value = 0.8 + 0.35 * Math.sin(t * 0.13) * Math.sin(t * 0.31) + (weather === 'clear' ? 0 : 0.4); U.uHero.value.set(at.x, at.z, at.y, 0);
      mid.copy(at);
      if (q.shadows) {      // the shadow's square lies before him and moves in whole corners of its map, so that nothing shimmers
        const step = q.shadowWide * 2 / q.shadowSize; mid.x += f.x / flat * q.shadowWide * 0.55; mid.z += f.z / flat * q.shadowWide * 0.55;
        right.crossVectors(Y, now.dir).normalize(); up.crossVectors(now.dir, right).normalize(); const a = mid.dot(right), b = mid.dot(up);
        mid.addScaledVector(right, Math.round(a / step) * step - a).addScaledVector(up, Math.round(b / step) * step - b);
      }
      sun.target.position.copy(mid); sun.position.copy(mid).addScaledVector(now.dir, 95); sun.target.updateMatrixWorld();
      dome.tick(dt, live); grass.tick(cam.position, f.x / flat, f.z / flat); trees.tick(cam); fires.tick(t, at, now.night);
      gl.info.reset(); gl.render(scene, cam);
    },
    size(w, h, scale = 1) {
      gl.setPixelRatio(Math.min(q.pixels, window.devicePixelRatio || 1) * scale); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
      cam.updateMatrixWorld(); trees.tick(cam, true);
    },
    dispose() {
      scene.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [].concat(o.material || [])) m.dispose(); });
      dome.T.forEach((t) => t.dispose()); sun.shadow.map?.dispose();
    },
  };
  S.hour(spec.world.hour, true); return S;
}
