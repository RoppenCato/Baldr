// Where Godot and its export templates lie: the same places tools/run.sh of a Godot game looks in.
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const VERSION = '4.8.stable';
const BALDR = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** The console program of Godot 4.8 (it writes what it says into the shell and waits until it is done), or null. */
export function findGodot(...folders) {
  if (process.env.GODOT && existsSync(process.env.GODOT)) return process.env.GODOT;
  for (const at of [...folders, BALDR, 'C:/dev/Baldr', 'C:/dev/SG 3D']) {
    for (const engine of [join(at, 'engine'), join(at, '..', 'engine')]) {
      if (!existsSync(engine)) continue;
      const all = readdirSync(engine).filter((f) => /^Godot_v4\.8-stable_(win64|linux|macos)/.test(f) && !f.endsWith('.zip'));
      const f = all.find((x) => x.includes('_console')) ?? all[0];
      if (f) return join(engine, f);
    }
  }
  return null;
}

export function templatesFolder() {
  const at = process.platform === 'win32' ? join(process.env.APPDATA ?? join(homedir(), 'AppData', 'Roaming'), 'Godot')
    : process.platform === 'darwin' ? join(homedir(), 'Library', 'Application Support', 'Godot') : join(homedir(), '.local', 'share', 'godot');
  return join(at, 'export_templates', VERSION);
}
