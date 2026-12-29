// For the tests of the sound: a device that plays nothing and remembers.
/** A sound device that plays nothing: every part remembers the last value each of its dials was set to. */
export function fakeContext() {
  const made = [];
  const param = (v = 0) => ({
    value: v,
    setValueAtTime(x) { this.value = x; },
    setTargetAtTime(x) { this.value = x; },
    linearRampToValueAtTime(x) { this.value = x; },
    exponentialRampToValueAtTime(x) { this.value = x; },
    cancelScheduledValues() {},
  });
  const node = (kind, extra = {}) => {
    const n = { kind, connect: (to) => to, disconnect() {}, start() { this.started = true; }, stop() { this.stopped = true; }, ...extra };
    made.push(n);
    return n;
  };
  return {
    made,
    currentTime: 1,
    sampleRate: 8000,
    state: 'running',
    destination: node('out'),
    resume() {},
    suspend() {},
    createGain: () => node('gain', { gain: param(1) }),
    createOscillator: () => node('osc', { type: 'sine', frequency: param(440), detune: param(0) }),
    createBiquadFilter: () => node('filter', { type: 'lowpass', frequency: param(350), Q: param(1), gain: param(0) }),
    createDynamicsCompressor: () => node('limit', { threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() }),
    createBufferSource: () => node('source', { buffer: null, loop: false, playbackRate: param(1) }),
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
    createDelay: () => node('delay', { delayTime: param(0) }),
    createConvolver: () => node('convolver', { buffer: null }),
    createStereoPanner: () => node('pan', { pan: param(0) }),
    createWaveShaper: () => node('shaper', { curve: null }),
    // (A decoded file is known here by its address.)
    decodeAudioData: async (bytes) => ({ duration: 2, file: bytes }),
  };
}
/** Fetches: every file is here (its content its own address), or none is. */
export const here = async (url) => ({ ok: true, arrayBuffer: async () => url });
export const gone = async () => ({ ok: false });
