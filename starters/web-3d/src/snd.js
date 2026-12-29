// The sounds: rows in src/data/sounds.json, files in public/sounds (tools/sounds.mjs). A sound has a place: it is softer far off and comes from its side. No two alike in a row, a
// little higher or lower each time. The music is streamed and never in the way of the first picture; there is none of its own for a fight.
// A browser gives no sound before the first press: wake() is called by it. ?mute=1 makes everything silent (every test and every hidden run), ?vol=0..1 sets the whole.
import D from './data/sounds.json';
import { TAU, clamp, smooth, wrap } from './rules/maths.js';

const base = import.meta.env.BASE_URL, near = 4.5,
  HIT = { blade: 'hit_blade', thrust: 'hit_thrust', blunt: 'hit_blunt', magic: 'hit_blunt', arrow: 'hit_arrow', bolt: 'fizz' },
  SWING = { blade: 'swing_blade', thrust: 'swing_thrust', blunt: 'swing_blade', magic: 'cast' };
// What answers a foot or a press is heard at once: a take whose beginning is slow starts 0.08 s before its loud part (craft/sound.md, "On time").
const QUICK = /^(step_|tap|take|hit_|block|jump|land)/;
function loudAt(b) {
  const x = b.getChannelData(0), w = Math.round(b.sampleRate * 0.005), v = [];
  for (let i = 0; i < x.length; i += w) { let s = 0; for (let j = i; j < Math.min(i + w, x.length); j++) s += x[j] * x[j]; v.push(s); }
  const top = Math.max(...v); return top ? v.findIndex((s) => s >= 0.49 * top) * 0.005 : 0;
}
export class Snd {
  constructor(spec, { mute = false, volume = 1, music = 0.55 } = {}) {
    this.spec = spec; this.mute = mute; this.v = { all: volume, music }; this.files = new Map(); this.turns = {}; this.ear = { x: 0, z: 0, yaw: 0 };
    this.loops = {}; this.stepped = 0; this.said = new Map(); this.birds = 6; this.missing = new Set();
  }
  /** From a press of his: only then may a page be heard. */
  wake() {
    if (this.mute) return; if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = this.ctx = new C(); this.out = c.createGain();
    this.out.gain.value = this.v.all; const soft = c.createDynamicsCompressor(); soft.threshold.value = -14; soft.ratio.value = 4; soft.attack.value = 0.002;
    soft.release.value = 0.16; this.out.connect(soft).connect(c.destination);
    this.loop('wind'); if (this.spec.world.weather === 'rain') this.loop('rain'); this.loop('fire');
    const first = ['swing_blade', 'swing_thrust', 'swing_heavy', 'hit_blade', 'hit_thrust', 'hit_blunt', 'hit_great', 'block', 'shield_stop', 'parry', 'hurt',
      'guard', 'dodge', 'jump', 'land', 'step_grass', 'tap', 'falls', 'warn_man', 'warn_wolf', 'warn_boar'];
    first.forEach((n) => { for (let k = 1; k <= D.sounds[n].n; k++) this.get(`${n}_${k}`); }); this.song();
  }
  get(name) {
    if (!this.files.has(name))
      this.files.set(name, fetch(`${base}sounds/${name}.mp3`)
        .then((r) => (r.ok && !/html/.test(r.headers.get('content-type') || '') ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => this.ctx.decodeAudioData(b))
        .catch(() => { if (!this.missing.has(name)) { this.missing.add(name); console.warn(`sound ${name} could not be fetched`); } return null; }));
    return this.files.get(name);
  }
  /** name of a row; at: [x, y, z] or nothing (in his own head); k: how loud beside the row's own. */
  async play(name, at = null, k = 1, { pitch = 1, wait = 0 } = {}) {
    const r = D.sounds[name]; if (!r || !this.ctx || this.v.all <= 0 || document.hidden) return; let g = r.gain * k, side = 0;
    if (at) {
      const dx = at[0] - this.ear.x, dz = at[2] - this.ear.z, d = Math.hypot(dx, dz); if (d > 70) return; g *= near / Math.max(near, d) * smooth(70, 40, d);
      side = -Math.sin(wrap(Math.atan2(dx, dz) - this.ear.yaw)) * clamp(d / 6, 0, 0.8);
    }
    if (g < 0.004) return;
    const t = this.turns[name] = ((this.turns[name] ?? Math.floor(Math.random() * r.n)) + 1 + (r.n > 2 && Math.random() < 0.3 ? 1 : 0)) % r.n,
      asked = this.ctx.currentTime, b = await this.get(`${name}_${t + 1}`); if (!b || this.ctx.currentTime - asked > 0.35) return;
    const c = this.ctx, s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.playbackRate.value = pitch * (0.95 + Math.random() * 0.1);
    v.gain.value = g; s.connect(v);
    if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = side; v.connect(p).connect(this.out); } else v.connect(this.out);
    if (QUICK.test(name)) {
      b.skip ??= Math.max(0, loudAt(b) - 0.08);
      if (b.skip) { v.gain.setValueAtTime(0, c.currentTime + wait); v.gain.linearRampToValueAtTime(g, c.currentTime + wait + 0.008); }
    }
    s.start(c.currentTime + wait, b.skip ?? 0);
  }
  async loop(name) {
    const v = this.loops[name] = this.ctx.createGain(); v.gain.value = 0; v.connect(this.out); const b = await this.get(`${name}_1`); if (!b) return;
    const s = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = 0.06; s.loopEnd = b.duration - 0.08; s.connect(v);
    s.start(0, Math.random() * b.duration * 0.8);
  }
  level(name, k) { const v = this.loops[name]; if (v) v.gain.setTargetAtTime(k * D.sounds[name].gain, this.ctx.currentTime, 0.25); }

