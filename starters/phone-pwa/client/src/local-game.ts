// Solo play: the state and the random stream live here, in the browser, saved to localStorage. The one place in the
// client that calls the rules. When friends play together, a holder that talks to a server takes this one's place:
// the scenes send the same intents and get the same events back, so they need not change.

import { apply, makeRng, newGame, packSave, resumeRng, unpackSave, type Action, type GameEvent, type GameState, type Player, type Rng } from '../../rules/src/index.ts';
import { IDEA } from './idea.ts';
import { putAside, SAVE_KEY } from './move.ts';

/** The one local player. Accounts come with a server. */
export const PLAYER = 'local';
/** How often the world ticks while the page is open. */
export const TICK_MS = 60_000;

/** An action before the holder gives it its id: what a scene sends. */
export type Intent = { [T in Action['type']]: Omit<Extract<Action, { type: T }>, 'id'> }[Action['type']];

export class LocalGame {
  state: GameState;
  readonly player = PLAYER;
  private rng: Rng;
  private readonly storage: Storage | null;

  private constructor(state: GameState, rng: Rng, storage: Storage | null) {
    this.state = state;
    this.rng = rng;
    this.storage = storage;
  }

  /** The saved game, brought up to today's version; null when there is none. A broken one is put aside, never played over. */
  static load(storage: Storage | null): LocalGame | null {
    const text = storage?.getItem(SAVE_KEY);
    if (!text) return null;
    const save = unpackSave(text);
    if (typeof save !== 'string') return new LocalGame(save.state, resumeRng(save.rng), storage);
    putAside(storage);
    return null;
  }

  /** A fresh game, saved at once. The seed is new each time unless one is given (?seed=… in the address). */
  static create(storage: Storage | null, seed = newId()): LocalGame {
    const game = new LocalGame(newGame({ seed, player: PLAYER, goal: IDEA.goal }), makeRng(seed), storage);
    game.save();
    return game;
  }

  get me(): Player {
    return this.state.players[PLAYER]!;
  }

  /** The holder's clock: the rules never read one themselves. */
  now(): number {
    return Date.now();
  }

  /** Do what the player wants and save. The answer comes as a promise, so a server can take this holder's place. */
  act(intent: Intent): Promise<GameEvent[]> {
    return Promise.resolve(this.actNow(intent));
  }

  /** The same without the wait: for the tick, and for scripts in the pane. */
  actNow(intent: Intent): GameEvent[] {
    const action = { ...intent, id: newId() } as Action;
    const result = apply(this.state, action, this.rng, this.now());
    this.state = result.state;
    this.save();
    return result.events;
  }

  /** The world moves. The page sends it on load, when it comes back to the front, and once a minute. */
  tick(): GameEvent[] {
    return this.actNow({ type: 'tick', player: 'world' });
  }

  /** The save as text: what lies on the phone, and what the save board hands out. */
  text(): string {
    return packSave(this.state, this.rng.state);
  }

  /** Throw the save away: the next load starts a new game. */
  reset(): void {
    try {
      this.storage?.removeItem(SAVE_KEY);
    } catch {
      // Storage blocked: nothing to throw away.
    }
  }

  private save(): void {
    try {
      this.storage?.setItem(SAVE_KEY, this.text());
    } catch {
      // Storage full or blocked: the game goes on, unsaved.
    }
  }
}

/** A fresh id for an action or a seed: the browser's UUID, or a stamp and some noise where there is none (plain http on the LAN). */
function newId(): string {
  return typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}
