#!/usr/bin/env node
// The long balance run: the bots of rules/test/bot.ts on many seeds. Run it before and after every change of a number
// (rules/data/numbers.json) and read the lines marked [numbers]:  npm run balance
import { spawnSync } from 'node:child_process';

const run = spawnSync('npx vitest run rules/test/bot.test.ts', { stdio: 'inherit', shell: true, env: { ...process.env, BALANCE: '1' } });
process.exit(run.status ?? 1);
