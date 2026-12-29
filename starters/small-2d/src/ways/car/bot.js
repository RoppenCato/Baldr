// Drives "car" with the same way of driving as the rivals, all it dares.
import { wish } from './rules.js';
export const bot = () => (s) => { const w = wish(s, s.me, 1); return { ...w, x: w.steer, y: w.gas ? -1 : w.brake ? 1 : 0, a: false, b: false, taps: [], drag: null }; };
