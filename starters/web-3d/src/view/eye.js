// The eye. It is the player's: it never turns by itself, never shakes, and is never placed, only slid. Three views: behind him, through his own eyes, from above.
//   what stands in its way    nine feelers behind him; each lets it back as far as it reaches and 5 m more for each radian off, so that it comes in BEFORE a corner; a thin post alone does not count
//   a foe close by            it steps aside, so that the hero does not hide whom he fights (and gives the step back when the foe is gone)
import * as THREE from 'three';
import { clamp, smooth, toward } from '../rules/maths.js';

export const EYE = {
  turn: 0.0032, high: 1.62, far: 5.9, nearest: 2.6, farthest: 9, aim: 2.9, up: -1.05, down: 1.45, begins: 0.21,
  lens: 54, lensAim: 45, lensEyes: 64, wide: 40,      // the lens in degrees high; on a phone held upright it opens until the picture is so many degrees wide
  slideIn: 18, slideOut: 9, fastest: 22, step: 0.72, stepFoe: 1.15, foeNear: 7, foeGone: 9, offGround: 0.55, offWater: 0.38,
  above: { high: 12.5, back: 8.6, follows: 14 },
};
const FEEL = [0, -0.13, 0.13, -0.30, 0.30, -0.55, 0.55, -0.85, 0.85];

export class Eye {
  constructor(cam, view) {
    this.cam = cam; this.view = view; this.yaw = Math.PI; this.pitch = EYE.begins; this.far = EYE.far; this.back = EYE.far; this.y = null; this.side = 0;
    this.lens = EYE.lens; this.hides = false; this.foe = false; this.bend = 0; this.at = new THREE.Vector3();
  }
  /** The player's hand: dots of the mouse or the finger. */
  turn(dx, dy, k = 1) {
    if (this.view === 'above') return; this.yaw = (this.yaw - dx * EYE.turn * k) % (Math.PI * 2);
    this.pitch = clamp(this.pitch + dy * EYE.turn * k, EYE.up, EYE.down);
  }
  wheel(d) { this.far = clamp(this.far * (1 + d * 0.1), EYE.nearest, EYE.farthest); }
  /** Again from where he stands, with no glide. */
  snap() { this.y = null; this.back = this.far; this.side = 0; }

  tick(dt, G, at, aspect) {
    const h = G.hero, L = G.land, cam = this.cam, first = this.y === null, s = first ? 1e3 : dt, sn = Math.sin(this.yaw), cs = Math.cos(this.yaw),
      aims = h.draw > 0 && this.view === 'behind';
    this.y = first ? at[1] : toward(this.y, at[1], h.swims ? 5 : h.ground ? 11 : 24, s);
    const lens = this.view === 'eyes' ? EYE.lensEyes - (h.draw > 0 ? 12 : 0) : this.view === 'above' ? 42 : aims ? EYE.lensAim : EYE.lens;
    this.lens = toward(this.lens, lens, 9, s);
    const wide = 2 * Math.atan(Math.tan(EYE.wide * Math.PI / 360) / aspect) * 180 / Math.PI,
      fov = clamp(Math.max(this.lens, wide * this.lens / EYE.lens), 20, 86);
    if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = fov; cam.updateProjectionMatrix(); }
    this.hides = false;

    if (this.view === 'above') {
      const A = EYE.above, k = this.far / EYE.far; this.yaw = Math.PI; this.pitch = Math.atan2(A.high, A.back);
      if (first) this.at.set(at[0], this.y, at[2]); this.at.x = toward(this.at.x, at[0], A.follows, s); this.at.z = toward(this.at.z, at[2], A.follows, s);
      cam.position.set(this.at.x, this.y + 1 + A.high * k, this.at.z + A.back * k); cam.rotation.set(-this.pitch, 0, 0); return;
    }
    if (this.view === 'eyes') {
      this.bend = toward(this.bend, h.sneaks ? 0.42 : h.dead ? 1.2 : 0, 10, s);
      cam.position.set(at[0] + sn * 0.06, this.y + 1.68 - this.bend, at[2] + cs * 0.06); cam.rotation.set(-this.pitch, this.yaw + Math.PI, 0); return;
    }

