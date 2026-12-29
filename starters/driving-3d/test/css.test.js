import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Robin, 2026-11-10: "When i stop at a spot, i cant click anything, for example kör vidare". The stick's rules were
// written `.stick .rows` and `.stick .row`, and the game puts the class `stick` on <body> while the stick is the
// control: so they caught the place panel's rows (laid over its "Kör vidare" button), the job board's and the
// log's. A class the code puts on <body> must never start a selector by itself.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const css = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n').replace(/\/\*[\s\S]*?\*\//g, '');
const selectors = [...css.matchAll(/(^|[{}])\s*([^{}@]+?)\s*\{/g)].flatMap((m) => m[2].split(',').map((s) => s.trim())).filter(Boolean);

describe('the page styles', () => {
  it('are read as selectors', () => {
    expect(selectors.length).toBeGreaterThan(150);
    expect(selectors).toContain('.zone.stick .rows');
  });

  it('never start a selector with a class that sits on <body> (stick, pad-left, pad-middle, pad-right)', () => {
    const loose = selectors.filter((s) => /^\.(stick|pad-left|pad-middle|pad-right)(?![\w-])/.test(s));
    expect(loose).toEqual([]);
  });

  it('give every button of the HUD its own touch, though the HUD lets touches through to the road', () => {
    // (Robin, 2026-12-22, of a round button added later: "that button doesnt work". It inherited `pointer-events:
    // none` from the HUD, and a script's click() works all the same: only a real press where it stands shows it,
    // which is `npm run headless -- --press "#rangeBtn"`.)
    const rule = (sel) => (css.match(new RegExp(`(?:^|[}\\s,])${sel}\\s*\\{([^}]*)\\}`)) || [])[1] || '';
    expect(rule('#hud')).toMatch(/pointer-events:\s*none/);
    expect(rule('#hud button')).toMatch(/pointer-events:\s*auto/);
  });

  it('keep the shared names "rows" and "row" inside their own part of the screen', () => {
    // Inside an id, the stick's own zone, or a sheet (the sheets' rows are meant to look alike).
    const loose = selectors.filter((s) => /\.rows?(?![\w-])/.test(s) && !/^(#[\w-]+|\.zone\.stick|\.sheet)\s/.test(s));
    expect(loose).toEqual([]);
  });
});
