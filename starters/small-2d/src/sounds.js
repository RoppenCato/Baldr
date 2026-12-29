// Every sound the game may ask for. `code`: made while it plays, no file needed. `lib`: a recording in Baldr's library (library/sounds/, one of
// several takes); `node tools/sounds.mjs` copies those the game needs into sounds/, and a recording that is there is played instead of the code.
// `press`: it answers a press, so a recording that is slow to begin starts at its loud part; `skip`: seconds cut off its beginning, by hand.
// Parts of a coded sound: { w: wave or 'noise', f: tone or [from, to], t: seconds, at: seconds later, v: loudness }.
export const SOUNDS = {
  tap: { lib: 'world/menus/tap', press: true, code: [{ w: 'triangle', f: [520, 380], t: 0.06, v: 0.3 }] },
  go: { code: [{ w: 'triangle', f: 392, t: 0.12, v: 0.22 }, { w: 'triangle', f: 587, t: 0.3, at: 0.09, v: 0.24 }] },
  take: { code: [{ w: 'sine', f: 784, t: 0.1, v: 0.3 }, { w: 'sine', f: 1175, t: 0.22, at: 0.05, v: 0.26 }, { w: 'triangle', f: 2350, t: 0.08, at: 0.05, v: 0.05 }] },
  pop: { code: [{ w: 'sine', f: [340, 980], t: 0.07, v: 0.34 }, { w: 'noise', f: [3200, 900], t: 0.05, v: 0.12 }, { w: 'sine', f: 1320, t: 0.16, at: 0.05, v: 0.12 }] },
  wrong: { code: [{ w: 'triangle', f: [210, 120], t: 0.26, v: 0.34 }, { w: 'noise', f: [700, 160], t: 0.16, v: 0.24 }] },
  flip: { lib: 'world/menus/page', press: true, code: [{ w: 'noise', f: [2400, 900], t: 0.07, v: 0.12 }, { w: 'triangle', f: 330, t: 0.05, v: 0.12 }] },
  match: { code: [{ w: 'sine', f: 660, t: 0.12, v: 0.28 }, { w: 'sine', f: 880, t: 0.12, at: 0.08, v: 0.28 }, { w: 'sine', f: 1320, t: 0.3, at: 0.16, v: 0.24 }] },
  jump: { lib: 'world/steps/jump', press: true, code: [{ w: 'sine', f: [240, 520], t: 0.13, v: 0.22 }, { w: 'noise', f: [900, 300], t: 0.06, v: 0.1 }] },
  land: { lib: 'world/steps/land', code: [{ w: 'noise', f: [600, 120], t: 0.1, v: 0.3 }] },
  step: { lib: 'world/steps/step_grass', code: [{ w: 'noise', f: [800, 260], t: 0.05, v: 0.09 }] },
  swing: { lib: 'world/fight/swish', press: true, code: [{ w: 'noise', f: [600, 2600], t: 0.14, v: 0.16 }] },
  hit: { lib: 'world/fight/hit', press: true, code: [{ w: 'noise', f: [2200, 200], t: 0.12, v: 0.5 }, { w: 'sine', f: [190, 60], t: 0.14, v: 0.5 }] },
  kill: { lib: 'world/fight/falls_dead', code: [{ w: 'noise', f: [900, 90], t: 0.3, v: 0.4 }, { w: 'sine', f: [150, 45], t: 0.28, v: 0.4 }] },
  hurt: { lib: 'world/fight/hurt', press: true, code: [{ w: 'sawtooth', f: [230, 110], t: 0.2, v: 0.2 }, { w: 'noise', f: [1400, 200], t: 0.12, v: 0.3 }] },
  warn: { lib: 'world/fight/warn', code: [{ w: 'sine', f: [520, 640], t: 0.16, v: 0.07 }] },
  open: { code: [{ w: 'triangle', f: 523, t: 0.16, v: 0.2 }, { w: 'triangle', f: 784, t: 0.36, at: 0.12, v: 0.2 }, { w: 'noise', f: [300, 1200], t: 0.4, v: 0.08 }] },
  count: { code: [{ w: 'square', f: 392, t: 0.1, v: 0.12 }] },
  start: { code: [{ w: 'square', f: 784, t: 0.34, v: 0.13 }] },
  lap: { code: [{ w: 'triangle', f: 659, t: 0.12, v: 0.26 }, { w: 'triangle', f: 988, t: 0.3, at: 0.1, v: 0.26 }] },
  crash: { lib: 'driving/road/crash_middle', code: [{ w: 'noise', f: [1800, 120], t: 0.3, v: 0.5 }, { w: 'sine', f: [120, 45], t: 0.25, v: 0.5 }] },
  win: { code: [0, 1, 2, 3].map((i) => ({ w: 'triangle', f: [523, 659, 784, 1047][i], t: i === 3 ? 0.6 : 0.16, at: i * 0.12, v: 0.26 })) },
  lose: { code: [{ w: 'triangle', f: 392, t: 0.22, v: 0.24 }, { w: 'triangle', f: 311, t: 0.22, at: 0.18, v: 0.24 }, { w: 'triangle', f: [262, 185], t: 0.6, at: 0.36, v: 0.24 }] },
};
// Sounds that go on while they are asked for every frame: an engine, tyres. `place` and `music` are recordings only; their names come from the
// idea (sound.place, sound.music) or from the kind of world.
export const HUMS = {
  engine: { parts: [{ w: 'sawtooth', f: 100, v: 1 }, { w: 'square', f: 50, v: 0.5 }], cut: [300, 2500], q: 2, v: 0.13 },
  electric: { parts: [{ w: 'sine', f: 100, v: 1 }, { w: 'triangle', f: 50, v: 0.5 }], cut: [150, 1250], q: 2, v: 0.06 },
  skid: { lib: 'driving/road/tyres_squeal', parts: [{ w: 'noise', f: 1500, band: 3, v: 1 }], v: 0.12 },
  rough: { lib: 'driving/road/gravel', parts: [{ w: 'noise', f: 420, v: 1 }], v: 0.16 },
};
