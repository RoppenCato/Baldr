// How "side" looks: the land as one body with a soft edge and a cap of grass, things that stand on it, the figures, the camera.
import { TAU, at, clamp, out, toward } from '../../base/ease.js';
import { spot } from '../../base/rng.js';
import { back } from '../../look/far.js';
import { DRAW, SOFT, cap } from '../../look/ground.js';
import { figure, dress } from '../../look/figure.js';
import { canvas, crisp, glow, path, round, shadow, solid } from '../../look/ink.js';
import { lightOf, prop } from '../../look/props.js';
import { colourOf, thing } from '../../look/things.js';
import { dark } from '../../look/light.js';
import { mix, see } from '../../look/colour.js';
import * as fx from '../../look/fx.js';
import * as air from '../../look/air.js';
import { N } from './numbers.js';
import { floorUnder } from './rules.js';
const T = N.tile;

// The outline of the solid squares, walked round once, its corners rounded and its long sides a little uneven. Feet and paint agree within a unit.
function outline(l) {
  const on = (x, y) => (y >= l.h ? on(x, l.h - 1) : x < 0 ? on(0, y) : x >= l.w ? on(l.w - 1, y) : y >= 0 && l.cells[y][x] === '#'), next = new Map(), key = (x, y) => x + ',' + y, add = (x0, y0, x1, y1) => { const k = key(x0, y0); (next.get(k) ?? next.set(k, []).get(k)).push([x1, y1]); }, H = l.h + 12, loops = [];
  for (let y = 0; y < H; y++) for (let x = -3; x < l.w + 3; x++) if (on(x, y)) { if (!on(x, y - 1)) add(x, y, x + 1, y); if (x === l.w + 2 || !on(x + 1, y)) add(x + 1, y, x + 1, y + 1); if (y === H - 1) add(x + 1, y + 1, x, y + 1); else if (!on(x, y + 1)) add(x + 1, y + 1, x, y + 1); if (x === -3 || !on(x - 1, y)) add(x, y + 1, x, y); }
  for (const [k, list] of next) while (list.length) { const start = k.split(',').map(Number), loop = [start]; let p = list.pop(); while (p && (p[0] !== start[0] || p[1] !== start[1])) { loop.push(p); p = next.get(key(...p))?.pop(); } loops.push(loop); }
  return path((p) => { for (const q of loops) { const c = q.filter((b, i) => { const a = q[(i + q.length - 1) % q.length], d = q[(i + 1) % q.length]; return (a[0] === b[0]) !== (b[0] === d[0]); }), n = c.length; for (let i = 0; i < n; i++) { const a = c[(i + n - 1) % n], b = c[i], d = c[(i + 1) % n], R = 8, ux = Math.sign(a[0] - b[0]), uy = Math.sign(a[1] - b[1]), vx = Math.sign(d[0] - b[0]), vy = Math.sign(d[1] - b[1]), x = b[0] * T, y = b[1] * T; if (!i) p.moveTo(x + ux * R, y + uy * R); else side(p, c[i - 1][0] * T, c[i - 1][1] * T, x + ux * R, y + uy * R); p.quadraticCurveTo(x, y, x + vx * R, y + vy * R); } side(p, c[n - 1][0] * T, c[n - 1][1] * T, c[0][0] * T + Math.sign(c[n - 1][0] - c[0][0]) * 8, c[0][1] * T + Math.sign(c[n - 1][1] - c[0][1]) * 8); p.closePath(); } });
}
function side(p, x0, y0, x, y) { if (x0 === x || Math.abs(x0 - x) < 0.01) { const d = Math.sign(y - y0), n = Math.floor(Math.abs(y - y0) / 17); for (let i = 1; i < n; i++) { const yy = y0 + d * i * 17; if (Math.abs(yy - y0) < 12) continue; p.quadraticCurveTo(x + (spot(x0, yy | 0, 3) - 0.5) * 6, yy - d * 8, x + (spot(x0, yy | 0, 4) - 0.5) * 3, yy); } } p.lineTo(x, y); }
function land(g, l, L, out0, x0, w, h, s) {
  g.save(); g.clip(out0); const f = g.createLinearGradient(0, 0, 0, h); f.addColorStop(0, L.earth[0]); f.addColorStop(0.7, L.earth[1]); f.addColorStop(1, mix(L.earth[1], L.shadow, 0.5)); g.fillStyle = f; g.fillRect(x0 - 10, 0, w + 20, h);
  for (let y = -40; y < h; y += 74) for (let x = Math.floor(x0 / 96) * 96 - 96; x < x0 + w + 96; x += 96) { const r = spot(x, y, s + 8); g.fillStyle = see(r > 0.5 ? L.shadow : L.lit, r > 0.5 ? 0.1 : 0.06); g.beginPath(); g.ellipse(x + r * 60, y + spot(x, y, s + 9) * 50, 40 + r * 34, 17 + spot(x, y, s + 7) * 15, (r - 0.5) * 0.6, 0, TAU); g.fill(); }
  for (let y = 0; y < h; y += 19) for (let x = Math.floor(x0 / 27) * 27 - 27; x < x0 + w + 27; x += 27) { const r = spot(x, y, s), px = x + r * 20, py = y + spot(x, y, s + 1) * 14, q = spot(x, y, s + 2); if (r < 0.3) { const e = 3 + q * 5; g.fillStyle = see(L.shadow, 0.2); g.beginPath(); g.ellipse(px + 1, py + 1.6, e * 1.1, e * 0.8, 0, 0, TAU); g.fill(); g.fillStyle = mix(L.earth[1], L.stone, 0.45); g.beginPath(); g.ellipse(px, py, e, e * 0.72, 0, 0, TAU); g.fill(); g.fillStyle = see(L.lit, 0.2); g.beginPath(); g.ellipse(px - e * 0.2, py - e * 0.24, e * 0.6, e * 0.34, 0, 0, TAU); g.fill(); } else if (r > 0.72) { g.strokeStyle = see(q > 0.5 ? L.shadow : L.lit, 0.13); g.lineWidth = 2.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + 9, py + 3 * (q - 0.5), px + 14 + q * 10, py + 1); g.stroke(); } }
  g.lineJoin = 'round'; g.strokeStyle = see(L.shadow, 0.2); g.lineWidth = 17; g.stroke(out0); g.lineWidth = 7; g.stroke(out0); g.save(); g.translate(2.4, 2.4); g.strokeStyle = see(L.lit, 0.2); g.lineWidth = 3; g.stroke(out0); g.restore(); g.restore();
  g.strokeStyle = L.ink; g.lineWidth = 2; g.stroke(out0);
}
function plank(g, L, w) { const c = L.glow(L.trunk, 0.3), n = Math.max(1, Math.round(w / 34)); g.strokeStyle = L.ink; for (const x of [7, w - 7]) { solid(g, path((p) => { p.moveTo(x - 3, 7); p.lineTo(x + 3, 7); p.lineTo(x + 1.6, 17); p.lineTo(x - 1.6, 17); p.closePath(); }), L.shade(c, 0.3), 5, L, { line: 1.6 }); } for (let i = 0; i < n; i++) solid(g, path((p) => round(p, (i * w) / n + 0.5, -1, w / n - 1, 9.5, 2.4)), mix(c, L.trunk, spot(i, w, 5) * 0.4), 9, L, { line: 1.8, depth: 0.2 }); }
function spikes(g, L) { const c = L.on('#c9d2da'); for (const x of [-11.5, 0, 11.5]) solid(g, path((p) => { p.moveTo(x - 6, 1); p.lineTo(x, -17 - (x ? 0 : 3)); p.lineTo(x + 6, 1); p.closePath(); }), c, 8, L, { line: 1.7, depth: 0.4 }); }

