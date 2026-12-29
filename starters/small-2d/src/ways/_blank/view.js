// The picture. It reads the state and never changes it; k (0 to 1) lies between the last two steps of the rules.
import { TAU, at, clamp } from '../../base/ease.js';
import { spot } from '../../base/rng.js';
import { dress, figure } from '../../look/figure.js';
import { back } from '../../look/far.js';
import { glow, shadow } from '../../look/ink.js';
import { prop } from '../../look/props.js';
import { thing } from '../../look/things.js';
import { dark } from '../../look/light.js';
import { see } from '../../look/colour.js';
import * as air from '../../look/air.js';
import * as fx from '../../look/fx.js';
import { N } from './numbers.js';
export function scene() {
  let L, idea, view, hero, time = 0, off = 0, glad = 0;
  return {
    fit(v) { view = v; },                                             // the window has a new size
    start(s, look, i) { L = look; idea = i; hero = dress(i.hero); glad = 0; }, // a level begins
    toGame: (p) => ({ x: p.x - off, y: p.y }),                         // from the window's units to the rules' units, for taps
    tick(dt) { time += dt; glad = Math.max(0, glad - dt * 3); air.step(dt, view, L); }, // what moves by itself, also while time stands still
    event(e) { const X = e.x + off; if (e.e === 'take') { glad = 1; fx.ring(X, e.y, L.accent, 40, 4); fx.chips(X, e.y, [L.accent, '#ffffff'], 14, 170, { up: 60 }); } else if (e.e === 'hurt') fx.puff(X, e.y, L.mist, 8, 7); }, // what the rules told
    draw(ctx, v, s, k) {
      off = (v.w - s.W) / 2; const floor = s.floor, p = at(s.p, k), X = p.x + off, R = s.ring + off, ry = floor - N.high; back(ctx, v, L, { x: 40, t: time, horizon: floor - 26 });
      const g = ctx.createLinearGradient(0, floor - 26, 0, v.h); g.addColorStop(0, L.ground[0]); g.addColorStop(1, L.shade(L.ground[1], 0.4)); ctx.fillStyle = g; ctx.fillRect(0, floor - 26, v.w, v.h);
      for (let i = 0; i * 62 < v.w + 60; i++) if (Math.abs(i * 62 - v.w / 2) > 70) prop(ctx, L.props[Math.floor(spot(i, 3) * L.props.length)], i * 62, floor - 18 + spot(i, 5) * 8, 0.8 + spot(i, 4) * 0.4, L, { t: time, v: Math.floor(spot(i, 6) * 4) });
      ctx.strokeStyle = see(L.ink, 0.5); ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(R, ry, N.ring + 5, 0, TAU); ctx.stroke(); ctx.strokeStyle = L.accent; ctx.lineWidth = 5; ctx.stroke(); // the ring
      ctx.strokeStyle = L.ink; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.w / 2, -10); ctx.lineTo(X, p.y); ctx.stroke(); glow(ctx, X, p.y, 40, L.lit, 0.4); thing(ctx, idea.thing ?? 'star', X, p.y, 17, L);
      shadow(ctx, v.w / 2, floor + 12, 20, 5, L, 0.34); figure(ctx, v.w / 2, floor + 11, L, { ...hero, size: 70, yaw: 1.2, t: time, cheer: glad > 0.1 || s.end > 0, down: s.end < 0 ? clamp(-s.end * 2.4) : 0, ground: false });
      fx.draw(ctx, L); air.draw(ctx, L); fx.drawTop(ctx, L);
      if (L.night > 0.05) dark(ctx, v, L, [{ x: X, y: p.y, r: 120, c: '#ffd9a0' }, { x: R, y: ry, r: 90 }, { x: v.w / 2, y: floor - 20, r: 130 }]);
    },
  };
}
export function hud(ctx, view, s, L, o) { o.hud.hearts(ctx, 10, 10 + view.top, s.hearts, s.most, L, o.lost); o.hud.chip(ctx, view.w - 48, 10 + view.top, L, { icon: o.idea.thing ?? 'star', text: `${s.got}/${s.need}`, right: true, bump: o.bump }); }
