import { describe, expect, it } from 'vitest';
import { Early, Guard, Held, Pad, PAD_REACH, TAP_GUARD_MS, Tell } from '../src/touch.ts';

describe('the sliding pad', () => {
  it('is a tap until the thumb has slid, then a push that grows with the slide', () => {
    const pad = new Pad();
    pad.down(1, 100, 600);
    pad.move(1, 105, 603);
    expect([pad.steering, pad.x]).toEqual([false, 0]);
    expect(pad.up(1)).toBe(true);
    pad.down(1, 100, 600);
    pad.move(1, 100 + PAD_REACH / 2, 600);
    expect(pad.x).toBeCloseTo(0.5);
    pad.move(1, 100 + PAD_REACH, 600);
    expect(pad.x).toBeCloseTo(1);
    expect(pad.up(1)).toBe(false);
    expect([pad.x, pad.y, pad.held]).toEqual([0, 0, false]);
  });

  it('comes along under a thumb that slides far, so turning back is felt at once', () => {
    const pad = new Pad();
    pad.down(1, 100, 600);
    pad.move(1, 300, 600);
    expect(pad.x).toBeCloseTo(1);
    // Half the pad's reach back, not two hundred units: he already goes the other way a little later.
    pad.move(1, 300 - PAD_REACH - 20, 600);
    expect(pad.x).toBeLessThan(0);
  });

  it('is one thumb\'s: a second finger neither steers it nor lets it go', () => {
    const pad = new Pad();
    pad.down(1, 100, 600);
    pad.move(1, 140, 600);
    expect(pad.down(2, 300, 600)).toBe(false);
    pad.move(2, 0, 0);
    pad.up(2);
    expect(pad.x).toBeGreaterThan(0.8);
  });
});

describe('a held button', () => {
  it('lets go on its own finger\'s lift and on nothing else', () => {
    const b = new Held();
    expect(b.down(4)).toBe(true);
    expect(b.down(5)).toBe(false);
    expect(b.up(5)).toBe(false);
    expect(b.on).toBe(true);
    expect(b.up(4)).toBe(true);
    expect(b.on).toBe(false);
  });
});

describe('a press a little early', () => {
  it('is kept for 150 ms, and used once', () => {
    const p = new Early();
    p.press(1000);
    expect(p.take(1100, false)).toBe(false);
    expect(p.take(1140, true)).toBe(true);
    expect(p.take(1141, true)).toBe(false);
    p.press(2000);
    expect(p.take(2151, true)).toBe(false);
  });
});

describe('the guard', () => {
  it('stands 0.45 s for a tap', () => {
    const g = new Guard();
    g.down(1000);
    g.up(1080);
    expect(g.on(1000 + TAP_GUARD_MS - 1)).toBe(true);
    expect(g.on(1000 + TAP_GUARD_MS)).toBe(false);
  });

  it('stands until the lift for a hold', () => {
    const g = new Guard();
    g.down(1000);
    expect(g.on(9000)).toBe(true);
    g.up(9000);
    expect(g.on(9000)).toBe(false);
  });
});

describe('the tell', () => {
  it('is there for the length of the wind-up and says how near the blow is', () => {
    const t = new Tell();
    expect(t.on(0)).toBe(false);
    t.start(1000, 500);
    expect([t.on(1000), t.share(1250), t.on(1499), t.on(1500)]).toEqual([true, 0.5, true, false]);
    t.stop();
    expect(t.on(1200)).toBe(false);
  });
});
