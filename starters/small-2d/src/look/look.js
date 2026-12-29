// The idea's colour key: a kind of world, its hour, and the idea's own colours over it. Everything that is drawn asks `L` for its colours.
import { clamp, smooth } from '../base/ease.js';
import { bright, isColour, mix, times } from './colour.js';
import { FONTS, PLACES } from './places.js';

// How far it is evening and night at an hour: { dusk, night }, each 0 to 1.
export function hourOf(h) {
  if (h === undefined || h === null) return { dusk: 0, night: 0 };
  h = ((h % 24) + 24) % 24;
  const near = (at, wide) => smooth(1 - Math.abs(h - at) / wide);
  return { dusk: Math.max(near(18.8, 2.2), near(5.6, 1.8)), night: h > 12 ? smooth((h - 18.6) / 2.2) : smooth((6 - h) / 1.8) };
}
export function makeLook(idea = {}) {
  const kind = PLACES[idea.world?.kind] ? idea.world.kind : 'meadow', P = PLACES[kind], own = idea.look || {}, L = JSON.parse(JSON.stringify(P));
  const { dusk, night } = P.indoor || P.under || P.stars ? { dusk: 0, night: 0 } : hourOf(idea.world?.hour);
  const set = (k, v) => { if (isColour(v)) L[k] = v; };
  for (const k of ['light', 'shadow', 'ink', 'mist', 'accent', 'trunk', 'stone']) set(k, own[k]);
  if (Array.isArray(own.sky)) L.sky = [own.sky[0], own.sky[1] ?? mix(own.sky[0], L.light, 0.5), own.sky[2] ?? own.sky[1] ?? L.light];
  else if (isColour(own.sky)) L.sky = [own.sky, mix(own.sky, own.mist ?? L.mist, 0.6), mix(own.light ?? L.light, own.sky, 0.2)];
  for (const k of ['ground', 'earth', 'leaf']) if (isColour(own[k])) { const c = own[k]; L[k] = [c, mix(c, L.shadow, 0.2), mix(c, L.light, 0.28)]; } else if (Array.isArray(own[k])) L[k] = [...own[k], ...L[k]].slice(0, 3);
  if (own.ground && !own.earth) L.earth = [mix(own.ground[0].length > 1 ? own.ground[0] : own.ground, L.earth[0], 0.7), L.earth[1]];
  const washed = Array.isArray(own.sky) || isColour(own.sky) || own.mist; // the far layers take the colour of the air that the idea chose
  if (washed) L.far.forEach((f, i) => { f.c = mix(f.c, mix(L.sky[1], L.mist, 0.5), 0.55 - i * 0.12); });
  if (own.air !== undefined) L.air = own.air;
  if (idea.world?.weather && idea.world.weather !== 'clear') L.air = { rain: 'rain', snow: 'snow', wind: 'leaves', fog: 'motes', leaves: 'leaves' }[idea.world.weather] ?? L.air;

  // Evening and night fall on every colour of the place; what is picked up and he himself keep more of their own.
  const fall = (c, k = 1) => mix(mix(c, times(mix(c, '#ffffff', 0.12), '#ffb07a'), dusk * 0.5 * k), times(mix(c, '#8090b0', 0.25), '#6f8be0'), night * 0.82 * k);
  for (const k of ['ground', 'earth', 'leaf']) L[k] = L[k].map((c) => fall(c));
  for (const k of ['trunk', 'stone', 'mist']) L[k] = fall(L[k]);
  L.far.forEach((f) => { f.c = fall(f.c, 0.9); });
  L.sky = [mix(mix(L.sky[0], '#4f5a9a', dusk * 0.6), '#10183c', night * 0.92), mix(mix(L.sky[1], '#f08a62', dusk * 0.75), '#27386e', night * 0.88), mix(mix(L.sky[2], '#ffd08a', dusk * 0.8), '#5a6ba6', night * 0.8)];
  L.shadow = mix(L.shadow, '#141a44', night * 0.6);
  L.lit = mix(mix(L.light, '#ffc07a', dusk * 0.6), '#bcd0ff', night * 0.75);
  L.kind = kind; L.dusk = dusk; L.night = Math.max(night, P.dark ?? 0, clamp(own.dark ?? 0)); L.clear = 1 - L.night;
  L.stars = Math.max(P.stars ?? 0, night);
  L.on = (c) => (c ? fall(c, 0.42) : c); // colours of figures and things
  L.shade = (c, k = 0.3) => mix(c, L.shadow, k);
  L.glow = (c, k = 0.35) => mix(c, L.lit, k);
  L.font = FONTS[own.font] ?? FONTS.plain; L.fontName = own.font ?? 'plain';
  L.panel = own.panel ?? mix(mix(L.shadow, L.accent, 0.1), '#10121c', 0.35);
  L.words = '#fff8ea';
  L.onAccent = bright(L.accent) > 0.58 ? '#2a1d18' : '#fffaf0';
  return L;
}
