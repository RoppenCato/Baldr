#!/usr/bin/env node
// Puts Baldr's skills (/new-game, /concept) into this computer's Claude Code, so that they work in any folder. Run again after a change to them.
//   node tools/install.mjs          says what it would copy
//   node tools/install.mjs --yes    copies
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'install'), to = join(homedir(), '.claude', 'skills'), yes = process.argv.includes('--yes');
for (const name of readdirSync(from)) {
  const a = join(from, name, 'SKILL.md'), b = join(to, name, 'SKILL.md');
  if (!existsSync(a)) continue;
  const same = existsSync(b) && readFileSync(a, 'utf8') === readFileSync(b, 'utf8');
  if (!same && yes) { mkdirSync(dirname(b), { recursive: true }); cpSync(a, b); }
  console.log(`${same ? 'as it is ' : yes ? 'copied   ' : 'would copy'} /${name} -> ${b}`);
}
if (!yes) console.log('Add --yes to copy.');
