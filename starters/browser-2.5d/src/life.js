/* Life: what is small and moves: chips where a blow bites, dust under a dodge, drops where flesh is hit, and what the land has in its air
   (butterflies by day, fireflies at night, falling leaves, snow). Seen and never touched, so it goes by the frame and not by the step.
     Life.burst(kind, x, y, z, way)       kind: a row in BURST; z how high over the ground, way the direction it flies
     Life.tick(dt); Life.items(add) hands each to the scene's list; Life.air(c, cam, v, time, K, st) over everything; Life.mist(...) under what stands */
var Life = (function () {
  var haze = {};
  var BURST = {                             /* n how many, col, size, speed, up, fall, life (seconds) */
    wood: { n: 9, col: ['#c99a5e', '#a87642', '#e2bd84'], size: 1.5, speed: 70, up: 60, fall: 260, life: 0.6 }, stone: { n: 8, col: ['#a4a09a', '#7f7c78', '#c9c5bc'], size: 1.4, speed: 70, up: 55, fall: 280, life: 0.55 },
    leaf: { n: 7, col: ['#6f9c46', '#a4c465', '#4c7a34'], size: 1.7, speed: 34, up: 14, fall: 34, life: 1.5 }, blood: { n: 7, col: ['#8e2418', '#a83224', '#6e1810'], size: 1.2, speed: 85, up: 34, fall: 260, life: 0.45 },
    dust: { n: 6, col: ['214,196,160,0.8', '196,176,140,0.7'], soft: 1, size: 4.6, speed: 24, up: 10, fall: 6, life: 0.5, grow: 1 }, spark: { n: 7, col: ['#ffe9b0', '#ffc766'], size: 0.9, speed: 110, up: 30, fall: 160, life: 0.25 }, splash: { n: 5, col: ['#e6f7f8', '#bfe6ea'], size: 1.2, speed: 30, up: 48, fall: 230, life: 0.4 },
    smoke: { n: 1, col: ['150,146,146,0.34'], soft: 1, size: 5, speed: 5, up: 17, fall: -4, life: 2.6, grow: 1.6 }
  };
  var L = [];
  function burst(kind, x, y, z, way) { var B = BURST[kind], i; if (!B || L.length > 400) return; for (i = 0; i < B.n; i++) { var a = way == null ? Math.random() * 6.28 : way + (Math.random() - 0.5) * 1.7, s = B.speed * (0.4 + Math.random() * 0.8); L.push({ B: B, x: x, y: y, z: z || 0, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: B.up * (0.5 + Math.random()), t: 0, life: B.life * (0.7 + Math.random() * 0.6), s: B.size * (0.7 + Math.random() * 0.6), col: B.col[Math.floor(Math.random() * B.col.length)], r: Math.random() * 6 }); } }
  function tick(dt) { for (var i = L.length - 1; i >= 0; i--) { var p = L[i]; p.t += dt; if (p.t > p.life) { L[i] = L[L.length - 1]; L.pop(); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.B.fall * dt; if (p.z < 0) { p.z = 0; p.vx *= 0.8; p.vy *= 0.8; p.vz = 0; } p.r += dt * 6; } }
  var puffs = {};
  function puff(col) { if (puffs[col]) return puffs[col]; var q = document.createElement('canvas'), g, r, m = col.split(','); q.width = q.height = 32; g = q.getContext('2d'); r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(' + col + ')'); r.addColorStop(1, 'rgba(' + m.slice(0, 3).join(',') + ',0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return (puffs[col] = q); }
  function one(p, c) { var a = 1 - Math.max(0, p.t / p.life - 0.6) / 0.4, s = p.s * (p.B.grow ? 1 + p.t / p.life * p.B.grow : 1); 
    if (p.B.soft) { c.globalAlpha = Math.sin(Math.PI * Math.min(1, p.t / p.life + 0.12)); c.drawImage(puff(p.col), p.x - s, p.y - p.z - s, s * 2, s * 2); } else { c.globalAlpha = a; c.fillStyle = p.col; c.beginPath(); c.ellipse(p.x, p.y - p.z, s, s * 0.55, p.r, 0, 7); c.fill(); } c.globalAlpha = 1; }
  function items(add) { L.forEach(function (p) { add(p.y + 1, { draw: function (c) { one(p, c); } }); }); }
  function mist(c, cam, v, t, col, k) {       /* it lies low and in drifts, on the ground and under everything that stands: thick at dawn, gone by day (Sun's `mist`). Never a layer over the picture */
    if (k < 0.02) return; var W = 210, H = 130, i, j, f = haze[col]; if (!f) { f = haze[col] = document.createElement('canvas'); f.width = f.height = 64; var g = f.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, col); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 64, 64); }
    c.save(); for (j = Math.floor((cam.sy - v.h / 2) / H) - 1; j * H < cam.sy + v.h / 2 + H; j++) for (i = Math.floor((cam.sx - v.w / 2) / W) - 1; i * W < cam.sx + v.w / 2 + W; i++) {
      var h = World.hash(i, j, 61), s = 0.7 + 0.8 * World.hash(i, j, 62), x = (i + h) * W + Math.sin(t * 0.05 + h * 9) * 40, y = (j + World.hash(i, j, 63)) * H + Math.sin(t * 0.04 + h * 20) * 14; c.globalAlpha = k * (0.12 + 0.3 * World.hash(i, j, 64)); c.drawImage(f, x - 170 * s, y - 52 * s, 340 * s, 104 * s);
    } c.restore();
  }
  function air(c, cam, v, t, K, st) {         /* a carpet of them that wraps round the eye: each has its own place in a box a little larger than the picture */
    var kind = K.life, n = { snow: 150, leaves: 16, butterflies: 7, fireflies: 26 }[kind], i, night = st.night, W = v.w + 60, H = v.h + 60; if (!n) return; if (kind === 'butterflies' && night > 0.4) { kind = 'fireflies'; n = 20; } if (kind === 'fireflies' && night < 0.3) return;
    for (i = 0; i < n; i++) {
      var h = World.hash(i, 1, 3), g = World.hash(i, 2, 3), f = World.hash(i, 3, 3), x = h * W, y = g * H, a = 1, s;
      if (kind === 'snow') { y += t * (16 + 22 * f); x += Math.sin(t * 0.7 + i) * 9 - t * (5 + 7 * f); } else if (kind === 'leaves') { y += t * (12 + 9 * f); x += Math.sin(t * 1.3 + i) * 14 + t * 9; } else { x += Math.sin(t * (0.4 + f * 0.4) + i * 7) * 46 + Math.sin(t * 1.9 + i) * 7; y += Math.cos(t * (0.33 + g * 0.4) + i * 3) * 30 + Math.sin(t * 2.7 + i) * 4; }
      x = (((x - cam.sx) % W) + W) % W - 30; y = (((y - cam.sy) % H) + H) % H - 30;
      if (kind === 'snow') { c.globalAlpha = 0.85; c.fillStyle = '#fff'; s = 0.5 + f * 0.9; c.beginPath(); c.arc(x, y, s, 0, 7); c.fill(); }
      else if (kind === 'leaves') { c.save(); c.translate(x, y); c.rotate(t * (1 + f) + i); c.scale(1, Math.abs(Math.sin(t * 2.2 + i)) * 0.8 + 0.2); c.fillStyle = K.petals[i % K.petals.length]; c.beginPath(); c.ellipse(0, 0, 2.1, 1.2, 0, 0, 7); c.fill(); c.restore(); }
      else if (kind === 'butterflies') { s = Math.abs(Math.sin(t * 13 + i)) * 1.8 + 0.4; c.fillStyle = K.petals[i % K.petals.length]; c.beginPath(); c.ellipse(x - s * 0.6, y, s, 1.5, -0.5, 0, 7); c.ellipse(x + s * 0.6, y, s, 1.5, 0.5, 0, 7); c.fill(); c.fillStyle = 'rgba(40,30,20,0.8)'; c.fillRect(x - 0.3, y - 1.2, 0.6, 2.6); }
      else { a = Math.max(0, Math.sin(t * (0.8 + f) + i * 2)) * Math.min(1, night * 1.6); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a * 0.35; c.fillStyle = '#d9f07a'; c.beginPath(); c.arc(x, y, 3.2, 0, 7); c.fill(); c.globalAlpha = a; c.beginPath(); c.arc(x, y, 0.8, 0, 7); c.fill(); c.globalCompositeOperation = 'source-over'; }
    }
    c.globalAlpha = 1;
  }
  return { burst: burst, tick: tick, items: items, air: air, mist: mist, BURST: BURST, clear: function () { L = []; }, count: function () { return L.length; } };
})();
