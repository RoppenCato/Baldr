// Songs, as stations: a few free songs each, one after the other, tuned in to where the station is on the clock, as a
// real radio. A long song is a file played by the browser's own player, never decoded whole by Web Audio (three minutes
// take some 30 MB there). The list is empty in the starter: audio/stations.js says where songs come from.

const NOT_NOW = 'The station could not be played just now.';

/**
 * Where a station is at `seconds` on the clock: its songs go round and round, so tuning in lands in the middle of
 * a song, as on a real radio. Returns { index, at } (which song, how far in). A song with under ten seconds left
 * is skipped to the start of the next. Pure.
 */
export function whereAt(tracks, seconds) {
  const total = tracks.reduce((t, x) => t + x.seconds, 0);
  if (!tracks.length || !(total > 0)) return { index: 0, at: 0 };
  let pos = ((seconds % total) + total) % total;
  for (let i = 0; i < tracks.length; i++) {
    if (pos < tracks[i].seconds) return pos > tracks[i].seconds - 10 ? { index: (i + 1) % tracks.length, at: 0 } : { index: i, at: Math.floor(pos) };
    pos -= tracks[i].seconds;
  }
  return { index: 0, at: 0 };
}

/** A breath of silence (a tenth of a second, as a WAV in an address), to start a player within a tap. */
let breath = null;
function silence() {
  if (breath) return breath;
  const n = 800; // 0.1 s at 8000 samples a second, 8 bits, one channel
  const b = new Uint8Array(44 + n).fill(128);
  const v = new DataView(b.buffer);
  const put = (at, s) => [...s].forEach((c, i) => (b[at + i] = c.charCodeAt(0)));
  put(0, 'RIFF');
  v.setUint32(4, 36 + n, true);
  put(8, 'WAVEfmt ');
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, 8000, true);
  v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true);
  v.setUint16(34, 8, true);
  put(36, 'data');
  v.setUint32(40, n, true);
  breath = 'data:audio/wav;base64,' + btoa(String.fromCharCode(...b));
  return breath;
}

/**
 * @param muted the game runs silent (`?mute=1`)
 * @param volume () => the radio's level, 0..1
 * @param onTrack (track, station) => told when a station goes on to its next song
 * @param clock () => seconds, the clock a station's place is read from
 * @param base where the songs are, with a slash at the end
 * @param fetchSong (url) => Promise of an address the whole song can be played from (the phone's memory)
 * @param freeSong (address) => lets go of a song fetched so
 */
export function createRadio({
  muted = false,
  volume = () => 0.6,
  onTrack = null,
  clock = () => Date.now() / 1000,
  base = 'audio/',
  fetchSong = async (url) => {
    const res = await fetch(url);
    if (!res.ok) throw new Error('no song');
    return URL.createObjectURL(await res.blob());
  },
  freeSong = (u) => URL.revokeObjectURL(u),
} = {}) {
  let audio = null;
  let playing = null; // the station's id
  let held = null; // the song that is in the phone's memory now
  let turn = 0; // goes up each time the radio is stopped or changed, so a song still being fetched knows it is late

  function stop() {
    playing = null;
    turn++;
    if (!audio) return;
    audio.onended = null;
    audio.ontimeupdate = null;
    audio.pause();
    if (audio.removeAttribute) audio.removeAttribute('src');
    if (audio.load) audio.load();
    if (held) freeSong(held);
    held = null;
  }

  /**
   * A station: from where it is on the clock, then song after song. Each song is fetched whole and played from the
   * phone's memory (about 2 MB for three minutes), not streamed: some hosts (Cloudflare Pages, seen 2026-12-22) send
   * a whole file whatever part is asked for, so a streamed song could not start in its middle, and an iPhone may not
   * play such a file at all. The next song is fetched when this one has twenty seconds left.
   */
  async function playStation(station) {
    const tracks = station.tracks;
    const mine = turn;
    const w = whereAt(tracks, clock());
    let ahead = null; // { i, url: Promise } the next song, being fetched
    const start = async (i, at = 0) => {
      const url = await (ahead && ahead.i === i ? ahead.url : fetchSong(base + tracks[i].file));
      ahead = null;
      if (mine !== turn) {
        freeSong(url);
        return false;
      }
      if (held) freeSong(held);
      held = url;
      audio.src = url;
      audio.volume = Math.max(0, Math.min(1, volume()));
      if (at > 0) {
        // (Before the song's length is known this sets where it will start; some browsers want it said again after.)
        audio.currentTime = at;
        if (audio.addEventListener) audio.addEventListener('loadedmetadata', () => Math.abs(audio.currentTime - at) > 1.5 && (audio.currentTime = at), { once: true });
      }
      const next = (i + 1) % tracks.length;
      audio.ontimeupdate = () => {
        if (ahead || mine !== turn || !(audio.duration - audio.currentTime < 20)) return;
        const p = fetchSong(base + tracks[next].file);
        ahead = { i: next, url: p };
        // (A song fetched for nothing, because the radio was turned off meanwhile, is let go of.)
        p.then((u) => mine !== turn && freeSong(u), () => {});
      };
      audio.onended = async () => {
        if (mine !== turn) return;
        try {
          if (!(await start(next))) return;
          await audio.play();
          if (onTrack) onTrack(tracks[next], station);
        } catch {
          if (mine === turn) stop();
        }
      };
      return true;
    };
    try {
      if (!audio) audio = new Audio();
      // (A phone lets sound start only in the tap itself, and the song comes a moment later: a breath of silence
      // is started in the tap, so the song may follow on the same player.)
      audio.src = silence();
      Promise.resolve(audio.play()).catch(() => {});
      if (!(await start(w.index, w.at))) return { on: false, error: NOT_NOW };
      await audio.play();
      if (mine !== turn) return { on: false, error: NOT_NOW };
      playing = station.id;
      return { on: true, name: station.name, track: tracks[w.index] };
    } catch {
      if (mine === turn) stop();
      return { on: false, error: NOT_NOW };
    }
  }

  return {
    get on() {
      return !!playing;
    },
    /** The id of the station playing now, or null. */
    get station() {
      return playing;
    },
    /** Plays a station of stations.js, called within a tap. { on: true, name, track } or { on: false, error }. */
    async play(station) {
      stop();
      if (muted) return { on: false, error: 'The sound is off.' };
      return station && station.tracks.length ? playStation(station) : { on: false, error: NOT_NOW };
    },
    setVolume(v) {
      if (audio) audio.volume = Math.max(0, Math.min(1, v));
    },
    off: stop,
  };
}
