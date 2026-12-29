// Models from outside in the land: a house, a well, a gate. Rows in data/game.json, world.models; files in public/models/, as they lie in Baldr's library/models (README.md, "A model").
// Three.js's own loader reads them, and is fetched only when an idea has any. Their colour lies in the corners; the land's own light and mist go over them. Things with bones: src/view/figure.js.
import * as THREE from 'three';
import { paint } from './shade.js';

/** The files the idea asks for, by name. One that is not there is said and left out: the game goes on. */
export async function loadModels(spec, say = console.warn) {
  const names = [...new Set((spec.world.models || []).map((m) => m.file))], out = {}; if (!names.length) return out;
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'), L = new GLTFLoader();
  await Promise.all(names.map((n) => L.loadAsync(`${import.meta.env.BASE_URL}models/${n}.glb`).then((g) => { out[n] = g.scene; },
    () => say(`public/models/${n}.glb is not there or cannot be read: it is left out`)))); return out;
}

/** near, .1, .far: up to three shapes in one file, one of them drawn, by how far off it is. The loader takes the dot out of the names. */
const from = (name) => (/far$/.test(name) ? 95 : /1$/.test(name) ? 34 : 0);
export function putModels(files, land, spec, q) {
  const grp = new THREE.Group(), mats = new Map(); grp.name = 'models';
  const dressed = (was) => {
    if (!mats.has(was))
      mats.set(was, paint(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: was.map || null, alphaTest: was.alphaTest || 0 }),
        { key: `model${was.map ? 1 : 0}${was.alphaTest || 0}` })); return mats.get(was);
  };
  for (const m of spec.world.models || []) {
    if (!files[m.file]) continue;
    const lod = new THREE.LOD(); files[m.file].updateMatrixWorld(true);
    files[m.file].traverse((o) => {
      if (!o.isMesh) return; const c = new THREE.Mesh(o.geometry, dressed(o.material)); c.applyMatrix4(o.matrixWorld); c.castShadow = q.shadows;
      c.receiveShadow = true; lod.addLevel(c, from(o.name) * m.size, 0.08);
    });
    lod.position.set(m.at[0], land.ground(...m.at) + 0.02, m.at[1]); lod.rotation.y = m.turn; lod.scale.setScalar(m.size); grp.add(lod);
  }
  return grp;
}
