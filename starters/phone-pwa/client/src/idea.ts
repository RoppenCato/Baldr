// The game's idea as a file: data/game.json, the form of C:/dev/Baldr/concepts/examples/README.md. It gives the name, the
// one line, the colours, the name of the hero and the goal; what it leaves out is the starter's own, and what this
// starter does not know is said once in the log.
import game from '../../data/game.json';

interface Idea {
  name: string;
  line?: string;
  look?: { sky?: string; ground?: string; leaf?: string; light?: string };
  hero?: { name?: string };
  goal?: { kind?: string; what?: string; count?: number; say?: string; won?: string };
}

const idea: Idea = game;
/** Only a goal of gathering is this little game's; another kind waits for the rules to be written. */
const goal = idea.goal?.kind === 'gather' ? idea.goal : {};
const look = idea.look ?? {};
/** Not dark on dark: white letters or dark ones, whichever is read on this colour. */
export const inkOn = (color: string): string => {
  const [r, g, b] = [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16)) as [number, number, number];
  return r * 0.3 + g * 0.59 + b * 0.11 > 150 ? '#1c2a22' : '#f8f4e8';
};

export const IDEA = {
  name: idea.name,
  line: idea.line ?? '',
  hero: idea.hero?.name ?? '',
  /** The gold that ends the game; undefined: the rules' own number. */
  goal: goal.count,
  what: goal.what ?? 'coins',
  say: goal.say ?? 'Tap a square next to you.',
  won: goal.won ?? 'Done.',
  sky: look.sky || '#1f5f7a',
  ground: look.ground || '#8fcf62',
  leaf: look.leaf || '#c4e88a',
  light: look.light || '#ffd873',
};

const KNOWN: Record<string, string[] | true> = { name: true, line: true, starter: true, look: ['sky', 'ground', 'leaf', 'light'], hero: ['name'], goal: ['kind', 'what', 'count', 'say', 'won'] };

/** What stands in the file and does nothing here yet. */
export function unknownInIdea(): string[] {
  return Object.entries(game as Record<string, unknown>).flatMap(([part, value]) => {
    const known = KNOWN[part];
    if (!known) return [part];
    if (known === true || typeof value !== 'object' || value === null) return [];
    if (part === 'goal' && idea.goal?.kind !== 'gather') return [`goal of the kind "${idea.goal?.kind}"`];
    return Object.keys(value).filter((k) => !known.includes(k)).map((k) => `${part}.${k}`);
  });
}
