import { describe, expect, it } from 'vitest';
import { migrate } from '../src/index.ts';
import { CLUMSY, play, SENSIBLE, type Played } from './bot.ts';

// The game played through. The numbers are for a person to read; the test itself asks only that the game stays whole,
// that it can be won, and that nobody stands still for long. `npm run balance` plays many more and shows the spread.

const LONG = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env?.BALANCE === '1';
const SEEDS = Array.from({ length: LONG ? 500 : 20 }, (_, i) => `seed ${i + 1}`);

/** The middle of all games, then the least and the most. */
function range(games: Played[], of: (g: Played) => number): string {
  const v = games.map(of).sort((a, b) => a - b);
  return `${v[v.length >> 1]!.toFixed(0)} (${v[0]!.toFixed(0)} to ${v[v.length - 1]!.toFixed(0)})`;
}

describe('a bot plays the game through', () => {
  for (const style of [SENSIBLE, CLUMSY]) {
    it(`${style.name}, ${SEEDS.length} seeds`, () => {
      const games = SEEDS.map((seed) => play(seed, style));
      console.log(
        `  [numbers] ${style.name}: ${games.filter((g) => g.won).length} of ${games.length} won; the middle, then the least and the most:\n` +
          `  [numbers]   time ${range(games, (g) => g.seconds)} s, steps ${range(games, (g) => g.moves)}, money ${range(games, (g) => g.gold)}\n` +
          `  [numbers]   steps that found nothing ${range(games, (g) => g.empty)}, the longest stall ${range(games, (g) => g.stall)}, taps refused ${range(games, (g) => g.refused)}`,
      );
      for (const [i, g] of games.entries()) {
        expect(g.won, `${SEEDS[i]} was never won`).toBe(true);
        expect(migrate(JSON.parse(JSON.stringify(g.state)))).toEqual(g.state);
        expect(Object.keys(g.state.board.spaces)).toContain(g.state.players.bot!.space);
      }
      if (style === SENSIBLE) {
        // Somebody who looks where he goes is never refused, and never walks long for nothing.
        expect(Math.max(...games.map((g) => g.refused))).toBe(0);
        expect(Math.max(...games.map((g) => g.stall))).toBeLessThanOrEqual(3);
      }
    });
  }
});
