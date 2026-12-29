// Every living thing: one construction moved, seen from any side. A body is a handful of round pieces in a small space of its own (f forward, s to
// his right, z up; he is 1 high), turned by his yaw, looked at from `pitch` (0 from the side, 0.62 from above), and drawn as one inked shape. So
// the same man walks from the side and from above, turns smoothly to any heading, and wears what the idea says.
//
//   figure(ctx, x, y, L, { body, size, yaw, pitch, ... })    x, y: the ground between his feet; size: how high he is, in units
//   body: man | robot | wolf | fox | dog | cat | boar | bear | sheep | deer | rat | slime | ghost | bat | bird | bee | beetle | spider | crab
//   how he is: t (the clock), phase (0 to 1, two steps), speed (0 to 1), air (-1 rising .. 1 falling, or null), strike (0 to 1, or null),
//   warn (0 to 1: a blow is coming), hurt (0 to 1), cheer, down (0 to 1: he falls dead), squash (0 to 1), flash (0 to 1), a (seen)
//   a man's things: tint, legs, skin, hair, hat, hatTint, wear, cape, scarf, beard, pack, weapon (see HATS, WEAR, WEAPONS)
import { TAU, clamp, lerp } from '../base/ease.js';
import { LIGHT, shadow } from './ink.js';
import { mix } from './colour.js';

export const HATS = ['none', 'cap', 'hood', 'helm', 'straw', 'crown', 'wizard', 'beanie', 'band', 'horns', 'bunny', 'top'];
export const WEAR = ['tunic', 'coat', 'robe', 'armour', 'apron', 'shirt'];
export const WEAPONS = ['fists', 'sword', 'axe', 'club', 'spear', 'staff', 'net', 'broom', 'hammer', 'spade', 'torch', 'wand', 'basket'];
export const PITCH = { side: 0.1, top: 0.6 };

/* ---- the pieces, and how they are drawn ---- */
function capsule(c, x0, y0, r0, x1, y1, r1) {
  const dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy);
  c.beginPath();
  if (d <= Math.abs(r0 - r1) + 1e-4) { if (r0 > r1) c.arc(x0, y0, r0, 0, TAU); else c.arc(x1, y1, r1, 0, TAU); return; }
  const a = Math.atan2(dy, dx), b = Math.acos(clamp((r0 - r1) / d, -1, 1));
  c.arc(x0, y0, r0, a + b, a - b + TAU); c.arc(x1, y1, r1, a - b, a + b); c.closePath();
}
class Body {
  constructor(L, size, yaw, pitch, o) {
    this.L = L; this.size = size; this.cy = Math.cos(yaw); this.sy = Math.sin(yaw); this.cp = Math.cos(pitch); this.sp = Math.sin(pitch); this.pitch = pitch;
    this.parts = []; this.flash = o.flash || 0; this.lift = 0; this.tip = 0; this.line = Math.max(1.3, size * 0.036);
  }
  to(f, s, z) { // a place on the body, on the screen, and how near it is
    if (this.tip) { const c = Math.cos(this.tip), k = Math.sin(this.tip); [f, z] = [f * c - z * k, f * k + z * c]; } // he falls over
    const X = f * this.cy - s * this.sy, Y = f * this.sy + s * this.cy, n = this.size;
    return [X * n, (Y * this.sp - (z + this.lift) * this.cp) * n, Y * this.cp + z * this.sp];
  }
  // a round piece from a to b. o.edge: how much of a line lies round it inside the body (0 joins it to its neighbour), o.near: drawn as if nearer
  cap(a, b, r0, r1, c, o = {}) {
    const p = this.to(...a), q = this.to(...b), n = this.size;
    this.parts.push({ x0: p[0], y0: p[1], r0: r0 * n, x1: q[0], y1: q[1], r1: r1 * n, d: (p[2] + q[2]) / 2 + (o.near || 0), c: this.flash ? mix(c, '#ffffff', this.flash) : c, edge: o.edge ?? 0.55, bare: o.bare, a: o.a });
  }
  ball(a, r, c, o) { this.cap(a, a, r, r, c, o); }
  poly(pts, c, o = {}) {
    const q = pts.map((p) => this.to(...p));
    this.parts.push({ poly: q, d: q.reduce((s, p) => s + p[2], 0) / q.length + (o.near || 0), c: this.flash ? mix(c, '#ffffff', this.flash) : c, edge: o.edge ?? 0.55, bare: o.bare });
  }
  dome(z, r, cut, c, o = {}) { // the upper half of a ball, cut level: hats, helmets, hair. z: the cut's height; cut: how round its front edge hangs
    const p = this.to(o.f || 0, 0, z), n = this.size;
    this.parts.push({ dome: [p[0], p[1], r * n, r * n * Math.max(cut ?? 0, Math.abs(this.sp))], d: p[2] + (o.near ?? 0.12), c: this.flash ? mix(c, '#ffffff', this.flash) : c, edge: o.edge ?? 0.7, tall: o.tall ?? 1 });
  }
  disc(z, r, c, o = {}) { const p = this.to(o.f || 0, o.s || 0, z), n = this.size; this.parts.push({ disc: [p[0], p[1], r * n, r * n * Math.max(0.16, Math.abs(this.sp))], d: p[2] + (o.near ?? 0.11), c: this.flash ? mix(c, '#ffffff', this.flash) : c, edge: 0.7 }); }
  eye(f, s, z, r, c, o = {}) { // on the front of a head only: it slides round and is gone at the back
    const p = this.to(f, s, z), n = this.size;
    if (f * this.sy + s * this.cy < (o.from ?? -0.05)) return;
    this.eyes ??= []; this.eyes.push([p[0], p[1], r * n, r * n * (o.tall ?? 1.35), c, o.glint !== 0]);
  }
  shape(c, p, more) {
    if (p.poly) { c.beginPath(); p.poly.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0], q[1])); c.closePath(); if (more) { c.lineWidth = more * 2; c.lineJoin = 'round'; c.stroke(); } } else if (p.dome) { const [x, y, r, h] = p.dome, m = r + more; c.beginPath(); c.ellipse(x, y, m, m * p.tall, 0, Math.PI, TAU); c.ellipse(x, y, m, h * 0.5 + more, 0, 0, Math.PI); c.closePath(); } else if (p.disc) { const [x, y, r, h] = p.disc; c.beginPath(); c.ellipse(x, y, r + more, h + more, 0, 0, TAU); } else capsule(c, p.x0, p.y0, p.r0 + more, p.x1, p.y1, p.r1 + more);
  }
  draw(c, x, y, a = 1) {
    const L = this.L, w = this.line, ink = this.flash ? mix(L.ink, '#ffffff', this.flash * 0.5) : L.ink;
    this.parts.sort((p, q) => p.d - q.d);
    c.save(); c.translate(x, y); if (a !== 1) c.globalAlpha *= a;
    c.fillStyle = c.strokeStyle = ink;
    for (const p of this.parts) if (!p.bare) { this.shape(c, p, w); c.fill(); }
    let eyes = this.eyes || [];
    for (const p of this.parts) {
      if (p.edge) { c.fillStyle = c.strokeStyle = mix(ink, p.c, 0.22); this.shape(c, p, w * p.edge); c.fill(); }
      if (p.a) c.globalAlpha = a * p.a;
      this.light(c, p);
      if (p.a) c.globalAlpha = a;
      if (p.face) { for (const e of eyes) this.drawEye(c, e); eyes = []; }
    }
    for (const e of eyes) this.drawEye(c, e);
    c.restore();
  }
  drawEye(c, [x, y, rx, ry, col, glint]) {
    c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill();
    if (glint) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x - rx * 0.3, y - ry * 0.4, rx * 0.42, 0, TAU); c.fill(); }
  }
  light(c, p) { // shade over the whole, the colour over the lit side, a little light on top
    const L = this.L;
    if (p.poly) { c.fillStyle = p.c; this.shape(c, p, 0); c.fill(); return; }
    if (p.dome || p.disc) {
      c.fillStyle = L.shade(p.c, 0.3); this.shape(c, p, 0); c.fill();
      const [x, y, r, h] = p.dome || p.disc, k = r * 0.13; c.fillStyle = p.c; c.beginPath();
      if (p.dome) { c.ellipse(x - r * 0.07, y - r * 0.02, r * 0.92, r * 0.95 * p.tall, 0, Math.PI, TAU); c.ellipse(x - r * 0.07, y - r * 0.02, r * 0.92, h * 0.4, 0, 0, Math.PI); c.fill(); if (r > 4) { c.fillStyle = L.glow(p.c, 0.3); c.beginPath(); c.ellipse(x - r * 0.34, y - r * p.tall * 0.56, r * 0.34, r * 0.17, -0.6, 0, TAU); } } else c.ellipse(x + LIGHT.x * k, y + LIGHT.y * k, r * 0.86, h * 0.8, 0, 0, TAU);
      c.fill(); return;
    }
    const m = Math.max(p.r0, p.r1);
    if (m < 1.1) { c.fillStyle = p.c; capsule(c, p.x0, p.y0, p.r0, p.x1, p.y1, p.r1); c.fill(); return; }
    c.fillStyle = L.shade(p.c, 0.3); capsule(c, p.x0, p.y0, p.r0, p.x1, p.y1, p.r1); c.fill();
    const ox = LIGHT.x * 0.18, oy = LIGHT.y * 0.18;
    c.fillStyle = p.c; capsule(c, p.x0 + ox * p.r0, p.y0 + oy * p.r0, p.r0 * 0.81, p.x1 + ox * p.r1, p.y1 + oy * p.r1, p.r1 * 0.81); c.fill();
    if (m > 3) { c.fillStyle = L.glow(p.c, 0.3); capsule(c, p.x0 + ox * 2.3 * p.r0, p.y0 + oy * 2.3 * p.r0, p.r0 * 0.4, p.x1 + ox * 2.3 * p.r1, p.y1 + oy * 2.3 * p.r1, p.r1 * 0.4); c.fill(); }
  }
}
// A bent limb from a to b through a joint. `bend`: which way the joint goes, [f, s, z].
function joint(a, b, l1, l2, bend) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.max(0.001, Math.hypot(...d)), r = Math.min(n, (l1 + l2) * 0.999), u = d.map((v) => v / n);
  const al = clamp((l1 * l1 - l2 * l2 + r * r) / (2 * r), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - al * al)), k = bend[0] * u[0] + bend[1] * u[1] + bend[2] * u[2];
  let v = bend.map((q, i) => q - u[i] * k); const m = Math.hypot(...v) || 1; v = v.map((q) => q / m);
  return { mid: a.map((q, i) => q + u[i] * al + v[i] * h), end: a.map((q, i) => q + u[i] * r) };
}
// A foot in its step: on the ground it goes back with the ground, in the air it comes forward, lifted.
const foot = (t, stride, lift) => [Math.cos(t * TAU) * stride, Math.max(0, -Math.sin(t * TAU)) * lift];

