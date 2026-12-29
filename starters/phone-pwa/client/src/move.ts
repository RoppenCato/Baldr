// A save belongs to its address: the home link, the page online and an itch.io frame each have a store of their own. So a
// save can travel: as text, as a file, or packed into a link (`#move=…`) that the other address unpacks before the
// game starts (Zite). Nothing is sent to a server: what stands after # never leaves the browser.
// This file knows how, save-panel.ts is the board he sees.

import { unpackSave, type Save } from '../../rules/src/index.ts';

export const SAVE_KEY = 'newgame.save';
/** The save that lay there before another took its place. One step back is always possible. */
const ASIDE_KEY = 'newgame.save.aside';
const MARK = '#move=';

export function hasMove(hash: string): boolean {
  return hash.startsWith(MARK);
}

/** The link that carries this save to an address. */
export async function moveLink(address: string, save: string): Promise<string> {
  return `${address.replace(/[?#].*$/, '')}${MARK}${await pack(save)}`;
}

/** What he pasted or opened, whichever of the three it is: a link, the packed text alone, or the save itself. */
export async function readMoved(text: string): Promise<Save | 'newer' | 'broken'> {
  const t = text.trim();
  if (t.startsWith('{')) return unpackSave(t);
  const at = t.lastIndexOf(MARK);
  try {
    return unpackSave(await unpack(at < 0 ? t : t.slice(at + MARK.length)));
  } catch {
    return 'broken';
  }
}

/** Lay a save here in the place of the one there is, which is put aside. */
export function putSave(storage: Storage, text: string): void {
  putAside(storage);
  storage.setItem(SAVE_KEY, text);
}

export function putAside(storage: Storage | null): void {
  const now = storage?.getItem(SAVE_KEY);
  if (now) storage?.setItem(ASIDE_KEY, now);
}

export function hasAside(storage: Storage | null): boolean {
  return !!storage?.getItem(ASIDE_KEY);
}

/** Change the save and the one put aside for each other. */
export function swapAside(storage: Storage): void {
  const aside = storage.getItem(ASIDE_KEY);
  if (aside) putSave(storage, aside);
}

/** Is the save that lies here from a later build than this one? Then nothing may be played over it. */
export function savedByNewer(storage: Storage | null): boolean {
  const text = storage?.getItem(SAVE_KEY);
  return !!text && unpackSave(text) === 'newer';
}

/** Before the game starts: a save that came in the address is laid here. Gives the line to show, or null. */
export async function receiveMove(storage: Storage | null): Promise<string | null> {
  if (!hasMove(location.hash)) return null;
  const save = await readMoved(location.hash);
  // The address without the save, so that a reload does not lay it over what he has played since.
  history.replaceState(null, '', location.pathname + location.search);
  if (save === 'newer') return 'That save is from a newer version of the game. Close the game fully, open it again, and use the link once more.';
  if (save === 'broken' || !storage) return 'The save in that link could not be read. What was here is as it was.';
  putSave(storage, JSON.stringify(save));
  return 'Your game was moved here.';
}

// ---- gzip and base64 for an address, in the browser's own streams (Chrome 80 and later) --------------------------------

async function through(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream)).arrayBuffer());
}

export async function pack(text: string): Promise<string> {
  const bytes = await through(new TextEncoder().encode(text), new CompressionStream('gzip'));
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function unpack(packed: string): Promise<string> {
  const bin = atob(packed.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder().decode(await through(Uint8Array.from(bin, (c) => c.charCodeAt(0)), new DecompressionStream('gzip')));
}
