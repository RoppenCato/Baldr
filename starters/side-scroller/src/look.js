/* Look: the colours and the light of one idea. Look.make(idea) lays the idea's `look` over its kind of place and turns the day to its
   hour: morning clear, evening warm and low, night blue with a moon. Everything that paints asks the same palette, so one colour changed
   in data/game.json changes the whole picture, and the haze that parts near from far is one line: Look.far(P, colour, how far). Loads in Node. */
var Look = (function () {
  function need(name, file, key) { if (typeof module !== 'undefined' && typeof require === 'function') { const m = require(file); return key ? m[key] : m; } return window[name]; }
  const WORLDS = need('WORLDS', './worlds.js', 'WORLDS');
  const rgb = (c) => (Array.isArray(c) ? c : [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]);
  const hex = (a) => '#' + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, k) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v + (q[i] - v) * k)); };
  const alpha = (c, a) => { const p = rgb(c); return 'rgba(' + p.join(',') + ',' + a + ')'; };
  const times = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
  const grey = (c) => { const p = rgb(c); return (p[0] * 0.3 + p[1] * 0.59 + p[2] * 0.11) / 255; };
  const dark = (c, k) => mix(mix(c, '#1c1a3a', k), times(c, '#6a6a9c'), k * 0.4);       /* a shadow is cooler than the light, never only blacker */
  const warm = (c, light, k) => mix(c, mix(light, '#ffffff', 0.25), k);

  function make(idea) {
    const W = WORLDS[idea.world.kind], L = idea.look || {}, h = idea.world.hour, P = Object.assign({}, W);
    const night = h < 5 || h > 21 ? 1 : h < 6.5 ? (6.5 - h) / 1.5 : h > 19.5 ? (h - 19.5) / 1.5 : 0, low = Math.max(0, 1 - Math.abs((h < 12 ? h - 6.5 : 18.6 - h)) / 2.6) * (1 - night);   /* low: the sun near the edge of the land */
    P.night = night; P.low = low; P.light = L.light || mix(mix(W.light, '#ffb066', low * 0.75), '#cfe0ff', night);
    P.sky = L.sky || mix(mix(W.sky, '#5a78b0', low * 0.45), '#101c44', night * 0.94);
    P.mist = L.mist || mix(mix(W.mist, '#ffc48c', low * 0.7), '#38507e', night * 0.9);
    const land = (c) => mix(times(c, mix('#ffffff', P.light, (0.35 + low * 0.35) * (1.15 - 0.85 * grey(c)))), mix('#16264e', P.mist, 0.25), night * 0.5);   /* what the light of the hour makes of a colour of the day; what is pale, like snow, keeps more of its own */
    for (const k of ['ground', 'soil', 'leaf', 'stone', 'bark']) P[k] = land(L[k] || (k === 'soil' && L.ground ? mix(W.soil, L.ground, 0.25) : W[k]));
    P.tone = land; P.flowers = W.flowers.map(land); P.air = idea.world.weather && idea.world.weather !== 'clear' ? idea.world.weather : idea.world.weather === 'clear' && W.air === 'snow' ? '' : W.air;
    P.ink = mix(dark(P.bark, 0.55), '#2a1c20', 0.35);                                                      /* the line round figures: warm and dark, never black */
    P.sunX = h < 12 ? 0.76 : 0.69; P.sunY = night ? 0.2 : 0.56 - Math.sin(Math.max(0, Math.min(1, (h - 6) / 13)) * Math.PI) * 0.42; P.side = P.sunX > 0.5 ? 1 : -1;   /* the light stands ahead of him, where the words of the title are not */
    P.lit = (c, k) => warm(c, P.light, (k === undefined ? 0.3 : k) * (1 - night * 0.45)); P.shade = (c, k) => dark(c, (k === undefined ? 0.3 : k));
    return P;
  }
  const far = (P, c, k) => mix(c, P.mist, k);
  return { make: make, mix: mix, alpha: alpha, dark: dark, far: far, grey: grey, rgb: rgb };
})();
if (typeof module !== 'undefined') module.exports = Look;
