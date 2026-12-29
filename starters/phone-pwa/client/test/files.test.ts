import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Every picture and sound the code names is there, every file that is there is used, and no path is written that works
// only at home. The names are read out of the code, so they are written whole there, never put together.
const ROOT = join(import.meta.dirname, '..', '..');
const ASSETS = join(ROOT, 'assets');
const walk = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const code = walk(join(ROOT, 'client', 'src')).filter((f) => f.endsWith('.ts')).map((f) => ({ name: f.slice(ROOT.length + 1), text: readFileSync(f, 'utf8').replace(/\/\/.*$/gm, '') }));
const all = code.map((c) => c.text).join('\n');
const named = (call: string): string[] => [...new Set([...all.matchAll(new RegExp(`\\b${call}\\(\\s*'([^']+)'`, 'g'))].map((m) => m[1]!))];
const sounds = JSON.parse(readFileSync(join(ASSETS, 'sounds', 'sounds.json'), 'utf8')) as Record<string, { files: string[]; volume: number }>;
const whole = (file: string): boolean => existsSync(file) && statSync(file).size > 0;

describe('the files the game uses', () => {
  it('pictures and data: every url(…) in the code is in assets/', () => {
    expect(named('url').length).toBeGreaterThan(0);
    for (const name of named('url')) expect(whole(join(ASSETS, name)), `assets/${name} is missing`).toBe(true);
  });

  it('the picture sheet: every clip(…) and frame(…) in the code is on it, and its picture is there', () => {
    const sheet = JSON.parse(readFileSync(join(ASSETS, 'pictures', 'things.json'), 'utf8')) as { frames: Record<string, unknown>; meta: { image: string } };
    expect(whole(join(ASSETS, 'pictures', sheet.meta.image)), sheet.meta.image).toBe(true);
    const frames = Object.keys(sheet.frames);
    expect(named('clip').length).toBeGreaterThan(0);
    for (const name of named('clip')) expect(frames.some((f) => f.startsWith(`${name}/`)), `no clip "${name}" on the sheet`).toBe(true);
    for (const name of named('frame')) expect(frames, `no picture "${name}" on the sheet`).toContain(name);
  });

  it('sounds: every play(…) is in sounds.json, and every file named there exists', () => {
    for (const name of [...all.matchAll(/sounds\.play\(\s*'([^']+)'/g)].map((m) => m[1]!)) expect(Object.keys(sounds), `no sound "${name}"`).toContain(name);
    for (const [name, { files }] of Object.entries(sounds)) for (const f of files) expect(whole(join(ASSETS, 'sounds', `${f}.ogg`)), `${name}: ${f}.ogg is missing`).toBe(true);
  });

  it('nothing lies there unused: it would be fetched by every phone', () => {
    const used = new Set([...named('url'), ...Object.values(sounds).flatMap((s) => s.files.map((f) => `sounds/${f}.ogg`)), 'sounds/sounds.json']);
    const there = walk(ASSETS).map((f) => f.slice(ASSETS.length + 1).replaceAll('\\', '/')).filter((f) => !f.endsWith('.md'));
    expect(there.filter((f) => !used.has(f))).toEqual([]);
  });

  it('no name is put together, and no path works only at home', () => {
    for (const { name, text } of code) {
      expect(text.match(/\b(clip|frame|url)\(\s*`(?!sounds\/\$\{f\}\.ogg)/), `${name} puts a file's name together: write it whole`).toBeNull();
      expect(text.match(/['"`](?:\/|\.\.?\/|https?:)[^'"`]*\.(png|jpe?g|webp|ogg|mp3|woff2)['"`]/), `${name} has a path of its own: use url(…)`).toBeNull();
      expect(text.match(/localhost|192\.168\./), `${name} names this computer`).toBeNull();
    }
  });
});
