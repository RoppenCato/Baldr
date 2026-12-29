// The save's version, the way up from older saves, and the save as text. A state carries its version from day one. When
// the shape changes, STATE_VERSION goes up by one and a step is added here that brings the old shape to the new, so
// nobody loses a game to an update.

import N from '../data/numbers.json';
import type { GameState } from './types.ts';

/**
 * The shape of the state today. Versions 1 and 2 are kept as the worked example of two steps (1: a player had no gold;
 * 2: the game had no end, and a space was never empty). A new game may start again at 1 and drop the steps.
 */
export const STATE_VERSION = 3;

/** What is kept: the state, which carries its version, and where the dice are. */
export interface Save {
  state: GameState;
  rng: number;
}

/** The save as text: what lies on the phone, and what leaves it as a file or a link. */
export function packSave(state: GameState, rng: number): string {
  return JSON.stringify({ state, rng } satisfies Save);
}

/**
 * A save read back, brought up to today's version. 'newer': a later build of the game wrote it, so this one must not
 * touch it (say so, keep it). 'broken': not a save of this game.
 */
export function unpackSave(text: string): Save | 'newer' | 'broken' {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return 'broken';
  }
  if (typeof raw !== 'object' || raw === null) return 'broken';
  const { state, rng } = raw as Partial<Save>;
  if (typeof rng !== 'number' || !looksLikeState(state)) return 'broken';
  if ((state.version as number) > STATE_VERSION) return 'newer';
  const today = migrate(state);
  return today ? { state: today, rng } : 'broken';
}

type Raw = { version: unknown } & Record<string, unknown>;

/**
 * Bring a stored state up to today's version, a step at a time, or null for anything that is not a state we know (a
 * broken save, a version from the future, nonsense), so the holder starts fresh instead of crashing on it.
 */
export function migrate(raw: unknown): GameState | null {
  if (!looksLikeState(raw)) return null;
  let r: Raw = raw;
  if (r.version === 1) r = fromVersion1(r);
  if (r.version === 2) r = fromVersion2(r);
  return r.version === STATE_VERSION ? (r as unknown as GameState) : null;
}

/** 1 → 2: every player gets their gold, none yet. */
function fromVersion1(old: Raw): Raw {
  const players = Object.fromEntries(Object.entries(old.players as Record<string, object>).map(([id, p]) => [id, { ...p, gold: 0 }]));
  return { ...old, version: 2, players };
}

/** 2 → 3: the game has an end, and every space has gold in it. What was gathered counts. */
function fromVersion2(old: Raw): Raw {
  return { ...old, version: 3, goal: N.goal, won: false, moves: 0, searched: {} };
}

/** The fields every version has had, with the right kind of value in each. Cheap, and it catches most broken saves. */
function looksLikeState(raw: unknown): raw is Raw {
  if (typeof raw !== 'object' || raw === null) return false;
  const s = raw as Partial<GameState>;
  return (
    typeof s.version === 'number' &&
    typeof s.seed === 'string' &&
    typeof s.turn === 'string' &&
    typeof s.players === 'object' &&
    s.players !== null &&
    typeof s.board === 'object' &&
    s.board !== null &&
    typeof s.board.spaces === 'object' &&
    typeof s.board.start === 'string'
  );
}
