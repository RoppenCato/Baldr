// Plays by the same wishes as a hand, never by looking into the rules' pockets: it proves that the game can be won, and plays behind the title.
import { N } from './numbers.js';
export const bot = () => (s) => { const h = { x: 0, y: 0, taps: [], drag: null }; if (!s.end && s.wait <= -0.1 && Math.abs(s.p.x - s.ring) < N.ring * 0.5) h.taps = [{ x: s.p.x, y: s.p.y }]; return h; };
