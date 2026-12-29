// Bots that play the game from the start to its end, as a sensible thumb and as a clumsy one, and say how money, time
// and stalls stood. They only do what a player can: look at the board and send an intent. When a number looks wrong,
// check the bot before the game (Drok).
import { apply, full, makeRng, newGame, type GameState } from '../src/index.ts';

export interface Style {
  name: string;
  /** How often he goes where there is something, rather than anywhere at all. */
  looks: number;
  /** How often a tap lands on a square he cannot step to. */
  slips: number;
  /** Seconds from one tap to the next: a guess, until a thumb has been timed. */
  tapSeconds: number;
}

export const SENSIBLE: Style = { name: 'a sensible player', looks: 1, slips: 0, tapSeconds: 1.2 };
export const CLUMSY: Style = { name: 'a clumsy player', looks: 0.4, slips: 0.15, tapSeconds: 1.8 };

export interface Played {
  won: boolean;
  moves: number;
  seconds: number;
  gold: number;
  /** Steps that found nothing, and the longest row of them: a stall is where a player puts the game away. */
  empty: number;
  stall: number;
  refused: number;
  state: GameState;
}

export function play(seed: string, style: Style, limit = 500): Played {
  const dice = makeRng(seed);
  // The bot's own whims come from a stream of their own, so they never move the game's dice.
  const whim = makeRng(`${seed}, the bot`);
  const pick = <T>(list: T[]): T => list[whim.int(list.length) - 1]!;
  let state = newGame({ seed, player: 'bot' });
  let taps = 0;
  let empty = 0;
  let row = 0;
  let stall = 0;
  let refused = 0;
  while (!state.won && taps < limit) {
    const me = state.players.bot!;
    const near = state.board.spaces[me.space]!.links;
    const good = near.filter((id) => full(state, id));
    // With nothing beside him, towards the one that was searched longest ago.
    const longest = [...near].sort((a, b) => (state.searched[a] ?? -1) - (state.searched[b] ?? -1))[0]!;
    let to = whim.next() < style.looks ? (good.length ? pick(good) : longest) : pick(near);
    if (whim.next() < style.slips) to = pick(Object.keys(state.board.spaces));
    const result = apply(state, { type: 'move', id: `m${taps}`, player: 'bot', to }, dice, 0);
    state = result.state;
    taps += 1;
    for (const e of result.events) {
      if (e.type === 'rejected') refused += 1;
      if (e.type !== 'moved') continue;
      row = e.found > 0 ? 0 : row + 1;
      if (e.found === 0) empty += 1;
      stall = Math.max(stall, row);
    }
  }
  return { won: state.won, moves: state.moves, seconds: taps * style.tapSeconds, gold: state.players.bot!.gold, empty, stall, refused, state };
}
