// Every picture, sound and data file of the game, from assets/. They all come through Vite: each gets a name of its own
// in the build (so an old copy is never taken for a new one), each lands in the offline copy, and none is found by a path
// that only works at home (Zite). A new file is there the moment it lies in assets/; nothing is listed by hand.
//
// Write the names whole, never put together: url('pictures/ground.jpg'), clip('hero/stand'), play('coins').
// client/test/files.test.ts reads them out of the code and fails when one is not there.
const found = import.meta.glob(['../../assets/**/*.{png,jpg,jpeg,webp,json,ogg,mp3,woff2}', '!../../assets/sounds/sounds.json'], { query: '?url', import: 'default', eager: true }) as Record<string, string>;

/** The address of a file in assets/, in this build. */
export function url(name: string): string {
  const at = found[`../../assets/${name}`];
  if (!at) throw new Error(`assets/${name} is not in this build`);
  return at;
}