  // ---- the music ---- `sound.music` of the idea: calm (chosen by the hour and the land), a row's own name, or none
  which(G) {
    const m = this.spec.sound.music; if (m === 'none' || m === '') return null; if (D.music[m]) return m; const h = G?.hour ?? this.spec.world.hour;
    if (this.spec.world.kind === 'snow') return 'snow'; return h < 5 || h > 21.5 ? 'night' : h < 7.5 || h > 17.5 ? 'dusk' : 'day';
  }
  song(G) {
    const n = this.which(G); if (!this.ctx || !n) return; this.tune ||= new Audio(); const a = this.tune; if (this.now === n && !a.ended) return; this.now = n;
    this.rest = 0; a.src = `${base}sounds/music_${n}.mp3`; a.volume = clamp(this.v.music * this.v.all * D.music[n].gain, 0, 1);
    a.onended = () => { this.rest = 14 + Math.random() * 20; this.now = null; }; a.play().catch(() => { this.now = null; this.rest = 5; });
  }
  volume(all, music) {
    this.v.all = all; this.v.music = music; if (this.out) this.out.gain.setTargetAtTime(all, this.ctx.currentTime, 0.03);
    if (this.tune && this.now) this.tune.volume = clamp(music * all * D.music[this.now].gain, 0, 1);
  }
  /** The page went to the back, or came again. */
  hush(on) { if (!this.ctx) return; if (on) { this.tune?.pause(); this.ctx.suspend(); } else { this.ctx.resume(); if (this.now) this.tune.play().catch(() => {}); } }