export function scene() {
  let L, idea, l, line, cam, zoom = 1, view, chunks, mark, props, time = 0, hero, squash = 0, stretch = 0, looks, glad = 0, icon = 'star', tint;
  const X = (v) => (v - cam.x) * zoom, wanted = (s, p) => ({ x: clamp(p.x - view.w / zoom / 2, 0, Math.max(0, s.W - view.w / zoom)), y: tall() ? s.H - view.h / zoom + under() : clamp(p.y - view.h / zoom * 0.62, -400, s.H - view.h / zoom + 24) }), tall = () => view.h / zoom > l.h * T * 1.02, under = () => Math.max(0, (view.h / zoom - l.h * T) * 0.34);
  const W = 120, deep = () => s0.H + Math.max(24, under()) + 8; let s0 = null, wait = 0; // the land is painted in strips and kept, the next ones ahead of him, one at a time
  function strip(i) {
    const H = deep(), dots = Math.min(3, crisp.k), c = canvas((W + 4) * dots, (H + 40) * dots), g = c.getContext('2d'); g.scale(dots, dots); g.translate(2 - i * W, 40); g.beginPath(); g.rect(i * W - 2, -60, W + 4, H + 80); g.clip(); land(g, l, L, line, i * W, W, H, 7); for (let y = 0; y < l.h; y++) for (let x = Math.floor((i * W) / T) - 1; x * T < (i + 1) * W; x++) { const on = (q) => q < 0 ? l.cells[y][0] === '#' && (y === 0 || l.cells[y - 1][0] !== '#') : l.cells[y][Math.min(q, l.w - 1)] === '#' && (y === 0 || l.cells[y - 1][Math.min(q, l.w - 1)] !== '#'); if (on(x) && (!on(x - 1) || x === Math.floor((i * W) / T) - 1)) { let a = x, b = x + 1; if (x < l.w) { while (a > -3 && on(a - 1)) a--; while (b < l.w + 3 && on(b)) b++; cap(g, L, a * T, b * T, y * T, 3, L.top); x = b; } } } for (let y = 0; y < l.h; y++) for (let x = Math.floor((i * W) / T) - 1; x * T < (i + 1) * W + T; x++) if (l.cells[y]?.[x] === '^') { g.save(); g.translate((x + 0.5) * T, (y + 1) * T); spikes(g, L); g.restore(); } else if (l.cells[y]?.[x] === '=') { let a = x, b = x + 1; while (l.cells[y][a - 1] === '=') a--; while (l.cells[y][b] === '=') b++; g.save(); g.translate(a * T, y * T); plank(g, L, (b - a) * T); g.restore(); x = b; }
    chunks.set(i, c); return c;
  }
  return {
    fit(v) { view = v; zoom = v.h > v.w ? N.camera.upright : 1; chunks = new Map(); },
    start(s, look, i) {
      L = look; idea = i; l = s.l; line = outline(l); chunks = new Map(); hero = dress(i.hero); looks = i.foes.map((f) => dress(f)); icon = i.thing ?? 'star'; tint = undefined; glad = 0; squash = stretch = 0; if (!view) return; const seed = s.level + (i.world.seed ?? 1);
      props = []; for (let x = 0; x < l.w; x++) { const y = l.cells.findIndex((r) => r[x] === '#'); if (y < 1 || l.cells[y - 1][x] !== '.') continue; const r = spot(x, seed, 3), flat = l.cells[y][x + 1] === '#' && l.cells[y - 1][x + 1] === '.' && l.cells[y][x - 1] === '#' && l.cells[y - 1]?.[x - 1] === '.'; if (flat && r < 0.36) props.push({ n: L.props[Math.floor(spot(x, seed, 4) * L.props.length)], x: (x + 0.3 + r) * T, y: y * T + 1, k: 0.92 + spot(x, seed, 5) * 0.5, v: x, lift: spot(x, seed, 6) > 0.6 }); }
      cam = wanted(s, s.p); mark = { ...cam };
    },
    toGame: (p) => ({ x: p.x / zoom + cam.x, y: p.y / zoom + cam.y }),
    tick(dt, s, screen) {
      time += dt; squash = Math.max(0, squash - dt * 6); stretch = Math.max(0, stretch - dt * 5); const w = wanted(s, s.p), k = 1 / N.camera.lag; mark = { ...cam }; if (s.p.gone <= 0) { cam.x = toward(cam.x, w.x, k, dt); cam.y = toward(cam.y, w.y, 7, dt); } if (s.end) glad += dt;
      air.step(dt, { w: view.w / zoom, h: view.h / zoom }, L, cam.x - mark.x, cam.y - mark.y);
    },
    event(e, s) {
      const dust = mix(L.ground[2], L.lit, 0.4);
      if (e.e === 'jump') { stretch = 1; squash = 0; fx.puff(e.x, e.y - 2, dust, 4, 4); } else if (e.e === 'land') { const k = clamp(e.hard / 700); squash = 0.35 + k * 0.65; fx.puff(e.x - 8, e.y - 2, dust, 2 + Math.round(k * 4), 3 + k * 3, { vx: -34 }); fx.puff(e.x + 8, e.y - 2, dust, 2 + Math.round(k * 4), 3 + k * 3, { vx: 34 }); } else if (e.e === 'step') fx.puff(e.x - 5, e.y - 2, dust, 1, 2.6); else if (e.e === 'spring') { stretch = 1; fx.ring(e.x, e.y - 12, L.lit, 26, 3, 0.3, 0.5); } else if (e.e === 'take') { const c = L.on(e.heart ? '#ef4b5a' : colourOf(icon) ?? L.accent); fx.ring(e.x, e.y, c, 22, 3); fx.chips(e.x, e.y, [c, '#ffffff', L.lit], 9, 120, { r: 2.1, life: 0.42 }); } else if (e.e === 'hit' || e.e === 'kill') { const c = L.on(e.foe.d.tint ?? L.accent); fx.spark(e.x - e.dir * 6, e.y, '#ffffff', 20); fx.chips(e.x, e.y, [c, L.shade(c, 0.3), L.lit], e.e === 'kill' ? 16 : 9, 190, e.how === 'stomp' ? { up: 60 } : { a: e.dir > 0 ? -0.5 : Math.PI + 0.5 }); if (e.e === 'kill') { fx.ring(e.x, e.y, '#ffffff', 34, 4); fx.word(e.x, e.y - 24, '+20', '#fff1b8', 15); } } else if (e.e === 'hurt') { if (e.pit) return; fx.chips(e.x, e.y, ['#ff6a5a', '#ffffff'], 12, 200); fx.ring(e.x, e.y, '#ff8a70', 36, 4); } else if (e.e === 'warn') fx.word(e.x, e.y - 4, '!', '#ffd34d', 24, { life: 0.5, vx: 0 }); else if (e.e === 'swing') fx.arc({ get x() { return s.p.x; }, get y() { return s.p.y - 20; } }, 44, e.face > 0 ? -1.5 : Math.PI + 1.5, e.face > 0 ? 1.0 : Math.PI - 1.0, '#ffffff', 0.17); else if (e.e === 'goal') { for (const d of [0, 1, 2]) fx.chips(e.x, e.y - 60, [L.accent, '#fff3c4', L.on('#7ed0ff'), L.on('#ff8fb0')], 16, 160 + d * 60, { up: 130, life: 1, r: 3 }); fx.ring(e.x, e.y - 50, '#fff3c4', 60, 5, 0.5); } else if (e.e === 'need') fx.word(e.x, e.y, `${e.n} more`, '#fff', 15, { life: 1.4, vx: 0 }); else if (e.e === 'bump') fx.puff(e.x, e.y, dust, 3, 3);
    },
    draw(ctx, v, s, k, screen) {
      const p0 = at(s.p, k), vw = v.w / zoom, vh = v.h / zoom, ground = (s.H - cam.y) * zoom - T * zoom * 3.2;
      back(ctx, v, L, { x: cam.x, t: time, horizon: clamp(ground, v.h * 0.46, v.h * 0.86) });
      if (L.under || L.indoor) { ctx.fillStyle = see(L.shadow, 0.1); ctx.fillRect(0, 0, v.w, v.h); }
      ctx.save(); ctx.scale(zoom, zoom); ctx.translate(-cam.x, -cam.y);
      for (const q of props) if (q.x > cam.x - 80 && q.x < cam.x + vw + 80) prop(ctx, q.n, q.x, q.y, q.k, L, { t: time, v: q.v, cast: false, push: clamp((26 - Math.abs(q.x - p0.x)) / 26) * clamp(Math.abs(s.p.vx) / 180) * 0.05 * Math.sign(s.p.vx) });
      s0 = s; const i0 = Math.floor(cam.x / W), i1 = Math.floor((cam.x + vw) / W); let fresh = false; for (let i = i0; i <= i1; i++) { let c = chunks.get(i); if (!c) { c = strip(i); fresh = true; } ctx.drawImage(c, i * W - 2, -40, W + 4, deep() + 40); } if (!fresh && --wait < 0) { const next = [1, -1, 2, 3, 4, 5, 6, 7, 8].map((n) => (n < 0 ? i0 + n : i1 + n)).find((i) => i >= 0 && i * W < s.W + W && !chunks.has(i)); if (next !== undefined) { strip(next); wait = 5; } }
      for (const m of s.movers) { const q = at(m, k); shadow(ctx, q.x + m.w / 2 + 3, q.y + 13, m.w / 2, 5, L, 0.2); ctx.save(); ctx.translate(q.x, q.y); plank(ctx, L, m.w); ctx.restore(); }
      if (l.flag) { const f = l.flag, up = s.end ? out(glad * 1.6) : s.taken >= s.need ? 0.35 : 0.12; prop(ctx, 'flag', f.x, f.y + 1, 1, L, { cast: false }); const y = f.y - 20 - up * 56, w = 30; ctx.save(); ctx.translate(f.x + 1.5, y); solid(ctx, path((p) => { p.moveTo(0, 0); for (let i = 1; i <= 6; i++) p.lineTo((i / 6) * w, Math.sin(time * 5 - i * 0.9) * (i / 6) * 3 + i * 0.4); for (let i = 6; i >= 0; i--) p.lineTo((i / 6) * w, 19 - i * 0.6 + Math.sin(time * 5 - i * 0.9) * (i / 6) * 3); p.closePath(); }), L.on(L.accent), 16, L, { line: 1.8, depth: 0.14 }); ctx.restore(); if (s.need && s.taken < s.need) thing(ctx, icon, f.x, f.y - 100 + Math.sin(time * 3) * 2, 9, L); }
      for (const q of s.springs) { const h = 12 + Math.sin(q.t * 26) * q.t * 16; ctx.save(); ctx.translate(q.x, q.y); ctx.strokeStyle = L.ink; ctx.lineWidth = 5.4; ctx.lineCap = 'round'; const d = `M-9 0 L9 ${-h * 0.25} L-9 ${-h * 0.5} L9 ${-h * 0.75} L-9 ${-h}`; ctx.stroke(new Path2D(d)); ctx.strokeStyle = L.on('#cdd5dd'); ctx.lineWidth = 2.6; ctx.stroke(new Path2D(d)); solid(ctx, path((p) => round(p, -14, -h - 6, 28, 7, 3)), L.on(L.accent), 9, L, { line: 1.7 }); ctx.restore(); }
      for (const q of s.things) if (q.on && q.x > cam.x - 30 && q.x < cam.x + vw + 30) { const y = q.y + Math.sin(time * 2.6 + q.x * 0.02) * 2.6; glow(ctx, q.x, y, 21, q.heart ? '#ff9aa4' : L.lit, 0.3 + L.night * 0.2); thing(ctx, q.heart ? 'heart' : icon, q.x, y, 11, L, { wide: icon === 'coin' ? Math.cos(time * 3 + q.x * 0.03) : 1 }); }
      for (const f of s.foes) {
        if (f.dead > 1.4 || f.x < cam.x - 80 || f.x > cam.x + vw + 80) continue; const q = at(f, f.dead ? 1 : k), tell = f.state === 'tell' ? 1 - f.wait / N.foe.charge.tell : 0; if (!f.dead) { const y = floorUnder(s, f.x, f.y - 1, 10, 300); if (y !== null) shadow(ctx, q.x, y + 1.5, f.w * 0.5, 3.6, L, 0.3); }
        figure(ctx, q.x + Math.sin(f.wait * 60) * tell * 1.2, q.y + 1, L, { ...looks[f.d ? idea.foes.indexOf(f.d) : 0], size: f.size, yaw: f.dir > 0 ? 0.35 : Math.PI - 0.35, t: time + f.phase, phase: (f.step / (f.size * 1.25)) % 1, speed: f.mood === 'fly' ? 1 : clamp(Math.abs(f.v ?? 0) / 80), warn: tell, flash: f.hurt > 0 ? clamp(f.hurt / 0.2) : 0, down: f.dead && f.how !== 'stomp' ? clamp(f.dead * 2) : 0, squash: f.dead && f.how === 'stomp' ? 2.6 * clamp(f.dead * 14) : f.hurt > 0 ? 0.5 : 0, a: f.dead ? clamp((f.how === 'stomp' ? 0.45 : 1.2) - f.dead, 0, 0.3) / 0.3 : 1, ground: false });
      }
      const p = s.p; if (!(p.gone > 0 && !p.dead) && (p.grace <= 0 || s.end || Math.sin(p.grace * 38) > -0.35)) {
        const y = floorUnder(s, p0.x, p0.y - 0.5, 16, 330); if (y !== null && !p.dead) { const d = clamp((y - p0.y) / 260); shadow(ctx, p0.x, y + 1.5, 15 * (1 - d * 0.5), 4 * (1 - d * 0.4), L, 0.36 * (1 - d * 0.6)); }
        const run = Math.abs(p.vx) / N.run, w = idea.hero.weapon; figure(ctx, p0.x, p0.y + 1, L, { ...hero, weapon: w, size: 48, yaw: p.face > 0 ? 0.3 : Math.PI - 0.3, t: time, phase: (p.stride / 62) % 1, speed: p.ground ? Math.min(1.15, run) : 0, air: p.ground || p.dead ? 0 : clamp(p.vy / 380, -1, 1) || 0.01, squash: squash * 0.75 - (p.ground ? 0 : stretch * 0.5), strike: p.blow > 0 ? clamp(p.blow / N.blow.time) : null, hurt: p.hurt > 0 ? 1 : 0, flash: p.hurt > 0.2 ? 1 : 0, cheer: s.end > 0.25, down: p.dead ? clamp((0.9 - p.gone) * 2.4) : 0, ground: false });
      }
      fx.draw(ctx, L); fx.drawTop(ctx, L);
      // grass before his feet
      if (SOFT[L.top]) for (let x = Math.floor(cam.x / 17); x * 17 < cam.x + vw + 17; x++) { const c = Math.floor((x * 17) / T), y = c >= 0 && c < l.w ? l.cells.findIndex((r) => r[c] === '#') : -1; if (y > 0 && l.cells[y - 1][c] === '.' && spot(x, y, 8) < 0.5) { const n = L.low[Math.floor(spot(x, y, 9) * L.low.length)]; DRAW[n]?.(ctx, x * 17 + 6, y * T + 2, L, spot(x, y, 10)); } }
      air.draw(ctx, L); // it drifts in the world
      ctx.restore();
      if (L.night > 0.05) dark(ctx, v, L, [{ x: X(p0.x), y: (p0.y - 26 - cam.y) * zoom, r: 150 * zoom, c: '#ffd9a0' }, ...s.things.filter((q) => q.on && q.x > cam.x - 60 && q.x < cam.x + vw + 60).map((q) => ({ x: X(q.x), y: (q.y - cam.y) * zoom, r: 46 * zoom, a: 0.8 })), ...props.filter((q) => lightOf(q.n)).map((q) => ({ x: X(q.x), y: (q.y - 64 * q.k - cam.y) * zoom, r: 110 * zoom, c: '#ffc87a' }))]);
    },
  };
}
export function hud(ctx, view, s, L, o) {
  const { hud: H, idea, bump, lost } = o, y = 10 + view.top; H.hearts(ctx, 10, y, s.hearts, s.most, L, lost);
  let x = view.w - 48; x -= H.chip(ctx, x, y, L, { icon: idea.thing ?? 'star', text: s.need ? `${s.taken}/${s.need}` : `${s.taken}`, right: true, bump }) + 6;
  if (s.left !== null) H.chip(ctx, x, y, L, { text: H.clock(s.left), right: true, warn: s.left < 10 });
  const w = Math.min(150, view.w * 0.3), px = view.w / 2 - w / 2, k = clamp(s.p.x / (s.l.flag?.x ?? s.W)); if (view.w > 480) { H.panel(ctx, px, y + 9, w, 9, L); ctx.fillStyle = L.accent; ctx.beginPath(); ctx.roundRect(px + 2, y + 11, Math.max(5, (w - 4) * k), 5, 2.5); ctx.fill(); }
}