/* ---- a man ---- */
function man(B, o) {
  const L = B.L, on = L.on, t = o.t || 0, robot = o.body === 'robot', q = o.squash || 0, sp = o.air != null ? 0 : clamp(o.speed ?? 0), ph = o.phase || 0, sw = Math.sin(ph * TAU), side = B.pitch < 0.3;
  const skin = on(robot ? o.skin ?? '#b9c6d2' : o.skin ?? '#f3c79c'), tint = on(o.tint ?? '#3f7fae'), legs = on(o.legs ?? mix(o.tint ?? '#3f7fae', '#2b2a3a', 0.62)), boot = on(o.boots ?? '#4a3328'), hair = on(o.hair ?? '#6b4326'), hatC = on(o.hatTint ?? mix(o.tint ?? '#3f7fae', '#2b2a3a', 0.35)), steel = on('#c4cdd8');
  const breath = Math.sin(t * 2.2) * 0.008 * (1 - sp), up = Math.abs(Math.sin(ph * TAU)) * 0.035 * sp + breath, zz = 1 - 0.2 * q, hurt = o.hurt || 0, air = o.air;
  let lean = sp * 0.1 - hurt * 0.16 + (o.lean || 0), arm = o.strike != null ? strokeArm(o.strike, side) : null;
  if (arm) lean += arm.push * 0.1;
  if (o.warn) lean -= o.warn * 0.1;
  const Z = (z) => z * zz + up, hip = [0, 0, Z(0.36)], chest = [lean * 0.75, 0, Z(0.575)], head = [lean * 1.15 + sp * 0.015, 0, Z(0.815)], twist = sp * 0.34 * sw + (arm ? arm.twist : 0);
  const R = 0.172 * (o.head ?? 1);

  for (const i of [-1, 1]) { // legs: a thigh, a shin, a boot
    let p;
    if (air != null) p = air < 0 ? (i > 0 ? [0.15, 0.15 - air * 0.03] : [-0.15, 0.03]) : (i > 0 ? [0.11 + Math.sin(t * 16) * 0.015, 0.03] : [-0.13, 0.09]);
    else if (sp > 0.02) p = foot(ph + (i > 0 ? 0 : 0.5), 0.2 * sp, 0.17 * sp); else p = [i * 0.015, 0];
    const a = [0, i * 0.068, Z(0.35)], k = joint(a, [p[0], i * 0.08, 0.05 + p[1]], 0.165, 0.165, [1, i * 0.12, 0]), toe = sp && p[1] > 0.01 ? -0.03 : 0;
    B.cap(a, k.mid, 0.07, 0.06, legs, { edge: 0.45 }); B.cap(k.mid, k.end, 0.058, 0.052, legs, { edge: 0 });
    B.cap([k.end[0], k.end[1], k.end[2] - 0.005], [k.end[0] + 0.065, k.end[1], k.end[2] - 0.012 + toe], 0.054, 0.046, boot);
  }
  const wear = o.wear ?? 'tunic', plate = wear === 'armour';
  if (wear === 'coat' || wear === 'robe') B.cap([lean * 0.3, 0, Z(0.43)], [-sp * 0.05, 0, Z(wear === 'robe' ? 0.15 : 0.29)], 0.12, wear === 'robe' ? 0.185 : 0.15, tint, { edge: 0.4 });
  else B.cap(hip, [hip[0] - sp * 0.01, 0, Z(0.31)], 0.115, 0.13, wear === 'shirt' ? legs : tint, { edge: 0.4 });
  B.cap([lean * 0.35, 0, Z(0.42)], chest, 0.118, 0.132, plate ? steel : tint, { edge: 0.4 });
  if (wear === 'apron') B.cap([lean * 0.3 + 0.075, 0, Z(0.3)], [chest[0] + 0.075, 0, Z(0.55)], 0.085, 0.07, on('#efe2c6'), { near: 0.03, edge: 0.4 });
  if (plate) B.cap([chest[0], -0.13, Z(0.62)], [chest[0], 0.13, Z(0.62)], 0.062, 0.062, steel);
  B.disc(Z(0.405), 0.126, on('#5b3a28'), { near: 0.06, f: lean * 0.3 });

  const cs = Math.cos(twist), sn = Math.sin(twist), hands = {};
  for (const i of [-1, 1]) { // arms: i = 1 is the hand with the weapon
    const sh = [chest[0] - sn * i * 0.145, i * 0.145 * cs, Z(0.62)];
    let h;
    if (o.cheer) h = [0.03 + Math.sin(t * 9 + i) * 0.05, i * 0.3, Z(0.9)];
    else if (arm && i > 0) h = [chest[0] + arm.hand[0], arm.hand[1], Z(0.55) + arm.hand[2]];
    else if (o.carry) h = [chest[0] + 0.22, i * 0.12, Z(0.47)];
    else if (o.warn && i > 0) h = [chest[0] - 0.16, 0.17, Z(0.62 + o.warn * 0.2)];
    else if (hurt > 0.3) h = [chest[0] + 0.12, i * 0.27, Z(0.66)];
    else if (air != null) h = air < 0 ? [chest[0] + i * 0.18, i * 0.2, Z(i > 0 ? 0.6 : 0.5)] : [chest[0] - i * 0.08, i * 0.29, Z(0.67 + Math.sin(t * 18 + i) * 0.02)];
    else h = [chest[0] - i * sw * 0.2 * sp + 0.05 * sp + 0.02, i * (0.185 - 0.03 * sp), Z(0.4 + 0.07 * sp * (0.5 - i * sw * 0.5))];
    const k = joint(sh, h, 0.125, 0.125, [-1, i * 0.4, -0.5]);
    B.cap(sh, k.mid, 0.058, 0.05, plate ? steel : wear === 'apron' ? on('#e9ddc8') : tint, { edge: 0.5 }); B.cap(k.mid, k.end, 0.048, 0.043, robot ? skin : plate ? steel : wear === 'shirt' || wear === 'apron' ? skin : tint, { edge: 0 });
    B.ball(k.end, 0.05, skin); hands[i] = k.end;
  }
  if (o.weapon && o.weapon !== 'fists') weapon(B, o, hands[1], arm, sp, sw, t);
  if (o.cape) { // cloth behind him, lifted by his speed
    const c = on(o.cape === true ? mix(o.tint ?? '#a03a34', '#5a1f28', 0.5) : o.cape), fly = 0.07 + sp * 0.2 + Math.sin(t * 7) * 0.012 * (0.4 + sp) + (air > 0 ? 0.12 : 0), low = 0.17 + sp * 0.12 + (air > 0 ? 0.2 : 0), wv = Math.sin(t * 5) * 0.02;
    B.poly([[chest[0] - 0.06, -0.13, Z(0.66)], [chest[0] - 0.06, 0.13, Z(0.66)], [chest[0] - 0.1 - fly * 0.6, 0.185, Z(0.42)], [-0.1 - fly, 0.17 + wv, low], [-0.12 - fly, 0.02, low - 0.025], [-0.1 - fly, -0.17 + wv, low], [chest[0] - 0.1 - fly * 0.6, -0.185, Z(0.42)]], c, { near: -0.12 });
  }
  if (o.pack) B.cap([chest[0] - 0.16, 0, Z(0.46)], [chest[0] - 0.15, 0, Z(0.6)], 0.105, 0.09, on(o.pack === true ? '#9a6b42' : o.pack));

  // the head: a ball, hair behind it, eyes that slide round it, a hat
  const [hf, , hz] = head, dark = L.ink;
  B.ball(head, R, skin, { edge: 0.5 }); B.parts[B.parts.length - 1].face = true;
  if (robot) {
    B.cap([hf, -0.11, hz + 0.02], [hf, 0.11, hz + 0.02], 0.1, 0.1, skin, { near: -0.2 });
    for (const i of [-1, 1]) B.eye(hf + R * 0.93, i * 0.065, hz + 0.01, 0.034, on(o.eye ?? '#59f0ff'), { tall: 1, from: 0 });
    B.cap([hf, 0, hz + R], [hf, 0, hz + R + 0.07], 0.012, 0.012, steel); B.ball([hf, 0, hz + R + 0.09], 0.032, on(o.eye ?? '#ff7b4a'));
    return;
  }
  const dl = side ? (B.cy >= 0 ? 0.5 : -0.5) : 0, cd = Math.cos(dl), sd = Math.sin(dl), F = (f, w) => [hf + f * cd - w * sd, f * sd + w * cd]; // from the side he looks a little our way
  const shut = (t % 3.7) > 3.58 || hurt > 0.5, look = 0.4;
  for (const i of [-1, 1]) B.eye(...F(Math.cos(look) * R * 0.95, i * Math.sin(look) * R * 0.98), hz - 0.034, 0.024, dark, { tall: shut ? 0.25 : 1.6, glint: shut ? 0 : 1, from: 0 });
  B.ball([...F(R * 0.97, 0), hz - 0.068], 0.026, skin, { near: 0.02, edge: 0.3, bare: B.sy > 0.3 });
  if (o.beard) B.cap([...F(0.09, -0.05), hz - 0.115], [...F(0.09, 0.05), hz - 0.115], 0.08, 0.08, hair, { edge: 0.4, near: 0.01 });
  const hat = o.hat ?? 'none', cut = hz + 0.055, bare = hat === 'none' || hat === 'band' || hat === 'bunny' || hat === 'crown';
  if (hat !== 'hood' && !o.bald) { // hair: a ball behind, a cap of it on top, cut above the brow
    B.ball([hf - 0.05, 0, hz + 0.02], R * 1.02, hair, { edge: 0.4 });
    if (bare) { B.dome(hz + 0.05, R * 1.04, 0.2, hair, { near: 0.1, f: -0.008, edge: 0.35 }); B.cap([...F(R * 0.8, -0.075), hz + 0.078], [...F(R * 0.86, 0.06), hz + 0.042], 0.05, 0.036, hair, { near: 0.13, edge: 0.3 }); B.cap([hf - 0.03, 0, hz + R * 0.98], [hf - 0.13 - sp * 0.03, 0.01, hz + R * 1.13], 0.05, 0.018, hair, { edge: 0.2, near: 0.02 }); }
    if (o.long) B.cap([hf - 0.09, 0, hz], [hf - 0.13 - sp * 0.05, 0, hz - 0.17], 0.12, 0.09, hair, { edge: 0.3 });
  }
  if (hat === 'band') B.disc(hz + 0.035, R * 1.1, on(o.hatTint ?? '#c43c35'), { near: 0.08 });
  if (hat === 'cap') { B.dome(cut, R * 1.07, 0.2, hatC); B.cap([hf + R * 0.95, -0.07, cut], [hf + R * 0.95, 0.07, cut], 0.036, 0.036, hatC, { near: 0.14 }); }
  if (hat === 'beanie') { B.dome(cut, R * 1.08, 0.24, hatC); B.disc(cut + 0.005, R * 1.1, L.glow(hatC, 0.4), { near: 0.1 }); B.ball([hf - 0.01, 0, cut + R * 1.12], 0.05, L.glow(hatC, 0.6)); }
  if (hat === 'straw') { B.disc(cut + 0.02, R * 1.6, hatC); B.dome(cut + 0.035, R * 0.92, 0.2, hatC, { near: 0.13, tall: 0.86 }); }
  if (hat === 'top') { B.disc(cut + 0.02, R * 1.45, hatC); B.cap([hf, 0, cut + 0.06], [hf - 0.01, 0, cut + 0.2], R * 0.82, R * 0.86, hatC, { near: 0.14 }); }
  if (hat === 'wizard') { B.disc(cut + 0.015, R * 1.6, hatC); B.cap([hf, 0, cut + 0.06], [hf - 0.13, 0.02, cut + 0.33], R * 0.8, 0.02, hatC, { near: 0.14 }); }
  if (hat === 'helm' || hat === 'horns') { B.dome(cut - 0.01, R * 1.09, 0.3, steel); B.cap([hf + R * 1.02, 0, cut + 0.03], [hf + R * 1.06, 0, cut - 0.07], 0.022, 0.018, steel, { near: 0.16, bare: B.sy < -0.2, edge: B.sy < -0.2 ? 0 : 0.6 }); }
  if (hat === 'horns') for (const i of [-1, 1]) B.cap([hf, i * R, cut + 0.05], [hf + 0.02, i * (R + 0.1), cut + 0.17], 0.04, 0.012, on('#efe4c8'), { near: 0.1 });
  if (hat === 'crown') { B.disc(cut + 0.05, R * 0.94, on(o.hatTint ?? '#f4c23f')); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; B.cap([hf + Math.cos(a) * R * 0.86, Math.sin(a) * R * 0.86, cut + 0.06], [hf + Math.cos(a) * R * 0.92, Math.sin(a) * R * 0.92, cut + 0.135], 0.036, 0.012, on(o.hatTint ?? '#f4c23f'), { near: 0.12 }); } }
  if (hat === 'hood') { B.ball([hf - 0.05, 0, hz + 0.01], R * 1.16, hatC); B.dome(hz + 0.05, R * 1.14, 0.42, hatC, { near: 0.1, f: -0.01 }); B.cap([hf - 0.12, 0, hz + 0.1], [hf - 0.23 - sp * 0.05, 0, hz + 0.06], 0.1, 0.035, hatC, { edge: 0.3 }); }
  if (hat === 'bunny') for (const i of [-1, 1]) B.cap([hf - 0.02, i * 0.07, hz + R * 0.9], [hf - 0.05 - sp * 0.1, i * 0.1, hz + R + 0.2], 0.04, 0.045, hatC, { near: 0.05 });
  if (o.scarf) { const c = on(o.scarf === true ? '#d8483c' : o.scarf), wv = Math.sin(t * 8) * 0.03; B.cap([chest[0] + 0.015, -0.06, Z(0.64)], [chest[0] + 0.015, 0.06, Z(0.64)], 0.062, 0.062, c, { near: 0.05 }); B.cap([chest[0] - 0.08, 0.05, Z(0.66)], [chest[0] - 0.2 - sp * 0.09, 0.07 + wv, Z(0.6 + sp * 0.05) + wv], 0.04, 0.034, c, { edge: 0.4 }); B.cap([chest[0] - 0.2 - sp * 0.09, 0.07 + wv, Z(0.6 + sp * 0.05) + wv], [chest[0] - 0.27 - sp * 0.16, 0.05 - wv, Z(0.54 + sp * 0.09) - wv], 0.034, 0.038, c, { edge: 0 }); }
}
// A stroke in time (craft/fighting.md): it lands early (k 0.3), goes through, comes home. From above it sweeps round him, from the side it comes over.
function strokeArm(k, side) {
  const go = k < 0.3 ? -0.35 + 1.35 * Math.pow(k / 0.3, 0.7) : lerp(1, 0.55, clamp((k - 0.3) / 0.7)), a = side ? lerp(2.2, -0.5, clamp((go + 0.35) / 1.35)) : lerp(2.1, -1.15, clamp((go + 0.35) / 1.35));
  return { a, side, push: Math.sin(clamp(k / 0.6) * Math.PI), twist: side ? 0.5 * Math.sin(clamp(k * 1.6) * Math.PI) : lerp(-0.7, 0.8, clamp((go + 0.35) / 1.35)), hand: side ? [Math.cos(a) * 0.23, 0.12, Math.sin(a) * 0.23 + 0.05] : [Math.cos(a) * 0.23, Math.sin(a) * 0.23, 0.01] };
}
function weapon(B, o, h, arm, sp, sw, t) {
  const on = B.L.on, wood = on('#8a5b38'), steel = on('#d6dee6'), gold = on('#e0ac3e'), name = o.weapon;
  let d; // which way it points
  if (arm) d = arm.side ? [Math.cos(arm.a - 0.15), 0.05, Math.sin(arm.a - 0.15)] : [Math.cos(arm.a), Math.sin(arm.a), 0.12];
  else if (o.warn) d = [-0.35, 0.1, 0.93];
  else if (o.air != null) d = [0.35, 0.25, 0.9];
  else if (name === 'spear' || name === 'staff' || name === 'broom' || name === 'spade' || name === 'net') d = [0.16 + sp * 0.35, 0, 0.95];
  else d = [0.72 + sw * 0.1 * sp, 0.12, 0.55 - sp * 0.2];
  const n = Math.hypot(...d); d = d.map((v) => v / n);
  const at = (k, f = 0, z = 0) => [h[0] + d[0] * k + f, h[1] + d[1] * k, h[2] + d[2] * k + z], x = { near: 0.03, edge: 0.6 };
  if (name === 'basket') { B.cap([0.3, 0, h[2] - 0.05], [0.3, 0, h[2] + 0.02], 0.17, 0.21, on(o.weaponTint ?? '#c08a4c'), { near: 0.05 }); B.disc(h[2] + 0.1, 0.215, on('#7a5230'), { f: 0.3, near: 0.2 }); return; }
  if (name === 'sword') { B.cap(at(0.06), at(0.46), 0.036, 0.022, steel, x); B.cap(at(0.05, d[2] * 0.075, -d[0] * 0.075), at(0.05, -d[2] * 0.075, d[0] * 0.075), 0.02, 0.02, gold, x); return; }
  if (name === 'wand') { B.cap(at(-0.03), at(0.26), 0.016, 0.012, wood, x); B.ball(at(0.29), 0.034, on(o.weaponTint ?? '#ffe27a'), x); return; }
  if (name === 'torch') { B.cap(at(-0.04), at(0.24), 0.022, 0.028, wood, x); const f = Math.sin(t * 21) * 0.012; B.ball(at(0.3), 0.06 + f, on('#ff9a34'), { near: 0.04, edge: 0 }); B.ball(at(0.31, 0, 0.02), 0.032, '#fff0a8', { near: 0.05, edge: 0, bare: 1 }); return; }
  if (name === 'club') { B.cap(at(-0.03), at(0.4), 0.026, 0.066, wood, x); return; }
  const long = name === 'axe' || name === 'hammer' ? 0.38 : 0.52;
  B.cap(at(name === 'axe' || name === 'hammer' || arm ? -0.08 : -0.3), at(long), 0.02, 0.02, wood, x);
  const px = -d[2], pz = d[0]; // square to the shaft
  if (name === 'spear') B.cap(at(long), at(long + 0.15), 0.036, 0.004, steel, x);
  if (name === 'staff') B.ball(at(long + 0.03), 0.055, on(o.weaponTint ?? '#6fd6e8'), x);
  if (name === 'axe') B.poly([at(long - 0.13, px * -0.02, pz * -0.02), at(long + 0.01, px * -0.02, pz * -0.02), at(long + 0.05, -px * 0.15, -pz * 0.15), at(long - 0.05, -px * 0.18, -pz * 0.18), at(long - 0.16, -px * 0.14, -pz * 0.14)], steel, x);
  if (name === 'hammer') B.cap(at(long - 0.03, px * 0.1, pz * 0.1), at(long - 0.03, -px * 0.1, -pz * 0.1), 0.058, 0.058, steel, x);
  if (name === 'spade') B.cap(at(long), at(long + 0.12), 0.06, 0.045, steel, x);
  if (name === 'broom') B.cap(at(long), at(long + 0.15), 0.035, 0.085, on('#e0b652'), x);
  if (name === 'net') { B.ball(at(long + 0.11), 0.125, on('#eef3f0'), { ...x, a: 0.55 }); B.ball(at(long + 0.11), 0.085, on('#ffffff'), { bare: 1, edge: 0, a: 0.35, near: 0.05 }); }
}