  see(events, G) {
    if (!this.ctx) return;
    const h = G.hero, foe = (e) => G.foes.find((f) => f.id === e.who), once = (key, s) => {
      const t = this.said.get(key) ?? -99; if (this.ctx.currentTime - t < s) return false; this.said.set(key, this.ctx.currentTime); return true;
    };
    for (const e of events) switch (e.k) {
      case 'swing': if (e.what === 'bow') break;
      if (e.kind === 'great' || e.kind === 'last') this.play('swing_heavy', null, e.kind === 'great' ? 1.3 : 1); else this.play(SWING[e.what] || 'swing_blade');
      break;
      case 'wind': this.play('guard', null, 0.7, { pitch: 0.9 }); break;
      case 'hit': this.play(HIT[e.what] || 'hit_blade', e.at, e.big ? 0.8 : 0.9); if (e.big) this.play('hit_great', e.at, 0.8);
      if (once(`p${e.who}`, 0.5)) this.play(`pain_${e.sound}`, e.at, 1, { wait: 0.04 }); break;
      case 'block': this.play(e.hero ? 'block' : 'shield_stop', e.at, 0.85); break;
      case 'parry': this.play('parry', e.at, 0.7); break;
      case 'ouch': this.play('hurt', null, clamp(0.55 + e.d / 40, 0.55, 1)); break;
      case 'died': this.play('falls', null, 1.2, { wait: 0.5 }); break;
      case 'fell': this.play(e.sound === 'man' ? 'death_man' : e.sound === 'blob' ? 'death_blob' : `pain_${e.sound}`, e.at, 1);
      this.play('falls', e.at, 0.9, { wait: 0.45 }); break;
      case 'rouse': if (once('rouse', 1.5)) this.play(e.sound === 'wolf' && once('howl', 25) ? 'howl' : `voice_${e.sound}`, e.at ?? foe(e)?.p, 0.9); break;
      case 'warn': this.play(`warn_${e.sound}`, foe(e)?.p); if (e.sound !== 'man' && once(`w${e.who}`, 2)) this.play(`voice_${e.sound}`, foe(e)?.p, 0.6); break;
      case 'guard': this.play('guard'); break; case 'dodge': this.play('dodge'); break; case 'jump': this.play('jump'); break;
      case 'land': this.play(e.wet ? 'splash' : 'land', null, 0.35 + 0.75 * e.hard); break; case 'splash': this.play('splash'); break;
      case 'draw': this.play('draw'); break; case 'loose': this.play(e.what === 'magic' ? 'cast' : 'loose', e.at, 0.8); break;
      case 'stick': this.play('stick', e.at); break; case 'fizz': this.play('fizz', e.at); break; case 'burst': this.play('burst', null, 0.8); break;
      case 'thud': case 'struck': this.play('thud', e.at, e.k === 'struck' ? 1.4 : 1); break;
      case 'broken': this.play('hit_great', e.at); this.play('falls', e.at, 1.3, { wait: 0.6 }); break;
      case 'take': this.play('take'); break; case 'mend': this.play('mend'); break;
      case 'won': this.play('won', null, 1.4); break; case 'lost': this.play('lost'); break;
    }
  }
  /** Each picture: his steps (as his feet meet the ground in the picture), the wind, the fire near him, a bird now and then. */
  tick(dt, G, eye, th) {
    if (!this.ctx) return; const h = G.hero, L = G.land, W = this.spec.world; this.ear.x = h.p[0]; this.ear.z = h.p[2]; this.ear.yaw = eye.yaw;
    const pace = Math.hypot(h.v[0], h.v[2]), half = Math.floor(th * 2);
    if (half !== this.stepped) {
      this.stepped = half;
      if (h.swims) { if (pace > 0.6) this.play('swim', null, 0.7); }
      else if (h.ground && pace > 0.7 && !h.dash && !h.dead) {
        const d = L.depth(h.p[0], h.p[2]), what = d > 0.04 ? 'step_water' : W.kind === 'snow' ? 'step_snow'
          : W.kind === 'desert' || (d > -0.55 && W.kind !== 'forest') ? 'step_sand' : L.floor(h.p[0], h.p[2], h.p[1]) > L.ground(h.p[0], h.p[2]) + 0.05
          ? 'step_rock' : L.toRoad(h.p[0], h.p[2]) < 1.3 ? 'step_gravel' : 'step_grass'; this.play(what, null, (h.sneaks ? 0.25 : 0.55 + pace * 0.09));
      }
    }
    if ((this.slow = (this.slow || 0) - dt) < 0) {
      this.slow = 0.25; const up = smooth(2, 16, h.p[1]); this.level('wind', (W.weather === 'clear' ? 0.10 : 0.2) + 0.16 * up); this.level('rain', 1.5);
      let f = 99; for (const o of G.fires) f = Math.min(f, Math.hypot(o.x - h.p[0], o.z - h.p[2]));
      this.level('fire', 0.22 * near / Math.max(near, f) * smooth(26, 14, f));
      if (this.spec.sound.music === 'calm') { if (this.rest > 0) this.rest -= 0.25; else this.song(G); } else if (!this.now && !(this.rest > 0)) this.song(G);
      else if (this.rest > 0) this.rest -= 0.25;
    }
    this.birds -= dt;
    if (this.birds < 0) {
      this.birds = 5 + Math.random() * 13; const day = G.hour > 5 && G.hour < 21, a = Math.random() * TAU, r = 12 + Math.random() * 20;
      if (day && W.weather !== 'rain')
        this.play(W.kind === 'isle' ? 'bird_sea' : W.kind === 'snow' || W.kind === 'desert' ? 'bird_far' : W.kind === 'forest' ? 'bird_wood'
          : Math.random() < 0.5 ? 'bird_meadow' : 'bird_wood', [h.p[0] + Math.sin(a) * r, 6, h.p[2] + Math.cos(a) * r], 0.8);
    }
  }
  drop() { this.tune?.pause(); this.ctx?.close(); }
}
