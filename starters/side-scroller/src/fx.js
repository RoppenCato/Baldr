/* Fx: what flies, sparks, falls and floats: all of it only to be seen, nothing here decides anything. Fx.hit, dust, burst, word, taken add;
   Fx.step(dt) and Fx.draw(c, P) go with the pictures; Fx.air(c, P, cam, view, t, near) is what floats in the light: pollen, dust, snow,
   rain, leaves, fireflies. A blow is felt by a pause (the rules), a flash, sparks, a push and a sound; the picture never shakes. */
var Fx = (function () {
  const TAU = Math.PI * 2, alpha = Look.alpha, mix = Look.mix, bits = [], words = [], rings = []; const r = (a, b) => a + Math.random() * (b - a);
  function add(o) { if (bits.length < 400) bits.push(Object.assign({ t: 0, vx: 0, vy: 0, g: 0, drag: 2, size: 1, grow: 0 }, o)); }
  function hit(x, y, dir, strong, col) {
    const n = strong ? 15 : 9; for (let i = 0; i < n; i++) { const a = r(-1.0, 1.0), v = r(60, strong ? 250 : 190); add({ kind: 'spark', x: x, y: y, vx: Math.cos(a) * v * dir, vy: Math.sin(a) * v - 25, g: 160, drag: 5, life: r(0.14, 0.32), size: r(0.7, 1.3), c: i % 3 ? '#fff6d8' : mix(col || '#ffd27a', '#ffffff', 0.4) }); }
    rings.push({ x: x, y: y, t: 0, life: strong ? 0.2 : 0.14, r0: 3, r1: strong ? 21 : 13, a: r(0, 6) }); if (strong) burst(x, y, col || '#ffffff', 10);
  }
  function dust(x, y, n, dir, P, k) { const c = mix(P.grow === 'snow' ? '#ffffff' : P.lit(P.soil, 0.5), P.mist, 0.35); for (let i = 0; i < n; i++) add({ kind: 'puff', x: x + r(-3, 3), y: y - r(0, 1.5), vx: (dir ? -dir * r(6, 26) : r(-34, 34)) * (k || 1), vy: -r(3, 16), drag: 4, life: r(0.3, 0.65), size: r(1.2, 2.4) * (k || 1), grow: 5, c: c, a: 0.5 }); }
  function burst(x, y, c, n) { for (let i = 0; i < n; i++) { const a = r(0, TAU), v = r(15, 85); add({ kind: 'puff', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, g: 90, drag: 3, life: r(0.3, 0.7), size: r(0.8, 2), grow: -1, c: mix(c, '#ffffff', r(0, 0.4)), a: 0.9 }); } }
  function taken(x, y, c) { rings.push({ x: x, y: y, t: 0, life: 0.3, r0: 4, r1: 15, thin: true, c: c }); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; add({ kind: 'spark', x: x, y: y, vx: Math.cos(a) * 62, vy: Math.sin(a) * 62 - 24, drag: 4, life: r(0.3, 0.5), size: 0.8, c: mix(c, '#ffffff', 0.5) }); } }
  function word(x, y, s, c, big) { if (words.length < 40) words.push({ x: x + r(-3, 3), y: y, s: String(s), c: c, t: 0, big: big ? 1.35 : 1, vx: r(-7, 7) }); }
  function step(dt) {
    for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; b.t += dt; if (b.t >= b.life) { bits.splice(i, 1); continue; } const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy = b.vy * k + b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.size = Math.max(0.1, b.size + b.grow * dt); }
    for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) >= rings[i].life) rings.splice(i, 1); for (let i = words.length - 1; i >= 0; i--) if ((words[i].t += dt) >= 0.85) words.splice(i, 1);
  }
  function draw(c) {
    for (const b of bits) { const k = b.t / b.life; if (b.kind === 'spark') { c.strokeStyle = alpha(b.c, (1 - k * k).toFixed(2)); c.lineWidth = b.size * (1 - k * 0.6); c.lineCap = 'round'; c.beginPath(); c.moveTo(b.x, b.y); c.lineTo(b.x - b.vx * 0.035, b.y - b.vy * 0.035); c.stroke(); } else { c.fillStyle = alpha(b.c, (b.a * (1 - k)).toFixed(2)); c.beginPath(); c.arc(b.x, b.y, b.size, 0, TAU); c.fill(); } }
    for (const q of rings) { const k = q.t / q.life, e = 1 - (1 - k) * (1 - k), R = q.r0 + (q.r1 - q.r0) * e; if (q.thin) { c.strokeStyle = alpha(mix(q.c, '#ffffff', 0.5), (0.8 * (1 - k)).toFixed(2)); c.lineWidth = 1.4 * (1 - k); c.beginPath(); c.arc(q.x, q.y, R, 0, TAU); c.stroke(); } else { c.fillStyle = 'rgba(255,252,236,' + (0.95 * (1 - k)).toFixed(2) + ')'; c.beginPath(); for (let i = 0; i < 16; i++) { const a = q.a + i / 16 * TAU, rr = i % 2 ? R * 0.34 : R * (0.75 + 0.25 * ((i * 7) % 5) / 4); const x = q.x + Math.cos(a) * rr, y = q.y + Math.sin(a) * rr; if (i) c.lineTo(x, y); else c.moveTo(x, y); } c.closePath(); c.fill(); } }
  }
  function numbers(c) { c.textAlign = 'center'; c.lineJoin = 'round'; for (const w of words) { const k = w.t / 0.85, pop = w.t < 0.09 ? 0.6 + w.t / 0.09 * 0.6 : 1.2 - Math.min(0.2, (w.t - 0.09) * 2), y = w.y - 17 * (1 - Math.pow(1 - k, 2.4)); c.globalAlpha = k > 0.6 ? (1 - k) / 0.4 : 1; c.font = '800 ' + (8.6 * w.big * pop).toFixed(2) + 'px "Segoe UI", system-ui, sans-serif'; c.lineWidth = 2.1; c.strokeStyle = 'rgba(38,22,26,0.88)'; c.strokeText(w.s, w.x + w.vx * w.t, y); c.fillStyle = w.c; c.fillText(w.s, w.x + w.vx * w.t, y); } c.globalAlpha = 1; }

  function shot(c, s, x, y, P) {
    const k = s.W.shot; if (k === 'arrow') { c.save(); c.translate(x, y); c.rotate(Math.atan2(s.vy, s.W.speed) * s.dir); c.scale(s.dir, 1); c.strokeStyle = P.ink; c.lineWidth = 1.7; c.beginPath(); c.moveTo(-10, 0); c.lineTo(3, 0); c.stroke(); c.strokeStyle = '#c79a62'; c.lineWidth = 0.9; c.stroke(); c.fillStyle = '#e6ecf0'; c.beginPath(); c.moveTo(6, 0); c.lineTo(2, -1.7); c.lineTo(2, 1.7); c.fill(); c.fillStyle = '#f2ead8'; c.beginPath(); c.moveTo(-10.6, -1.8); c.lineTo(-7, 0); c.lineTo(-10.6, 1.8); c.fill(); c.restore(); return; }
    if (k === 'round') { const g = c.createLinearGradient(x - s.dir * 26, 0, x + s.dir * 3, 0); g.addColorStop(0, 'rgba(255,214,120,0)'); g.addColorStop(1, 'rgba(255,246,214,1)'); c.fillStyle = g; c.beginPath(); c.moveTo(x - s.dir * 26, y); c.lineTo(x + s.dir * 2, y - 1.1); c.lineTo(x + s.dir * 4, y); c.lineTo(x + s.dir * 2, y + 1.1); c.fill(); return; }
    const col = mix(P.light, '#7fe4ff', 0.75); Ground.glow(c, x, y, 17, col, 0.75); c.save(); c.translate(x, y); c.scale(s.dir, 1); c.fillStyle = alpha(col, 0.7); c.beginPath(); c.moveTo(5, 0); c.quadraticCurveTo(0, -4.6 - Math.sin(s.t * 50) * 0.7, -15, Math.sin(s.t * 40) * 1.4); c.quadraticCurveTo(0, 4.6, 5, 0); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(1, 0, 3.4, 2.1, 0, 0, TAU); c.fill(); c.restore();
  }

  /* what floats: each mote has its own place, depth and way from its number alone, so nothing is kept and nothing grows */
  const AIR = { pollen: [70, 5, -2, 0.9], dust: [80, 34, 3, 0.8], snow: [170, 15, 30, 1.2], fireflies: [34, 3, -1, 1], leaves: [26, 24, 26, 1.6], rain: [190, -40, 520, 1] }, frac = (x) => x - Math.floor(x);
  function air(c, P, cam, view, t, near) {
    const A = AIR[P.air]; if (!A) return; const W = view.w + 40, H = view.h + 30;
    for (let i = near ? 1 : 0; i < A[0]; i += 2) {
      const a = frac(i * 0.61803), b = frac(i * 0.37121 + 0.13), d = near ? 1 + b * 0.35 : 0.35 + b * 0.5, sway = Math.sin(t * (0.5 + a) + i) * 9, x = frac((a * W * 7 + sway + A[1] * t * d - cam.x * d) / W) * W - 20, y = frac((b * H * 5 + Math.cos(t * (0.4 + b * 0.5) + i * 2) * 5 + A[2] * t * d + cam.up * d) / H) * H - 15, s = A[3] * d * (0.5 + a * 0.7);
      if (P.air === 'snow') { c.fillStyle = alpha('#ffffff', near ? 0.9 : 0.62); c.beginPath(); c.arc(x, y, s, 0, TAU); c.fill(); }
      else if (P.air === 'rain') { c.strokeStyle = alpha(mix(P.mist, '#ffffff', 0.5), near ? 0.42 : 0.26); c.lineWidth = 0.6 * d; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1, y - 13 * d); c.stroke(); }
      else if (P.air === 'leaves') { c.save(); c.translate(x, y); c.rotate(t * (0.6 + a) + i); c.scale(1, 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + i))); c.fillStyle = mix(P.leaf, ['#d8913a', '#c4552f', '#e3c04c'][i % 3], 0.7); c.beginPath(); c.moveTo(-2.4 * s, 0); c.quadraticCurveTo(0, -1.7 * s, 2.4 * s, 0); c.quadraticCurveTo(0, 1.7 * s, -2.4 * s, 0); c.fill(); c.restore(); }
      else if (P.air === 'fireflies') { const k = Math.pow(Math.max(0, Math.sin(t * (0.7 + a * 0.6) + i * 1.7)), 2); if (k > 0.03) { Ground.glow(c, x, y, 6 * s + 2, '#e8f58a', 0.7 * k); c.fillStyle = alpha('#fbffd6', k.toFixed(2)); c.beginPath(); c.arc(x, y, 0.75 * s, 0, TAU); c.fill(); } }
      else { c.fillStyle = alpha(mix(P.light, '#ffffff', 0.4), ((P.air === 'dust' ? 0.32 : 0.5) * (0.6 + 0.4 * Math.sin(t * 1.3 + i))).toFixed(2)); c.beginPath(); c.arc(x, y, s * 0.8, 0, TAU); c.fill(); }
    }
  }
  function clear() { bits.length = words.length = rings.length = 0; }
  return { hit: hit, dust: dust, burst: burst, taken: taken, word: word, step: step, draw: draw, numbers: numbers, shot: shot, air: air, clear: clear, count: () => bits.length + words.length + rings.length };
})();