/* ---- beasts on four legs ---- one row a kind, in heights of the beast */
const BEASTS = {
  //       hip z   rump [f z r]        chest [f z r]       head [f z r]        snout [f z r]       tail [df dz r]     leg r  colours: coat, dark, light
  wolf: { leg: 0.44, rump: [-0.34, 0.56, 0.17], chest: [0.24, 0.59, 0.21], head: [0.52, 0.82, 0.17], snout: [0.73, 0.77, 0.075], tail: [-0.36, -0.08, 0.075], lr: 0.062, c: ['#8d929c', '#5b606d', '#e4e2dc'], ears: 'up' },
  fox: { leg: 0.38, rump: [-0.32, 0.5, 0.15], chest: [0.22, 0.53, 0.18], head: [0.48, 0.8, 0.18], snout: [0.7, 0.74, 0.06], tail: [-0.46, 0.02, 0.12], lr: 0.052, c: ['#e2752f', '#7c3a22', '#fff2e0'], ears: 'up', tip: true },
  dog: { leg: 0.4, rump: [-0.3, 0.53, 0.16], chest: [0.22, 0.55, 0.19], head: [0.46, 0.82, 0.18], snout: [0.66, 0.76, 0.085], tail: [-0.26, 0.24, 0.05], lr: 0.06, c: ['#c98d50', '#7b4b26', '#f6e4c8'], ears: 'flop' },
  cat: { leg: 0.36, rump: [-0.28, 0.46, 0.15], chest: [0.2, 0.47, 0.16], head: [0.38, 0.78, 0.22], snout: [0.55, 0.71, 0.06], tail: [-0.24, 0.36, 0.05], lr: 0.05, c: ['#7d8796', '#4e5666', '#f2f2ef'], ears: 'up' },
  boar: { leg: 0.34, rump: [-0.36, 0.56, 0.25], chest: [0.2, 0.6, 0.3], head: [0.58, 0.56, 0.2], snout: [0.82, 0.46, 0.1], tail: [-0.16, 0.05, 0.03], lr: 0.075, c: ['#7c5a45', '#4a3530', '#c8a98c'], ears: 'up', tusk: true, bristle: true },
  bear: { leg: 0.36, rump: [-0.36, 0.55, 0.28], chest: [0.2, 0.62, 0.3], head: [0.56, 0.78, 0.2], snout: [0.77, 0.7, 0.095], tail: [-0.1, 0.02, 0.05], lr: 0.11, c: ['#7a5239', '#4d3226', '#c99f78'], ears: 'round' },
  sheep: { leg: 0.32, rump: [-0.24, 0.56, 0.27], chest: [0.16, 0.58, 0.28], head: [0.5, 0.74, 0.15], snout: [0.64, 0.66, 0.09], tail: [-0.12, 0.04, 0.08], lr: 0.055, c: ['#f4efe2', '#4a4350', '#4a4350'], ears: 'flop', wool: true },
  deer: { leg: 0.44, rump: [-0.28, 0.58, 0.15], chest: [0.2, 0.6, 0.17], head: [0.42, 0.88, 0.12], snout: [0.57, 0.83, 0.06], tail: [-0.12, 0.08, 0.05], lr: 0.042, c: ['#b77a48', '#6a4530', '#f3e2c6'], ears: 'flop', horn: true },
  rat: { leg: 0.24, rump: [-0.3, 0.46, 0.27], chest: [0.16, 0.42, 0.22], head: [0.46, 0.5, 0.18], snout: [0.68, 0.42, 0.07], tail: [-0.62, -0.18, 0.035], lr: 0.05, c: ['#8a7f86', '#5b5059', '#e8a6a6'], ears: 'round' },
};
function beast(B, o, K) {
  const L = B.L, on = L.on, coat = on(o.tint || K.c[0]), dark = on(o.tint ? mix(o.tint, '#251f2c', 0.45) : K.c[1]), light = on(o.tint ? mix(o.tint, '#fff6e6', 0.62) : K.c[2]), t = o.t || 0, sp = clamp(o.speed ?? 0), ph = o.phase || 0, run = sp > 0.6;
  const hop = run ? Math.abs(Math.sin(ph * TAU)) * 0.09 * sp : 0, rock = run ? Math.cos(ph * TAU) * 0.07 : 0, breath = Math.sin(t * 2.6) * 0.006, w = o.warn || 0, bite = o.strike != null ? Math.sin(clamp(o.strike / 0.55) * Math.PI) : 0, crouch = w * 0.08, zq = 1 - 0.18 * (o.squash || 0);
  const Z = (z, end) => (z + hop + breath - crouch * (end > 0 ? 1.4 : 0.6) + rock * end) * zq, fw = bite * 0.16 - w * 0.1;
  const rump = [K.rump[0] + fw * 0.4, 0, Z(K.rump[1], -1)], chest = [K.chest[0] + fw * 0.8, 0, Z(K.chest[1], 1)], nod = Math.sin(ph * TAU * 2) * 0.02 * sp - w * 0.13 + bite * 0.03, head = [K.head[0] + fw * 1.4, 0, Z(K.head[1], 1) + nod], sn = [K.snout[0] + fw * 1.4, 0, Z(K.snout[1], 1) + nod * 1.2];
  const gait = run ? { bl: 0, br: 0.12, fl: 0.5, fr: 0.62 } : { bl: 0, br: 0.5, fl: 0.25, fr: 0.75 }, st = (run ? 0.3 : 0.17) * Math.min(1, sp * 1.6), leg = K.leg;
  for (const [n, f, s] of [['bl', rump[0] - 0.02, -1], ['br', rump[0] - 0.02, 1], ['fl', chest[0] + 0.05, -1], ['fr', chest[0] + 0.05, 1]]) {
    const back = n[0] === 'b', p = sp > 0.02 ? foot(ph + gait[n], st, 0.13 * Math.min(1, sp * 1.5)) : [0, 0], y = s * (back ? K.rump[2] : K.chest[2]) * 0.55, a = [f, y, Z(leg + 0.03, back ? -1 : 1)], k = joint(a, [f + p[0] - (back ? 0.03 : 0), y, 0.035 + p[1]], leg * 0.55, leg * 0.55, back ? [-1, 0, 0] : [0.6, 0, 0]);
    B.cap(a, k.mid, K.lr * 1.35, K.lr, K.wool ? dark : coat, { edge: 0.4 }); B.cap(k.mid, k.end, K.lr, K.lr * 0.85, K.wool ? dark : coat, { edge: 0 }); B.cap(k.end, [k.end[0] + K.lr * 0.7, y, 0.032 + p[1]], K.lr * 0.95, K.lr * 0.8, dark, { edge: 0.35 });
  }
  if (K.wool) { const ball = [[-0.34, 0, 0.6], [-0.14, 0.12, 0.72], [-0.14, -0.12, 0.72], [0.1, 0.13, 0.74], [0.1, -0.13, 0.74], [0.26, 0, 0.68], [-0.05, 0.2, 0.52], [-0.05, -0.2, 0.52], [0.2, 0.16, 0.54], [0.2, -0.16, 0.54], [-0.28, 0.14, 0.5], [-0.28, -0.14, 0.5]]; B.cap(rump, chest, 0.25, 0.26, coat, { edge: 0 }); for (const b of ball) B.ball([b[0], b[1], Z(b[2], b[0] * 3)], 0.17, coat, { edge: 0.18 }); } else {
    B.cap(rump, chest, K.rump[2], K.chest[2], coat, { edge: 0.35 }); B.cap([rump[0] + 0.05, 0, rump[2] - K.rump[2] * 0.42], [chest[0] + 0.02, 0, chest[2] - K.chest[2] * 0.36], K.rump[2] * 0.66, K.chest[2] * 0.72, light, { edge: 0, near: -0.03 });
  }
  B.cap([chest[0] + 0.04, 0, chest[2] + 0.05], head, K.chest[2] * 0.72, K.head[2] * 0.8, K.wool ? dark : coat, { edge: 0 });
  if (K.bristle) for (let i = 0; i < 6; i++) { const f = lerp(rump[0] - 0.05, chest[0] + 0.22, i / 5), z = lerp(rump[2] + K.rump[2], chest[2] + K.chest[2], i / 5) - (i === 5 ? 0.06 : 0); B.cap([f, 0, z - 0.02], [f - 0.05, 0, z + 0.06], 0.045, 0.012, dark, { edge: 0.2, near: 0.05 }); }
  const wag = Math.sin(t * (sp ? 9 : 4)) * 0.06, T = K.tail, t0 = [rump[0] - K.rump[2] * 0.8, 0, rump[2] + K.rump[2] * 0.35], t1 = [t0[0] + T[0] * 0.6, wag * 0.6, t0[2] + T[1] * 0.6 + sp * 0.03], t2 = [t0[0] + T[0], wag, t0[2] + T[1] * 1.15 + sp * 0.09];
  B.cap(t0, t1, T[2] * 0.75, T[2], coat, { edge: 0.4 }); B.cap(t1, t2, T[2], T[2] * 0.4, K.tip ? light : coat, { edge: 0 });
  const face = K.wool ? dark : coat, r = K.head[2];
  B.ball(head, r, face, { edge: 0.45 }); B.parts[B.parts.length - 1].face = true;
  B.cap([lerp(head[0], sn[0], 0.35), 0, lerp(head[2], sn[2], 0.5)], sn, K.snout[2] * 1.35, K.snout[2], K.wool ? face : light, { edge: 0.35 });
  if (bite > 0.2 || w > 0.3) B.cap([lerp(head[0], sn[0], 0.5), 0, sn[2] - 0.07], [sn[0] - 0.02, 0, sn[2] - 0.05 - 0.07 * Math.max(bite, w * 0.6)], K.snout[2] * 0.7, K.snout[2] * 0.6, dark, { edge: 0.3, near: -0.03 });
  B.eye(sn[0] + K.snout[2] * 0.8, 0, sn[2] + 0.03, 0.035, L.ink, { tall: 0.8, glint: 0, from: -0.25 });
  for (const i of [-1, 1]) {
    B.eye(head[0] + r * 0.72, i * r * 0.62, head[2] + r * 0.22, K.wool ? 0.03 : 0.028, K.wool ? '#fff7e6' : L.ink, { tall: 1.3, glint: K.wool ? 0 : 1, from: -0.12 });
    if (w > 0.2) B.eye(head[0] + r * 0.74, i * r * 0.62, head[2] + r * 0.22, 0.03, '#ffd24a', { tall: 1, glint: 0, from: -0.12 });
    const e0 = [head[0] - r * 0.15, i * r * 0.62, head[2] + r * 0.62];
    if (K.ears === 'up') B.cap(e0, [e0[0] - 0.03 - sp * 0.06 - w * 0.08, i * r * 0.85, e0[2] + r * 0.85 - w * 0.06], r * 0.36, 0.018, dark, { edge: 0.45 });
    if (K.ears === 'round') B.ball([e0[0], i * r * 0.8, e0[2] + r * 0.12], r * 0.38, dark, { edge: 0.45 });
    if (K.ears === 'flop') B.cap([e0[0], i * r * 0.85, e0[2] - r * 0.1], [e0[0] - 0.03 - sp * 0.05, i * r * 1.35, e0[2] - r * 0.75 + sp * 0.04], r * 0.3, r * 0.34, K.wool ? face : dark, { edge: 0.45 });
    if (K.tusk) B.cap([sn[0] - 0.04, i * 0.085, sn[2] - 0.02], [sn[0] + 0.05, i * 0.12, sn[2] + 0.09], 0.028, 0.008, on('#f8efd8'), { near: 0.05, edge: 0.5 });
    if (K.horn) { const b = [head[0] - 0.02, i * 0.05, head[2] + 0.1], m = [b[0] - 0.05, i * 0.17, b[2] + 0.16]; B.cap(b, m, 0.022, 0.018, on('#e2cfa8'), { edge: 0.4 }); B.cap(m, [m[0] + 0.07, i * 0.2, m[2] + 0.14], 0.018, 0.01, on('#e2cfa8'), { edge: 0.4 }); B.cap(m, [m[0] - 0.08, i * 0.24, m[2] + 0.1], 0.016, 0.01, on('#e2cfa8'), { edge: 0.4 }); }
  }
}
/* ---- the rest ---- */
function blob(ctx, x, y, L, o, ghost) { // slime and ghost: one soft body, drawn flat with its own light
  const n = o.size, t = o.t || 0, q = o.squash || 0, sp = clamp(o.speed ?? 0), beat = ghost ? Math.sin(t * 3) * 0.04 : Math.sin((o.phase || 0) * TAU * (sp ? 1 : 0) + (sp ? 0 : t * 3)) * (sp ? 0.13 : 0.035), w = n * 0.56 * (1 - beat * 0.8 + q * 0.3 + (o.warn || 0) * 0.14), h = n * (0.86 + beat - q * 0.3 - (o.warn || 0) * 0.14), c = L.on(o.tint || (ghost ? '#e6ecf6' : '#74c052')), flash = o.flash ? mix(c, '#ffffff', o.flash) : c, base = ghost ? y - n * 0.2 + Math.sin(t * 2.4) * n * 0.05 : y, lean = Math.cos(o.yaw ?? 0) * sp * n * 0.08;
  const p = new Path2D();
  p.moveTo(x - w, base - h * 0.12);
  p.bezierCurveTo(x - w * 1.04, base - h * 0.75, x - w * 0.55 + lean, base - h, x + lean, base - h);
  p.bezierCurveTo(x + w * 0.55 + lean, base - h, x + w * 1.04, base - h * 0.75, x + w, base - h * 0.12);
  if (ghost) { for (let i = 0; i < 4; i++) { const a = x + w - (i * w) / 2; p.quadraticCurveTo(a - w * 0.13, base + n * 0.16 + Math.sin(t * 5 + i) * n * 0.05, a - w * 0.5, base - h * 0.06 + (i % 2) * n * 0.03); } } else p.bezierCurveTo(x + w * 0.9, base + h * 0.1, x - w * 0.9, base + h * 0.1, x - w, base - h * 0.12);
  p.closePath();
  const line = Math.max(1.3, n * 0.045);
  ctx.save(); ctx.globalAlpha *= (o.a ?? 1) * (ghost ? 0.9 : 0.95); ctx.strokeStyle = L.ink; ctx.lineWidth = line * 2; ctx.lineJoin = 'round'; ctx.stroke(p);
  const g = ctx.createLinearGradient(x - w, base - h, x + w * 0.6, base); g.addColorStop(0, L.glow(flash, 0.55)); g.addColorStop(0.45, flash); g.addColorStop(1, L.shade(flash, 0.42)); ctx.fillStyle = g; ctx.fill(p);
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(x - w * 0.42 + lean, base - h * 0.72, w * 0.2, h * 0.1, -0.6, 0, TAU); ctx.fill();
  const cs = Math.cos(o.yaw ?? Math.PI / 2), sn = Math.sin(o.yaw ?? Math.PI / 2), ex = x + cs * w * 0.42 + lean * 0.7, ey = base - h * 0.5 + (o.pitch > 0.3 ? sn * h * 0.12 : 0), r = n * 0.065;
  if (sn > -0.5) for (const i of [-1, 1]) { const e = ex + i * w * 0.27 * (1 - Math.abs(cs) * 0.25); ctx.fillStyle = L.ink; ctx.beginPath(); ctx.ellipse(e, ey, r, r * (o.hurt > 0.4 ? 0.3 : 1.35), 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(e - r * 0.3, ey - r * 0.5, r * 0.4, 0, TAU); ctx.fill(); }
  if (sn > -0.5) { ctx.fillStyle = L.ink; ctx.beginPath(); ctx.ellipse(ex, ey + h * 0.17, r * (0.9 + (o.warn || 0)), r * (0.35 + (o.warn || 0) * 1.6), 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const FLYERS = { bat: ['#5d5272', '#3c3450', '#8d7da8'], bird: ['#4f8fc4', '#2f5f90', '#f2e6cf'], bee: ['#f3c23e', '#3b2f35', '#e9f6ff'], crow: ['#3f4356', '#282b3a', '#5a6078'] };
function flyer(B, o) {
  const K = FLYERS[o.body] ?? FLYERS.bat, L = B.L, on = L.on, c = on(o.tint || K[0]), dark = on(o.tint ? mix(o.tint, '#1d1a28', 0.45) : K[1]), light = on(K[2]), t = o.t || 0, bee = o.body === 'bee', flap = Math.sin(t * (bee ? 60 : 17)), up = 0.55 + Math.sin(t * 4) * 0.05, w = o.warn || 0, roll = B.pitch < 0.3 ? 0.22 : 0;
  B.cap([-0.16, 0, up - 0.03], [0.1, 0, up], bee ? 0.24 : 0.17, 0.22, c, { edge: 0.4 });
  if (bee) for (const f of [-0.2, -0.02]) B.cap([f, 0, up], [f - 0.01, 0, up], 0.232, 0.232, dark, { edge: 0, near: 0.01 });
  B.ball([0.26, 0, up + 0.12], 0.2, bee ? dark : c, { edge: 0.45 }); B.parts[B.parts.length - 1].face = true;
  for (const i of [-1, 1]) {
    B.eye(0.42, i * 0.09, up + 0.15, 0.042, bee ? '#fff' : L.ink, { tall: 1.3, from: -0.1 });
    const z = up + 0.1 + flap * 0.26 + roll * (i > 0 ? -0.2 : 1.2), m = [-0.05, i * 0.42, z + 0.1], e = [-0.18, i * 0.72, z + flap * 0.12];
    if (bee) B.cap([0, i * 0.14, up + 0.2], [-0.12, i * 0.42, up + 0.34 + flap * 0.1], 0.07, 0.14, light, { edge: 0.4, a: 0.75 }); else B.poly([[0.1, i * 0.12, up + 0.1], m, e, [-0.24, i * 0.5, z - 0.14], [-0.3, i * 0.3, z - 0.06], [-0.26, i * 0.1, up]], dark, { edge: 0.6 });
    if (o.body === 'bat' || !FLYERS[o.body]) B.cap([0.22, i * 0.1, up + 0.28], [0.2, i * 0.16, up + 0.46], 0.07, 0.01, dark, { edge: 0.4 });
    if (bee) B.cap([0.36, i * 0.06, up + 0.28], [0.46, i * 0.12, up + 0.42], 0.018, 0.026, dark, { edge: 0.3 });
  }
  if (o.body === 'bird' || o.body === 'crow') { B.cap([0.42, 0, up + 0.09], [0.6 + w * 0.05, 0, up + 0.05], 0.06, 0.012, on('#f0a63a'), { edge: 0.5 }); B.cap([-0.28, 0, up], [-0.52, 0, up + 0.05], 0.09, 0.06, dark, { edge: 0.4 }); }
}
function crawler(B, o) {
  const L = B.L, on = L.on, kind = o.body, c = on(o.tint || { beetle: '#4f7f9a', spider: '#54475e', crab: '#e0603f' }[kind]), dark = L.shade(c, 0.45), t = o.t || 0, sp = clamp(o.speed ?? 0), ph = o.phase || 0, z = 0.34 + Math.sin(t * 3) * 0.01, n = kind === 'spider' ? 4 : 3, w = o.warn || 0;
  for (const i of [-1, 1]) for (let k = 0; k < n; k++) { const f = 0.26 - k * (0.56 / (n - 1)), p = foot(ph * 2 + (k + (i > 0 ? 0.5 : 0)) * 0.5, 0.1 * sp, 0.12 * sp), a = [f * 0.6, i * 0.2, z], e = [f * 1.25 + p[0], i * (kind === 'spider' ? 0.72 : 0.56), 0.02 + p[1]], m = [(a[0] + e[0]) / 2, i * 0.5, z + (kind === 'spider' ? 0.26 : 0.1)]; B.cap(a, m, 0.05, 0.045, dark, { edge: 0.35 }); B.cap(m, e, 0.045, 0.025, dark, { edge: 0 }); }
  if (kind === 'crab') { B.cap([0, -0.2, z + 0.05], [0, 0.2, z + 0.05], 0.25, 0.25, c); for (const i of [-1, 1]) { const g = [0.38 + w * 0.1, i * (0.42 - w * 0.1), z + 0.12 + w * 0.3]; B.cap([0.1, i * 0.34, z], g, 0.06, 0.07, c, { edge: 0.4 }); B.ball([g[0] + 0.05, g[1], g[2] + 0.04], 0.13, c); B.cap([0.2, i * 0.1, z + 0.22], [0.24, i * 0.11, z + 0.38], 0.03, 0.03, c, { edge: 0.4 }); B.ball([0.25, i * 0.11, z + 0.42], 0.06, '#fff8ea'); B.eye(0.31, i * 0.11, z + 0.42, 0.03, L.ink, { glint: 0, from: -0.2 }); } return; }
  B.cap([-0.26, 0, z + 0.08], [0.02, 0, z + 0.06], kind === 'spider' ? 0.29 : 0.27, 0.24, c, { edge: 0.45 }); if (kind === 'beetle') B.cap([-0.44, 0, z + 0.25], [0.1, 0, z + 0.3], 0.02, 0.02, dark, { edge: 0, near: 0.2 });
  B.ball([0.32, 0, z + 0.02], 0.18, kind === 'beetle' ? dark : c, { edge: 0.45 }); B.parts[B.parts.length - 1].face = true;
  for (const i of [-1, 1]) { B.eye(0.47, i * 0.08, z + 0.07, 0.036, kind === 'spider' ? '#ff6a4a' : '#fff8ea', { glint: 0, tall: 1.1, from: -0.1 }); if (kind === 'beetle') B.cap([0.42, i * 0.06, z + 0.1], [0.62, i * 0.16, z + 0.2 + Math.sin(t * 5 + i) * 0.02], 0.018, 0.012, dark, { edge: 0.3 }); }
}
export const BODIES = ['man', 'robot', ...Object.keys(BEASTS), 'slime', 'ghost', ...Object.keys(FLYERS), 'beetle', 'spider', 'crab'];
export const flies = (body) => !!FLYERS[body] || body === 'ghost';

export function figure(ctx, x, y, L, o) {
  const size = o.size ?? 44, pitch = o.pitch ?? PITCH.side, body = BODIES.includes(o.body) ? o.body : 'man', wide = body === 'man' || body === 'robot' ? 0.24 : BEASTS[body] ? 0.5 : 0.42;
  if (o.ground !== false) { const g = o.above ?? 0, k = 1 / (1 + g / size * 0.8); shadow(ctx, x + size * 0.03, y + g, size * wide * k * (pitch > 0.3 ? 1.1 : 1), size * (pitch > 0.3 ? 0.13 : 0.06) * k, L, 0.34 * k * (o.a ?? 1)); }
  if (body === 'slime' || body === 'ghost') { blob(ctx, x, y, L, { ...o, size, pitch }, body === 'ghost'); return; }
  const B = new Body(L, size, o.yaw ?? 0, pitch, o);
  if (o.down) { B.tip = o.down * (Math.PI / 2 - 0.1); B.lift = 0.12 * o.down; }
  if (BEASTS[body]) beast(B, o, BEASTS[body]); else if (FLYERS[body]) flyer(B, { ...o, body }); else if (body === 'beetle' || body === 'spider' || body === 'crab') crawler(B, { ...o, body }); else man(B, { ...o, body });
  B.draw(ctx, x, y, o.a ?? 1);
}
// The clothes of a figure out of the idea's row (`hero`, a foe): only what it says.
export function dress(row = {}) {
  const o = { body: row.body ?? 'man' };
  for (const k of ['tint', 'legs', 'boots', 'skin', 'hair', 'hat', 'hatTint', 'wear', 'cape', 'scarf', 'beard', 'pack', 'long', 'weapon', 'weaponTint', 'eye', 'head']) if (row[k] !== undefined && row[k] !== '') o[k] = row[k];
  if (o.wear === 'leather') { o.wear = 'coat'; o.tint ??= '#8a5f3f'; }
  if (o.wear === 'iron' || o.wear === 'mail') o.wear = 'armour';
  return o;
}
