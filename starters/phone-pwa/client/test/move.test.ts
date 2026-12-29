import { describe, expect, it } from 'vitest';
import { newGame, packSave, unpackSave } from '../../rules/src/index.ts';
import { hasAside, hasMove, moveLink, putSave, readMoved, SAVE_KEY, swapAside } from '../src/move.ts';

class Store implements Storage {
  private readonly m = new Map<string, string>();
  get length(): number { return this.m.size; }
  clear(): void { this.m.clear(); }
  getItem(k: string): string | null { return this.m.get(k) ?? null; }
  key(i: number): string | null { return [...this.m.keys()][i] ?? null; }
  removeItem(k: string): void { this.m.delete(k); }
  setItem(k: string, v: string): void { this.m.set(k, v); }
}
const text = packSave(newGame({ seed: 'tide', player: 'local' }), 7);

describe('a save that travels', () => {
  it('goes into a link and comes out as it was, whichever way it is pasted', async () => {
    const link = await moveLink('https://the-game.pages.dev/?mute=1', text);
    expect(link.startsWith('https://the-game.pages.dev/#move=')).toBe(true);
    expect(hasMove(new URL(link).hash)).toBe(true);
    const save = unpackSave(text);
    expect(await readMoved(link)).toEqual(save);
    expect(await readMoved(` ${link.split('#move=')[1]}\n`)).toEqual(save);
    expect(await readMoved(text)).toEqual(save);
    // Short enough for a chat message; a save of 20 kB packed still opens in Chrome as an address (Zite: 46 kB each).
    expect(link.length).toBeLessThan(2000);
  });

  it('says broken for anything else, and changes nothing', async () => {
    for (const bad of ['', 'hello', '{}', '#move=!!!', '{"state":1}']) expect(await readMoved(bad)).toBe('broken');
  });

  it('puts the save that was there aside, and back again', () => {
    const store = new Store();
    putSave(store, 'first');
    expect(hasAside(store)).toBe(false);
    putSave(store, 'second');
    swapAside(store);
    expect(store.getItem(SAVE_KEY)).toBe('first');
    swapAside(store);
    expect(store.getItem(SAVE_KEY)).toBe('second');
  });
});
