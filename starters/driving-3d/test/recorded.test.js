// The recorded sounds: each plays when its file has come, and the one made in code when it has not, so nothing in the
// game waits for a file. And which loops of a recorded engine are heard at which revs, and how fast each is played.
import { describe, expect, it } from 'vitest';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createSound } from '../src/audio/sound.js';
import { createBank } from '../src/audio/bank.js';
import { createEngineVoice, layerGains, layerRate, revsOf, RATE_MAX, RATE_MIN } from '../src/audio/engine.js';
import { ENGINE_SETS, ROAD_SOUNDS } from '../src/audio/recordings.js';
import { CARS, engineOf, soundOf } from '../src/data/cars.js';
import { fakeContext, gone, here } from './fakeSound.js';

const nameOf = (n) => n.buffer.file.replace(/^.*\/([^/]+)\.ogg$/, '$1');
/** The recorded files that were started, by name ("crash_small_1", "wind"), in order; and how many noises made in code. */
const played = (ctx) => ctx.made.filter((n) => n.kind === 'source' && n.buffer && n.buffer.file && n.started).map(nameOf);
const noises = (ctx) => ctx.made.filter((n) => n.kind === 'source' && n.buffer && !n.buffer.file && n.started).length;

async function sounding(fetcher, voice = {}, recorded = null) {
  const ctx = fakeContext();
  const sound = createSound({ context: ctx, fetcher });
  sound.unlock();
  sound.setEngine('sporty', { horn: 'small', pops: 1, ...voice }, recorded);
  await sound.loaded();
  return { ctx, sound };
}

