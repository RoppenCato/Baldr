// The land, made from a seed: its height, what stands on it, the road from where he begins to the far place, the water. Pure: the bot and the tests walk on the
// very ground the player sees (the picture is built from these numbers, src/view/ground.js).
// Metres; y is up; a yaw looks along (sin, cos). He begins in the south at z +112 and looks north, toward the far place, which stands on its hill the whole way.
import { TAU, clamp, fbm, lerp, noise, seeded, smooth, speck } from './maths.js';

export const HALF = 180;          // the land goes this far from the middle to each side
export const CELL = 2;            // a corner of the ground every so many metres
export const N = HALF * 2 / CELL + 1;
export const WATER = 0;           // the height of all water

export function makeLand(W, seed = 1) {
  const R = seeded(seed * 7 + 3);
  const side = R() < 0.5 ? -1 : 1;                       // the pond lies on this side of the road
  const far = { x: side * -14 + (R() - 0.5) * 12, z: -112, r: 9 };
  const start = { x: 0, z: 112, r: 6 };
  const pond = W.pond ? { x: side * 32, z: 48, a: 25, b: 17 } : null;
  // the road: from the start past the water to the far place, in soft bends
  const road = [];
  for (let i = 0; i <= 56; i++) {
    const u = i / 56, z = lerp(start.z + 6, far.z + 9, u);
    road.push([lerp(start.x, far.x, smooth(0.1, 1, u)) + Math.sin(u * 7.2 + seed) * 7 * Math.sin(Math.PI * u)
      - side * 5 * Math.sin(Math.PI * Math.min(1, u * 1.8)) * (pond ? 1 : 0), z]);
  }
  const toRoad = (x, z) => {
    const u = clamp((road[0][1] - z) / (road[0][1] - road[56][1]), 0, 1) * 56; let best = 1e9;
    for (let i = Math.max(0, Math.floor(u) - 3); i < Math.min(56, u + 4); i++) {
      const [ax, az] = road[i], [bx, bz] = road[i + 1], dx = bx - ax, dz = bz - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1);
      best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
    return best;
  };

  const bare = (x, z) => 2.4 + fbm(x / 95, z / 95, seed, 3) * W.hills * 1.7 + (1 - Math.abs(fbm(x / 60 + 40, z / 60, seed + 5, 2)) * 2) * W.hills * 0.16;
  const raw = (x, z) => {
    const r = Math.hypot(x, z * 0.96), d = toRoad(x, z);
    let h = bare(x, z);
    h = lerp(h, 2.1 + W.hills * 0.10 * Math.sin(z / 31 + seed), smooth(38, 5, d) * 0.72);                       // the road lies low and even
    h += W.bumps * noise(x / 9, z / 9, seed + 9) * smooth(1.5, 7, d);
    h += W.far * Math.exp(-(((x - far.x) ** 2 + (z - far.z) ** 2) / 34 ** 2));                                    // the far place on its hill
    if (W.far) h = lerp(h, 2.4 + W.far * 0.985, smooth(13, 8, Math.hypot(x - far.x, z - far.z)));
    h = lerp(h, 2.3, smooth(16, 7, Math.hypot(x - start.x, z - start.z)));                                        // and a level place to begin at
    const ragged = noise(x / 26, z / 26, seed + 2) * 14 + noise(x / 9, z / 9, seed + 4) * 3;
    if (W.rim >= 0) h += W.rim * smooth(128, 178, r + ragged) ** 1.5 + W.rim * 0.35 * smooth(150, 180, r) * (0.5 + noise(x / 17, z / 17, seed + 8));
    h = Math.max(h, 0.9 + 0.25 * noise(x / 13, z / 13, seed + 6));
    if (W.rim < 0) h = lerp(h, W.rim, smooth(122, 172, r + ragged));
    if (pond) {
      const q = Math.hypot((x - pond.x) / pond.a, (z - pond.z) / pond.b) + noise(x / 12, z / 12, seed + 3) * 0.17;
      h = lerp(h, lerp(-3.4, 0.55, smooth(0.25, 1.12, q)), smooth(1.55, 1.0, q));
    }
    return h;
  };
  // a model from outside stands on level ground, and nothing grows in it (data/game.json, world.models)
  const plots = (W.models || []).map((m) => ({ ...m, y: raw(...m.at), r: Array.isArray(m.solid) ? Math.hypot(...m.solid) / 2 : m.solid }));
  const H = new Float32Array(N * N);
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = i * CELL - HALF, z = j * CELL - HALF; let h = raw(x, z);
      for (const p of plots) if (p.r) h = lerp(h, p.y, smooth(p.r + 6, p.r + 1, Math.hypot(x - p.at[0], z - p.at[1]))); H[j * N + i] = h;
    }

  /** The height of the ground, exactly as it is drawn (two triangles to a square). */
  const ground = (x, z) => {
    const u = clamp((x + HALF) / CELL, 0, N - 1.0001), v = clamp((z + HALF) / CELL, 0, N - 1.0001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * N + i;
    return a + b <= 1 ? H[k] + (H[k + 1] - H[k]) * a + (H[k + N] - H[k]) * b : H[k + N + 1] + (H[k + N] - H[k + N + 1]) * (1 - a) + (H[k + 1] - H[k + N + 1]) * (1 - b);
  };

  // ---- what stands on it. A solid is a round post: { x, z, r, top } (top: how high above the sea it ends; lower ones can be jumped upon) ----
  const things = [], solids = [], hash = new Map();
  const solid = (x, z, r, top, more = {}) => {
    const s = { x, z, r, top, ...more }; solids.push(s);
    for (let i = Math.floor((x - r - 1) / 8); i <= Math.floor((x + r + 1) / 8); i++)
      for (let j = Math.floor((z - r - 1) / 8); j <= Math.floor((z + r + 1) / 8); j++) {
        const k = i * 1000 + j; if (!hash.has(k)) hash.set(k, []); hash.get(k).push(s);
      }
    return s;
  };
  const add = (what, x, z, s = 1, yaw = R() * TAU, r = 0, top = 0, more = {}) => {
    const t = { what, x, z, y: ground(x, z), s, yaw, ...more }; things.push(t); if (r) solid(x, z, r, t.y + top, { what }); return t;
  };
  const steep = (x, z) => Math.hypot(ground(x + 1, z) - ground(x - 1, z), ground(x, z + 1) - ground(x, z - 1)) / 2;
  // the sight from the start to the far place stays open
  const seen = (x, z) => {
    const u = clamp((start.z + 8 - z) / (start.z + 8 - far.z), 0, 1);
    return Math.abs(x - lerp(start.x, far.x, u)) < 6 + 9 * Math.sin(Math.PI * Math.min(1, u * 1.25));
  };
  const which = (list, q) => { for (const [n, k] of list) { q -= k; if (q <= 0) return n; } return list[0][0]; };

  // where he begins: a small camp. The far place: a broken tower with a fire
  const camp = { x: start.x - side * 5.5, z: start.z - 5, r: 5 };
  add('fire', camp.x, camp.z, 1, 0, 0.55, 0.35);
  if (W.hills || W.woods) {
    add('tent', camp.x - side * 3.4, camp.z + 1.6, 1, side * 1.15, 1.35, 1.7); add('log', camp.x + side * 0.6, camp.z + 2.2, 1, 1.5, 0.4, 0.42);
    add('sign', start.x + side * 3.4, start.z - 8, 1, side * -0.5, 0.12, 1.8);
  }
  if (W.far) {
    const door = Math.atan2(road[54][0] - far.x, road[54][1] - far.z);
    add('tower', far.x, far.z, 1, door);
    for (let k = 2; k < 13; k++) {
      const a = door + (k / 14) * TAU; solid(far.x + Math.sin(a) * 4.1, far.z + Math.cos(a) * 4.1, 0.95, ground(far.x, far.z) + 6, { what: 'tower' });
    }
    add('fire', far.x + Math.sin(door) * 7.2, far.z + Math.cos(door) * 7.2, 1.25, 0, 0.6, 0.4, { beacon: 1 });
  }
  for (const p of plots) {
    if (!Array.isArray(p.solid)) { if (p.solid) solid(...p.at, p.solid, p.y + 9, { what: 'model' }); continue; }
    // a house: posts along its four walls
    const [w, d] = p.solid.map((v) => v / 2 - 0.4), sn = Math.sin(p.turn), cs = Math.cos(p.turn),
      post = (u, v) => solid(p.at[0] + u * cs + v * sn, p.at[1] - u * sn + v * cs, 0.42, p.y + 9, { what: 'model', wall: 1 });
    for (let k = 0, n = Math.ceil(w * 2 / 0.7); k <= n; k++) for (const v of [-d, d]) post(-w + k / n * w * 2, v);
    for (let k = 1, n = Math.ceil(d * 2 / 0.7); k < n; k++) for (const u of [-w, w]) post(u, -d + k / n * d * 2);
  }
  const free = (x, z, gap) => plots.every((p) => Math.hypot(x - p.at[0], z - p.at[1]) > p.r + 1.5 + gap) && Math.hypot(x - start.x, z - start.z) > 11 + gap
    && Math.hypot(x - camp.x, z - camp.z) > 6 + gap && Math.hypot(x - far.x, z - far.z) > 13 + gap && toRoad(x, z) > 2.6 + gap && ground(x, z) > 0.45;
  if (W.woods > 0.02) {
    // three that frame the first picture
    for (const [x, z, s] of [[side * -10.5, 101, 1.12], [side * 13.5, 97, 1.22], [side * -17, 92, 1.0]]) if (ground(x, z) > 0.4)
      add(W.trees[0][0], x, z, s, R() * TAU, 0.42 * s, 9);
    for (let gz = -HALF + 6; gz < HALF - 6; gz += 5.2) for (let gx = -HALF + 6; gx < HALF - 6; gx += 5.2) {
      const x = gx + (R() - 0.5) * 4.6, z = gz + (R() - 0.5) * 4.6, q = R(), s = 0.78 + R() * 0.62, yaw = R() * TAU, kind = which(W.trees, R());
      const grove = noise(x / 34, z / 34, seed + 21) * 0.5 + 0.5, want = smooth(1.02 - W.woods, 1.28 - W.woods, grove + 0.12 * smooth(110, 160, Math.hypot(x, z)));
      if (q > want * 0.82 || !free(x, z, 1.2) || seen(x, z) || steep(x, z) > 0.75) continue;
      add(kind, x, z, s, yaw, 0.36 * s, 9);
    }
  }
  for (let k = 0; k < W.stones; k++) {
    const x = (R() - 0.5) * 330, z = (R() - 0.5) * 330, big = R() < 0.24, s = big ? 1.2 + R() * 1.5 : 0.25 + R() * 0.5, yaw = R() * TAU;
    if (!free(x, z, big ? s : 0) || (big && seen(x, z) && Math.abs(z) < 90)) continue;
    add('stone', x, z, s, yaw, s > 0.42 ? s * 0.80 : 0, s * 0.72, { n: Math.floor(R() * 3) });
  }
  for (let k = 0; k < W.bushes; k++) { const x = (R() - 0.5) * 320, z = (R() - 0.5) * 320, s = 0.7 + R() * 0.7; if (free(x, z, 0.4)) add('bush', x, z, s); }

  /** Everything solid near a place. */
  const near = (x, z) => hash.get(Math.floor(x / 8) * 1000 + Math.floor(z / 8)) || [];
  /** What he stands on at (x, z) when his feet are at y: the ground, or the top of what is lower than a step above them. */
  const floor = (x, z, y = 1e9) => {
    let h = ground(x, z); for (const s of near(x, z)) if (s.top > h && s.top <= y + 0.36 && Math.hypot(x - s.x, z - s.z) < s.r * 0.94) h = s.top; return h;
  };
  /** Moves p = [x, y, z] out of what is solid; a body r wide. True when it met something. */
  const push = (p, r) => {
    let met = false;
    for (const s of near(p[0], p[2])) {
      if (p[1] >= s.top - 0.36) continue;
      const dx = p[0] - s.x, dz = p[2] - s.z, d = Math.hypot(dx, dz), m = s.r + r;
      if (d >= m) continue;
      const k = d > 1e-5 ? m / d : 0; p[0] = s.x + (k ? dx * k : m); p[2] = s.z + dz * k; met = true;
    }
    const e = HALF - 5; if (Math.abs(p[0]) > e || Math.abs(p[2]) > e) { p[0] = clamp(p[0], -e, e); p[2] = clamp(p[2], -e, e); met = true; }
    return met;
  };
  /** How far one gets from a along b - a (0 to 1) before the ground or something solid. `thin`: what is narrower than this does not count (a trunk behind him never pushes the eye), but a wall always does. */
  const ray = (a, b, thin = 0, step = 0.35) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], n = Math.max(1, Math.ceil(Math.hypot(dx, dy, dz) / step));
    for (let i = 1; i <= n; i++) {
      const u = i / n, x = a[0] + dx * u, y = a[1] + dy * u, z = a[2] + dz * u;
      if (y < ground(x, z)) return (i - 1) / n;
      for (const s of near(x, z)) if ((s.r > thin || s.wall) && y < s.top && (x - s.x) ** 2 + (z - s.z) ** 2 < s.r * s.r) return (i - 1) / n;
    }
    return 1;
  };

  const places = { start, camp, far, ...(pond ? { pond: { x: pond.x - side * (pond.a + 5), z: pond.z, r: 6 } } : {}), middle: { x: road[28][0], z: road[28][1], r: 8 } };
  return { seed, W, H, ground, floor, push, ray, near, steep, toRoad, things, solids, road, places, pond, side, depth: (x, z) => WATER - ground(x, z) };
}
