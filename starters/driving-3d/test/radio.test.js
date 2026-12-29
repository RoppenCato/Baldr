// Songs, as stations (audio/radio.js). The songs here are made up: the starter's own list is empty.
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync } from 'node:fs';
import { createRadio, whereAt } from '../src/audio/radio.js';
import { STATIONS } from '../src/audio/stations.js';

const station = { id: 'one', name: 'Station One', tracks: [1, 2, 3].map((i) => ({ file: `music/${i}.mp3`, title: `Song ${i}`, artist: 'Nobody', seconds: 180 })) };

/** The browser's own player, playing nothing: what was made of it. */
function fakePlayers() {
  const made = [];
  globalThis.Audio = class {
    constructor() {
      Object.assign(this, { src: '', volume: 1, plays: 0 });
      made.push(this);
    }
    play() {
      this.plays++;
      return Promise.resolve();
    }
    pause() {}
    removeAttribute() {
      this.src = '';
    }
    load() {}
  };
  return made;
}
afterEach(() => delete globalThis.Audio);

describe('the stations', () => {
  it('every song in the list is a file of the game, three minutes at most, with a title and its maker', () => {
    for (const st of STATIONS) for (const t of st.tracks) {
      expect(existsSync(new URL('../public/audio/' + t.file, import.meta.url)), t.file).toBe(true);
      expect(t.title && t.artist, t.file).toBeTruthy();
      expect(t.seconds, t.file).toBeLessThanOrEqual(181);
    }
  });

  it('a station is where the clock says: in the middle of a song, round and round, never in a song\'s last seconds', () => {
    const tracks = [{ seconds: 100 }, { seconds: 200 }, { seconds: 50 }];
    expect(whereAt(tracks, 42.7)).toEqual({ index: 0, at: 42 });
    expect(whereAt(tracks, 350 + 150)).toEqual({ index: 1, at: 50 });
    expect(whereAt(tracks, 95)).toEqual({ index: 1, at: 0 });
    expect(whereAt(tracks, 345)).toEqual({ index: 0, at: 0 });
    expect(whereAt([], 10)).toEqual({ index: 0, at: 0 });
  });

  it('fetches each song whole, goes on to the next when one ends and says which, and lets go of every song', async () => {
    const [player] = [fakePlayers()];
    const [told, fetched, freed] = [[], [], []];
    const radio = createRadio({ volume: () => 0.5, clock: () => 30, onTrack: (t) => told.push(t.title), fetchSong: async (u) => (fetched.push(u), 'mem:' + u), freeSong: (u) => freed.push(u) });
    expect(await radio.play(station)).toEqual({ on: true, name: 'Station One', track: station.tracks[0] });
    expect(radio.station).toBe('one');
    const p = player[0];
    expect([p.src, p.currentTime, p.volume]).toEqual(['mem:audio/music/1.mp3', 30, 0.5]);
    // Twenty seconds from its end the next song is fetched, once.
    p.duration = 180;
    for (const t of [100, 165, 166]) {
      p.currentTime = t;
      p.ontimeupdate();
    }
    expect(fetched).toEqual(['audio/music/1.mp3', 'audio/music/2.mp3']);
    await p.onended();
    expect(p.src).toBe('mem:audio/music/2.mp3');
    expect(told).toEqual(['Song 2']);
    expect(p.plays).toBe(3); // the breath of silence in the tap, the first song, the second
    for (let i = 0; i < 2; i++) await p.onended();
    expect(p.src).toBe('mem:audio/music/1.mp3'); // round to the first again
    radio.off();
    expect([radio.on, p.src, p.onended]).toEqual([false, '', null]);
    expect(freed.length).toBe(fetched.length);
  });

  it('a song that cannot be had says so; one that comes after he turned it off never starts; muted plays nothing', async () => {
    const made = fakePlayers();
    const none = createRadio({ fetchSong: async () => Promise.reject(new Error('offline')), freeSong: () => {} });
    expect((await none.play(station)).error).toMatch(/could not be played/);
    expect(none.on).toBe(false);
    let arrive;
    const freed = [];
    const slow = createRadio({ clock: () => 0, fetchSong: () => new Promise((ok) => (arrive = ok)), freeSong: (u) => freed.push(u) });
    const asked = slow.play(station);
    slow.off();
    arrive('mem:late');
    expect((await asked).on).toBe(false);
    expect(freed).toEqual(['mem:late']);
    const n = made.length;
    expect((await createRadio({ muted: true }).play(station)).error).toMatch(/off/);
    expect(made.length).toBe(n);
  });
});