    // ---- aside: with a foe near him, or when he aims; always when what he holds shoots (this.shoots), so that his head is never under the cross. To his right, always the same side: a step that changes sides is a turn. ----
    let near = 99; for (const f of G.foes) if (!f.dead && f.aware) near = Math.min(near, Math.hypot(f.p[0] - at[0], f.p[2] - at[2]) - f.wide);
    this.foe = near < (this.foe ? EYE.foeGone : EYE.foeNear);
    this.side = toward(this.side, aims ? EYE.step : this.foe || this.shoots ? EYE.stepFoe * clamp(aspect, 0.55, 1) : 0, 4, s);
    this.bend = toward(this.bend, h.sneaks && h.ground ? 0.35 : h.dead ? 0.7 : 0, 7, s);
    const px = at[0], py = Math.max(this.y, L.ground(at[0], at[2])) + EYE.high - this.bend, pz = at[2], wants = aims ? Math.min(EYE.aim, this.far) : this.far;
    // ---- how far back there is room ----
    const cp = Math.cos(this.pitch), sp = Math.sin(this.pitch); let room = wants;
    for (const a of FEEL) {
      const x = Math.sin(this.yaw + a), z = Math.cos(this.yaw + a), long = wants + 0.3, to = [px - x * cp * long, py + sp * long, pz - z * cp * long];
      if (a === 0) to[1] = Math.max(to[1], py - 0.9); const u = L.ray([px, py, pz], to, a === 0 ? 0.42 : 0.6, 0.3);
      if (u < 1) room = Math.min(room, Math.max(0.5, u * long - 0.3) + Math.abs(a) * 5);
    }
    const was = this.back; this.back = toward(was, room, room < was ? EYE.slideIn : EYE.slideOut, s);
    if (!first) this.back = clamp(this.back, was - EYE.fastest * dt, was + EYE.fastest * dt);
    const b = this.back, side = this.side * smooth(0.8, 2.6, b);
    let x = px - sn * cp * b - cs * side, z = pz - cs * cp * b + sn * side, y = py + sp * b + smooth(2.4, 0.8, b) * 0.25;
    const g = L.ground(x, z) + EYE.offGround * smooth(0.4, 2, b), w = L.depth(x, z) > 0 ? EYE.offWater : -99; y = Math.max(y, g, w);
    cam.position.set(x, y, z); cam.rotation.set(-this.pitch, this.yaw + Math.PI, 0); this.hides = Math.hypot(x - px, y - py, z - pz) < 0.75;
  }

  /** What the middle of the picture (or a point of it, -1 to 1) is on: a foe, a thing, the ground, or a place far off. */
  aim(G, x = 0, y = 0, far = 90) {
    const o = this.cam.position, d = new THREE.Vector3(x, y, 0.5).unproject(this.cam).sub(o).normalize(), h = G.hero,
      skip = this.view === 'behind' ? Math.max(0, (h.p[0] - o.x) * d.x + (h.p[2] - o.z) * d.z) + 0.3 : 0.2;
    const a = [o.x + d.x * skip, o.y + d.y * skip, o.z + d.z * skip], b = [o.x + d.x * far, o.y + d.y * far, o.z + d.z * far]; let u = G.land.ray(a, b, 0, 0.5);
    for (const f of G.foes) {
      if (f.dead) continue;
      const dx = b[0] - a[0], dz = b[2] - a[2], l = dx * dx + dz * dz || 1e-9, k = clamp(((f.p[0] - a[0]) * dx + (f.p[2] - a[2]) * dz) / l, 0, 1),
        q = a[1] + (b[1] - a[1]) * k;
      if (k < u && Math.hypot(a[0] + dx * k - f.p[0], a[2] + dz * k - f.p[2]) < f.wide * 1.1 && q > f.p[1] - 0.1 && q < f.p[1] + f.tall * 1.05) u = k;
    }
    return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
  }
}
