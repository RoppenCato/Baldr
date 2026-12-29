// How "grid" looks: a board of wood or stone before the place, things that fall into it, cards that turn, and the one who asked for them beside it.
import { TAU, clamp, out } from '../../base/ease.js';
import { back } from '../../look/far.js';
import { figure, dress } from '../../look/figure.js';
import { glow, path, round, shadow, solid } from '../../look/ink.js';
import { colourOf, thing } from '../../look/things.js';
import { see } from '../../look/colour.js';
import * as fx from '../../look/fx.js';
import * as air from '../../look/air.js';
import { group, shown } from './rules.js';
export function scene() {
  let L, view, time = 0, hero, S = 40, X = 0, Y = 0, gone = [], glad = 0, no = null, state = null, seen = 0;
  const layout = () => { if (!state || !view) return; const tall = view.h > view.w, side = tall ? 0 : 130, w = Math.min(view.w - 26 - side, 460), h = view.h - (tall ? 250 : 74) - view.top - view.bottom; S = Math.min(w / state.cols, h / state.rows, 74); X = (view.w + side - S * state.cols) / 2; Y = (tall ? 78 + view.top : 52 + view.top) + (h - S * state.rows) / 2; };
  return {
    fit(v) { view = v; layout(); }, start(s, look, i) { L = look; hero = dress(i.hero); state = s; gone = []; glad = 0; seen = 0; layout(); }, toGame: (p) => ({ x: (p.x - X) / S, y: (p.y - Y) / S }),
    tick(dt, s) { state = s; time += dt; seen += dt; glad = Math.max(0, glad - dt); for (const g of gone) g.t += dt; gone = gone.filter((g) => g.t < 0.5); if (no && (no.t += dt) > 0.25) no = null; air.step(dt, view, L); },
    event(e, s) {
      const cx = X + (e.x + 0.5) * S, cy = Y + (e.y + 0.5) * S; if (e.e === 'take') { glad = 0.7; for (const c of e.cells) { const x = X + (c.x + 0.5) * S, y = Y + (c.y + 0.5) * S, col = L.on(colourOf(c.k) ?? L.accent); fx.chips(x, y, [col, L.glow(col, 0.5), '#ffffff'], e.cells.length > 7 ? 5 : 8, 150, { up: 50 }); fx.ring(x, y, col, S * 0.62, 3); if (!e.match) gone.push({ k: c.k, x, y, t: -Math.hypot(c.x - e.x, c.y - e.y) * 0.018, mine: c.k === s.what }); } fx.word(cx, cy - S * 0.5, '+' + e.n, '#fff6d6', e.big ? 24 : 17); if (e.big) fx.ring(cx, cy, '#fff3c4', S * 2.6, 6, 0.45); } else if (e.e === 'no') no = { x: e.x, y: e.y, t: 0 }; else if (e.e === 'goal') { glad = 9; for (const d of [0, 1, 2, 3]) fx.chips(view.w * (0.2 + d * 0.2), view.h * 0.4, [L.accent, '#fff3c4', L.on('#7ed0ff'), L.on('#ff8fb0')], 14, 220, { up: 140, life: 1.1, r: 3 }); } else if (e.e === 'mix') fx.word(cx, cy, 'Mixed anew', '#fff', 22, { vx: 0 });
    },
    draw(ctx, v, s) {
      const tall = v.h > v.w, floor = tall ? v.h - 96 - v.bottom : v.h - 26; back(ctx, v, L, { x: 60 + Math.sin(time * 0.1) * 14, t: time, horizon: floor - (tall ? 10 : 24) }); { const g = ctx.createLinearGradient(0, floor - 14, 0, v.h); g.addColorStop(0, L.ground[0]); g.addColorStop(1, L.shade(L.ground[1], 0.35)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, v.h); ctx.lineTo(0, floor - 12); for (let x = 0; x <= v.w + 20; x += 20) ctx.lineTo(x, floor - 13 + Math.sin(x * 0.03) * 3); ctx.lineTo(v.w, v.h); ctx.fill(); ctx.strokeStyle = see(L.ink, 0.7); ctx.lineWidth = 1.8; ctx.stroke(); }
      const w = S * s.cols, h = S * s.rows, m = 9, wood = L.glow(L.trunk, 0.22); ctx.fillStyle = see(L.shadow, 0.35); ctx.fill(path((p) => round(p, X - m + 3, Y - m + 7, w + m * 2, h + m * 2, 15))); ctx.save(); ctx.translate(X + w / 2, Y + h / 2); solid(ctx, path((p) => round(p, -w / 2 - m, -h / 2 - m, w + m * 2, h + m * 2, 15)), wood, 26, L, { line: 2.4, depth: 0.2 }); ctx.restore(); ctx.fillStyle = L.shade(wood, 0.62); ctx.fill(path((p) => round(p, X - 2, Y - 2, w + 4, h + 4, 9)));
      for (let y = 0; y < s.rows; y++) for (let x = 0; x < s.cols; x++) { ctx.fillStyle = see((x + y) % 2 ? L.lit : L.shadow, (x + y) % 2 ? 0.1 : 0.14); ctx.beginPath(); ctx.roundRect(X + x * S + 1.2, Y + y * S + 1.2, S - 2.4, S - 2.4, 7); ctx.fill(); }
      const cur = s.keyed && s.cur, on = !s.pairs && cur ? new Set(group(s, cur.x, cur.y)) : null; ctx.save(); ctx.beginPath(); ctx.rect(X - 4, Y - 4, w + 8, h + 8); ctx.clip();
      for (const c of s.cells) {
        if (!c) continue; const cx = X + (c.x + 0.5) * S; if (s.pairs) { const k = clamp(c.t / 0.2), face = c.open || c.done, turn = c.t < 0.2 ? Math.cos(k * Math.PI) : -1, front = face ? turn < 0 : turn > 0, wide = Math.max(0.03, Math.abs(turn)), drop = out(seen * 2.4 - (c.x + c.y) * 0.12), cy = Y + (c.y + 0.5) * S - (1 - drop) * 60, r = S / 2 - 3.4; ctx.save(); ctx.globalAlpha = clamp(drop * 1.4) * (c.done ? 0.62 : 1); ctx.translate(cx, cy); ctx.scale(wide * (c.done ? 0.94 : 1), c.done ? 0.94 : 1); if (front) { solid(ctx, path((p) => round(p, -r, -r, r * 2, r * 2, 9)), L.on('#fbf1dc'), r, L, { line: 2, depth: 0.1 }); thing(ctx, c.k, 0, 0, r * 0.66, L); } else { const col = L.accent; solid(ctx, path((p) => round(p, -r, -r, r * 2, r * 2, 9)), col, r, L, { line: 2, depth: 0.12 }); ctx.strokeStyle = see('#ffffff', 0.5); ctx.lineWidth = 1.8; ctx.stroke(path((p) => round(p, -r + 5, -r + 5, r * 2 - 10, r * 2 - 10, 6))); ctx.beginPath(); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU; ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(a + 0.7) * r * 0.5, Math.sin(a + 0.7) * r * 0.5, Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52); ctx.quadraticCurveTo(Math.cos(a - 0.7) * r * 0.5, Math.sin(a - 0.7) * r * 0.5, 0, 0); } ctx.fillStyle = see('#ffffff', 0.42); ctx.fill(); } ctx.restore(); if (cur && cur.x === c.x && cur.y === c.y) mark(ctx, cx, cy, S / 2 - 1); continue; }
        const cy = Y + (shown(c) + 0.5) * S, wob = no && no.x === c.x && no.y === c.y ? Math.sin(no.t * 50) * 3 * (1 - no.t * 4) : 0, lit = on?.has(c); if (cy < Y - S) continue; if (c.bright) { glow(ctx, cx, cy, S * 0.9, '#fff3b0', 0.75 + Math.sin(time * 5) * 0.2); ctx.strokeStyle = '#fff6cf'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.arc(cx, cy, S * 0.43, time * 3, time * 3 + 4.6); ctx.stroke(); } if (lit) { ctx.fillStyle = see('#ffffff', 0.2); ctx.beginPath(); ctx.roundRect(cx - S / 2 + 1, cy - S / 2 + 1, S - 2, S - 2, 7); ctx.fill(); } thing(ctx, c.k, cx + wob, cy, S * 0.33 * (lit ? 1.1 : 1), L);
        if (cur && cur.x === c.x && cur.y === c.y) mark(ctx, cx, cy, S / 2 - 1);
      }
      ctx.restore(); fx.draw(ctx, L);
      const hx = tall ? v.w * 0.24 : X * 0.46, hy = tall ? floor + 26 : floor + 4, size = tall ? 76 : 104, beast = !['man', 'robot'].includes(hero.body ?? 'man'); shadow(ctx, hx, hy + 2, size * 0.34, 6, L, 0.32); figure(ctx, hx, hy, L, { ...hero, size: beast ? size * 0.62 : size, yaw: 0.75, t: time, cheer: glad > 0.05, squash: glad > 0 ? Math.abs(Math.sin(glad * 9)) * 0.4 : 0, hurt: s.end < 0 ? 1 : 0, ground: false }); this.hero = { x: hx, y: hy - size };
      if (!s.pairs && s.need) { const bx = hx + (tall ? size * 0.55 : size * 0.12), by = hy - size * (beast ? 0.62 : 1) - (tall ? 6 : 26); ctx.save(); ctx.translate(bx, by); solid(ctx, path((p) => { round(p, -24, -21, 48, 36, 12); p.moveTo(-6, 13); p.lineTo(-13, 25); p.lineTo(5, 14.6); }), L.on('#fffaf0'), 22, L, { line: 1.9, depth: 0.1 }); thing(ctx, s.what, 0, -3, 13, L); ctx.restore(); }
      for (const g of gone) { if (g.t < 0) { thing(ctx, g.k, g.x, g.y, S * 0.33, L); continue; } const u = g.t / 0.5; if (g.mine) { const tx = hx, ty = hy - size * 0.5, q = u * u; thing(ctx, g.k, g.x + (tx - g.x) * q, g.y + (ty - g.y) * q - Math.sin(u * Math.PI) * 40, S * 0.33 * (1 - q * 0.6), L, { turn: u * 4 }); } else if (u < 0.36) thing(ctx, g.k, g.x, g.y, S * 0.33 * (1 + u) * (1 - u / 0.36) + 0.1, L); }
      air.draw(ctx, L); fx.drawTop(ctx, L);
    },
  };
  function mark(ctx, x, y, r) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.roundRect(x - r, y - r, r * 2, r * 2, 9); ctx.stroke(); }
}
export function hud(ctx, view, s, L, o) {
  const { hud: H, bump } = o, y = 10 + view.top; let x = view.w - 48; if (s.need) x -= H.chip(ctx, x, y, L, { icon: s.what, text: `${s.got}/${s.need}`, right: true, bump }) + 6; if (s.left !== null) x -= H.chip(ctx, x, y, L, { text: H.clock(s.left), right: true, warn: s.left < 10 }) + 6;
  H.chip(ctx, 10, y, L, { text: s.limit ? `${Math.max(0, s.limit - s.moves)} moves` : `${s.moves} moves`, warn: s.limit && s.limit - s.moves < 4 });
}
