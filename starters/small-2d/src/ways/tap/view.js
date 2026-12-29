// How "tap" looks: the place behind, a strip of ground, what falls with its shadow under it, the one who catches or gathers.
import { TAU, at, clamp, out } from '../../base/ease.js';
import { spot } from '../../base/rng.js';
import { back } from '../../look/far.js';
import { DRAW, SOFT, cap } from '../../look/ground.js';
import { dress, figure } from '../../look/figure.js';
import { glow, kept, shadow, words } from '../../look/ink.js';
import { prop } from '../../look/props.js';
import { colourOf, thing } from '../../look/things.js';
import { dark } from '../../look/light.js';
import { mix, see } from '../../look/colour.js';
import * as fx from '../../look/fx.js';
import * as air from '../../look/air.js';
import { N } from './numbers.js';
import { times } from './rules.js';
export function scene() {
  let L, idea, view, time = 0, hero, props = [], flying = [], basket = [], bump = 0, off = 0, strip = null, wind = 0;
  return {
    fit(v) { view = v; strip = null; },
    start(s, look, i) { L = look; idea = i; hero = dress(i.hero); flying = []; if (!s.level) basket = []; strip = null; const n = i.world.seed ?? 3; props = []; for (let k = -6; k < 26; k++) { const x = k * 52 + spot(k, n) * 30, low = Math.abs(x - s.W / 2) < 90; if (spot(k, n, 2) < 0.7) props.push({ n: L.props[Math.floor(spot(k, n, 3) * L.props.length)], x, k: (low ? 0.8 : 1) + spot(k, n, 4) * 0.45, y: -6 - spot(k, n, 5) * 6, v: k + 9 }); } },
    toGame: (p) => ({ x: p.x - off, y: p.y }),
    tick(dt, s) { time += dt; bump = Math.max(0, bump - dt * 6); wind = Math.sin(time * 0.5) * 0.02; air.step(dt, view, L); for (const f of flying) f.t += dt; flying = flying.filter((f) => { if (f.t < 0.34) return true; basket.push(f.row.thing); if (basket.length > 7) basket.shift(); bump = 1; return false; }); },
    event(e, s) {
      const X = e.x + off; if (e.e === 'take') { const c = L.on(e.drop.row.tint ?? colourOf(e.drop.row.thing) ?? L.accent); fx.ring(X, e.y, c, e.great ? 46 : 32, e.great ? 5 : 3.6); fx.chips(X, e.y, [c, L.glow(c, 0.5), '#ffffff'], e.great ? 20 : 12, 170, { up: 60 }); fx.word(X, e.y - 22, '+' + e.n, '#fff6d6', e.k > 1 ? 19 : 16); if (e.great) fx.word(view.w / 2, view.h * 0.32, `${times(s)} times!`, '#ffe08a', 30, { life: 1, vx: 0 }); if (s.take === 'tap') flying.push({ x: X, y: e.y, row: e.drop.row, t: 0, r: e.drop.r }); else { basket.push(e.drop.row.thing); if (basket.length > 7) basket.shift(); bump = 1; } } else if (e.e === 'hurt') { if (e.miss) { splat(e, X); return; } fx.chips(X, e.y, ['#ff6a5a', '#3a2a2a', '#ffffff'], 16, 220); fx.ring(X, e.y, '#ff8a70', 44, 5); } else if (e.e === 'miss') splat(e, X); else if (e.e === 'rise') fx.puff(X, e.y, mix(L.ground[2], L.lit, 0.3), 4, 5); else if (e.e === 'empty') fx.ring(X, e.y, '#ffffff', 13, 2, 0.22); else if (e.e === 'step') fx.puff(X, e.y, mix(L.ground[2], L.lit, 0.4), 1, 2.6); else if (e.e === 'goal') for (const d of [0, 1, 2]) fx.chips(X, e.y, [L.accent, '#fff3c4', L.on('#7ed0ff'), L.on('#ff8fb0')], 16, 160 + d * 60, { up: 130, life: 1, r: 3 });
      function splat(q, x) { const c = L.on(q.drop.row.tint ?? colourOf(q.drop.row.thing) ?? L.accent); fx.puff(x, q.y - 4, mix(L.ground[2], L.lit, 0.4), 5, 5); fx.chips(x, q.y - 6, [c, L.shade(c, 0.3)], 5, 90); }
    },
    draw(ctx, v, s, k) {
      off = (v.w - s.W) / 2; const floor = s.floor, p = at(s.p, k); back(ctx, v, L, { x: 40 + Math.sin(time * 0.08) * 12, t: time, horizon: floor + 12 });
      for (const q of props) if (q.x + off > -80 && q.x + off < v.w + 80) prop(ctx, q.n, q.x + off, floor + q.y + 4, q.k, L, { t: time, v: q.v, push: wind });
      strip ??= kept(`strip ${v.w | 0} ${v.h | 0} ${L.ground[0]}${L.earth[0]} ${s.level}`, v.w + 8, N.ground + 60, (g) => { g.translate(-(v.w + 8) / 2, -(N.ground + 60) / 2 + 30); const f = g.createLinearGradient(0, 0, 0, N.ground + 20); f.addColorStop(0, L.earth[0]); f.addColorStop(1, L.shade(L.earth[1], 0.3)); g.fillStyle = f; g.fillRect(0, 3, v.w + 8, N.ground + 40); for (let i = 0; i < 60; i++) { const x = spot(i, 3) * v.w, y = 20 + spot(i, 4) * N.ground, r = 2.4 + spot(i, 5) * 4; g.fillStyle = mix(L.earth[1], L.stone, 0.45); g.beginPath(); g.ellipse(x, y, r, r * 0.7, 0, 0, TAU); g.fill(); g.fillStyle = see(L.lit, 0.2); g.beginPath(); g.ellipse(x - r * 0.2, y - r * 0.2, r * 0.6, r * 0.34, 0, 0, TAU); g.fill(); } if (!SOFT[L.top]) { g.fillStyle = L.ground[1]; g.fillRect(0, 0, v.w + 8, N.ground + 40); } cap(g, L, -6, v.w + 14, 0, 5, L.top); if (SOFT[L.top]) { g.fillStyle = see(L.shadow, 0.08); g.fillRect(0, 0, v.w + 8, 1); } });
      ctx.drawImage(strip.c, -4, floor - 30, strip.w, strip.h);
      for (const q of s.drops) if (!q.down && !s.up) { const c = clamp(1 - (floor - q.y) / floor); shadow(ctx, q.x + off, floor + 2, q.r * (0.4 + c * 0.7), 3 + c * 2, L, 0.1 + c * 0.3); }
      const run = clamp(Math.abs(s.p.vx) / N.hero.run), catching = s.take === 'catch', hx = p.x + off;
      shadow(ctx, hx, floor + 2, 17, 4.4, L, 0.36);
      figure(ctx, hx, floor + 1, L, { ...hero, weapon: 'basket', carry: true, size: 56, yaw: catching ? (s.p.face > 0 ? 0.42 : Math.PI - 0.42) : 0.9, t: time, phase: (s.p.step / 66) % 1, speed: run, hurt: s.p.hurt > 0 ? 1 : 0, flash: s.p.hurt > 0.24 ? 1 : 0, squash: bump * 0.35, cheer: s.end > 0.1 && !catching, down: s.end < -0.05 ? clamp(-s.end * 2.4) : 0, lean: run * 0.08, ground: false });
      if (!(s.end < 0)) { const bx = hx + (catching ? s.p.face * 15 : 10), by = floor - 27 - bump * 2; basket.slice(-5).forEach((n, i) => thing(ctx, n, bx + (i - 2) * 4.6, by - (i % 2) * 3 - 1, 6, L, { turn: (i - 2) * 0.3 })); }
      if (SOFT[L.top]) for (let i = 0; i * 23 < v.w + 20; i++) { const n = L.low[Math.floor(spot(i, 7) * L.low.length)]; if (spot(i, 8) < 0.7) DRAW[n]?.(ctx, i * 23 + spot(i, 9) * 14, floor + 8 + spot(i, 6) * 6, L, spot(i, 5)); }
      fx.draw(ctx, L);
      for (const q of s.drops) { const e = at(q, k), a = q.down ? clamp((0.7 - q.down) * 4) : 1; ctx.globalAlpha = a; if (!q.row.bad) glow(ctx, e.x + off, e.y, q.r * 2, L.lit, 0.22); thing(ctx, q.row.thing, e.x + off, e.y, q.r * (s.up ? out(q.t * 3) : 1) + 0.1, L, { tint: q.row.tint, turn: q.row.bad && ['bee', 'fly'].includes(q.row.thing) ? Math.sin(time * 14 + q.ph) * 0.2 : q.down ? q.a : q.a + (q.row.still ? -q.a : 0) }); ctx.globalAlpha = 1; if (q.row.bad && !q.down) { ctx.strokeStyle = see('#ff5a48', 0.5 + 0.35 * Math.sin(time * 9 + q.ph)); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x + off, e.y, q.r * 1.32, 0, TAU); ctx.stroke(); } if (s.mark === q.id) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]); ctx.lineDashOffset = -time * 24; ctx.beginPath(); ctx.arc(e.x + off, e.y, q.r * 1.5, 0, TAU); ctx.stroke(); ctx.setLineDash([]); } }
      for (const f of flying) { const u = out(f.t / 0.34), bx = hx + 10, by = floor - 40; thing(ctx, f.row.thing, f.x + (bx - f.x) * u, f.y + (by - f.y) * u - Math.sin(u * Math.PI) * 46, f.r * (1 - u * 0.62), L, { tint: f.row.tint, turn: u * 5 }); }
      air.draw(ctx, L); fx.drawTop(ctx, L);
      if (L.night > 0.05) dark(ctx, v, L, [{ x: hx, y: floor - 30, r: 170, c: '#ffd9a0' }, ...s.drops.map((q) => ({ x: q.x + off, y: q.y, r: 76, a: 0.95 }))]);
    },
  };
}
export function hud(ctx, view, s, L, o) {
  const { hud: H, bump, lost } = o, y = 10 + view.top; H.hearts(ctx, 10, y, s.hearts, s.most, L, lost); let x = view.w - 48;
  const icon = s.rows.find((q) => !q.bad)?.thing ?? 'star'; x -= H.chip(ctx, x, y, L, { icon: s.need ? icon : 'star', text: s.need ? `${s.got}/${s.need}` : `${s.score}`, right: true, bump }) + 6; if (s.left !== null) H.chip(ctx, x, y, L, { text: H.clock(s.left), right: true, warn: s.left < 10 });
  const k = times(s); if (k > 1) words(ctx, `x${k}`, 24, y + 46, { size: 22 + bump * 5, font: L.font, fill: '#ffe08a', line: L.ink, wide: 5 });
}