describe('the files', () => {
  const AUDIO = new URL('../public/audio/', import.meta.url);
  const files = [...Object.values(ROAD_SOUNDS).flatMap((s) => s.files), ...Object.values(ENGINE_SETS).flatMap((s) => s.layers.map((l) => l.file))];

  it('every sound the game plays is here, every file here is played, and each has its line in the credits', () => {
    for (const f of files) expect(existsSync(new URL(f, AUDIO)), f).toBe(true);
    const lying = ['engines', 'road'].flatMap((d) => readdirSync(new URL(d + '/', AUDIO)).map((f) => `${d}/${f}`));
    expect(lying.sort()).toEqual([...files].sort());
    // (a row of loops has one line: `old_four_1` to `3`)
    const credits = readFileSync(new URL('CREDITS.md', AUDIO), 'utf8');
    for (const f of files) {
      const name = f.replace(/^.*\//, '').replace('.ogg', '');
      expect([name, name.replace(/_\d$/, '_1')].some((n) => credits.includes('`' + n + '`')), f).toBe(true);
    }
  });

  it('are small: under a megabyte and a half in all', () => {
    let kb = 0;
    for (const d of ['engines', 'road']) for (const f of readdirSync(new URL(d + '/', AUDIO))) kb += statSync(new URL(`${d}/${f}`, AUDIO)).size / 1024;
    console.log(`  the recorded sounds: ${Math.round(kb)} kB`);
    expect(kb).toBeLessThan(1500);
  });

  it('every car\'s engine and horn are in the lists', () => {
    for (const [name, set] of Object.entries(ENGINE_SETS)) {
      expect(set.redline, name).toBeGreaterThan(set.idle);
    }
    for (const car of CARS) {
      const s = soundOf(car);
      if (['none', 'electric'].includes(engineOf(car))) expect(s.recorded, car.id).toBeNull();
      if (s.recorded) expect(ENGINE_SETS[s.recorded.set], car.id).toBeTruthy();
      expect([null, 'small', 'big'], car.id).toContain(s.horn);
    }
  });
});

describe('the recorded sounds of the drive', () => {
  it('with the files here the loops run and the car\'s own engine plays; a drive with a slide and gravel has no fault', async () => {
    const { ctx, sound } = await sounding(here, {}, { set: 'rally_four' });
    expect(sound.recorded).toBe(ENGINE_SETS.rally_four);
    const loops = ctx.made.filter((n) => n.kind === 'source' && n.buffer && n.buffer.file && n.loop);
    expect(loops.map(nameOf).sort()).toEqual(['gravel', 'rally_four_1', 'rally_four_2', 'rally_four_3', 'rally_four_4', 'tyres_howl', 'tyres_squeal', 'wind']);
    for (let i = 0; i < 120; i++) sound.drive({ speed: 5 + i * 0.3, top: 60, pull: i < 80 ? 1 : 0, drift: i > 40 && i < 70 ? 0.6 : 0, offRoad: i > 90, running: true });
    for (const n of ctx.made) for (const k of ['gain', 'frequency', 'playbackRate']) if (n[k]) expect(Number.isFinite(n[k].value), `${n.kind}.${k}`).toBe(true);
    // Another car: the old engine's loops stop, the new one's start; a car with none is made in code.
    sound.setEngine('big', null, { set: 'diesel' });
    await sound.loaded();
    expect(sound.recorded).toBe(ENGINE_SETS.diesel);
    expect(loops.filter((l) => nameOf(l).startsWith('rally')).every((l) => l.stopped)).toBe(true);
    sound.setEngine('electric');
    expect(sound.recorded).toBe(null);
  });

  it('a crash is a recorded one by how hard, with glass when it is a wreck, and a pile of bumps is one crash', async () => {
    const { ctx, sound } = await sounding(here);
    const before = played(ctx).length;
    for (const k of [0.15, 0.5, 0.95]) {
      sound.crash(k);
      ctx.currentTime += 1;
    }
    const got = played(ctx).slice(before);
    expect(got[0]).toMatch(/^crash_small_[123]$/);
    expect(got[1]).toMatch(/^crash_middle_[123]$/);
    expect(got[2]).toMatch(/^crash_large_[12]$/);
    expect(got[3]).toBe('glass');
    for (let i = 0; i < 3; i++) sound.crash(0.2);
    expect(played(ctx).length).toBe(before + 5);
  });

  it('the horn, the gearbox, a landing and the starter are recorded; an electric car has no starter', async () => {
    const { ctx, sound } = await sounding(here);
    sound.horn();
    sound.shift(true);
    sound.land(0.3);
    sound.ignition();
    const got = played(ctx);
    expect(got.some((n) => n === 'gear_1' || n === 'gear_2')).toBe(true);
    for (const n of ['horn_small', 'landing', 'starter']) expect(got).toContain(n);
    const e = await sounding(here);
    e.sound.setEngine('electric');
    e.sound.ignition();
    expect(played(e.ctx)).not.toContain('starter');
  });

  it('the gas let up at high revs: an exhaust that pops is heard, a plain one is not', async () => {
    for (const [pops, heard] of [[1, true], [0, false]]) {
      const { ctx, sound } = await sounding(here, { pops });
      for (let i = 0; i < 30; i++) sound.drive({ speed: 55, top: 60, pull: 1, drift: 0, offRoad: false, running: true });
      sound.drive({ speed: 55, top: 60, pull: 0, drift: 0, offRoad: false, running: true });
      expect(played(ctx).includes('backfire')).toBe(heard);
    }
  });

  it('with no file to be had, everything still sounds: made in code', async () => {
    const { ctx, sound } = await sounding(gone, {}, { set: 'rally_four' });
    expect(sound.recorded).toBe(null);
    const n0 = noises(ctx);
    sound.crash(0.6);
    sound.shift(true);
    sound.land(0.3);
    expect(noises(ctx)).toBe(n0 + 3);
    const oscs = ctx.made.filter((n) => n.kind === 'osc').length;
    sound.horn();
    expect(ctx.made.filter((n) => n.kind === 'osc').length).toBe(oscs + 2);
    sound.ignition();
    for (let i = 0; i < 60; i++) sound.drive({ speed: 30, top: 60, pull: 1, drift: 0.5, offRoad: i > 30, running: true });
    expect(played(ctx)).toEqual([]);
  });

  it('a file the browser cannot read is the same as one that never came', async () => {
    const ctx = fakeContext();
    ctx.decodeAudioData = async () => Promise.reject(new Error('not a format I know'));
    const sound = createSound({ context: ctx, fetcher: here });
    sound.unlock();
    sound.setEngine('small', null, { set: 'old_four' });
    await sound.loaded();
    expect(sound.recorded).toBe(null);
    sound.crash(0.5);
    expect(played(ctx)).toEqual([]);
  });

  it('a file is fetched once and kept; one that cannot be had is not asked for again', async () => {
    const asked = [];
    const bank = createBank(fakeContext(), { base: 'a/', fetcher: async (u) => (asked.push(u), { ok: !u.includes('missing'), arrayBuffer: async () => u }) });
    expect(bank.play(['hit1.mp3', 'hit2.mp3'], {})).toBe(false); // nothing here yet: the stand-in plays
    for (const f of ['hit1.mp3', 'hit2.mp3', 'hit1.mp3', 'missing.mp3', 'missing.mp3']) await bank.load(f);
    expect(asked).toEqual(['a/hit1.mp3', 'a/hit2.mp3', 'a/missing.mp3']);
    expect(bank.play(['hit1.mp3', 'hit2.mp3'], {})).toBe(true);
    expect(bank.play('missing.mp3', {})).toBe(false);
  });
});

describe('the loops of a recorded engine', () => {
  const power = (g) => g.reduce((t, x) => t + x * x, 0);
  const set = [{ rpm: 800 }, { rpm: 2200, load: 'off' }, { rpm: 2200, load: 'on' }, { rpm: 3300 }];

  it('at a loop\'s own revs only that loop is heard, pulling or coasting by the load; an idle serves both', () => {
    const at = (rpm, load) => layerGains(set, rpm, load).map((x) => +x.toFixed(3));
    for (const load of [0, 0.4, 1]) expect(at(700, load)).toEqual([1, 0, 0, 0]);
    expect(at(2200, 1)).toEqual([0, 0, 1, 0]);
    expect(at(2200, 0)).toEqual([0, 1, 0, 0]);
    expect(at(9000, 1)).toEqual([0, 0, 0, 1]);
  });

  it('between two loops both are heard and the sound keeps its strength all the way', () => {
    for (const rpm of [800, 1500, 2200, 2800, 3300, 5000]) for (const load of [0, 0.5, 1]) expect(power(layerGains(set, rpm, load)), `${rpm} ${load}`).toBeCloseTo(1, 5);
    expect(layerGains([{ rpm: 2000 }], 5000, 0.2)).toEqual([1]);
  });

  it('a loop is sped up to the revs, within what still sounds like an engine', () => {
    expect(layerRate({ rpm: 3000 }, 4500)).toBeCloseTo(1.5, 5);
    expect(layerRate({ rpm: 3000 }, 100)).toBe(RATE_MIN);
    expect(layerRate({ rpm: 1000 }, 9000)).toBe(RATE_MAX);
    const s = { idle: 800, redline: 6800 };
    expect(revsOf(s, 0.08)).toBe(800);
    expect(revsOf(s, 1)).toBe(6800);
  });

  it('the voice plays nothing until every loop of the set is here', () => {
    const ctx = fakeContext();
    const v = createEngineVoice(ctx, {});
    const two = { idle: 800, redline: 6000, layers: [{ rpm: 1000 }, { rpm: 4000 }] };
    expect(v.use(two, [{ duration: 1 }, null])).toBe(false);
    expect(v.set).toBe(null);
    expect(v.use(two, [{ duration: 1 }, { duration: 1 }])).toBe(true);
    v.update({ rpm: 4000, load: 1, loud: 0.5 });
    expect(ctx.made.filter((n) => n.kind === 'source').map((s) => s.playbackRate.value)).toEqual([RATE_MAX, 1]);
  });
});
