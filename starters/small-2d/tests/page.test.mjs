// The one page that is sent to a friend: it must start with nothing beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { lay } from './stub.mjs';
import { bundle } from '../tools/lay.mjs';
test('all scripts in one: it starts and plays', async () => { const code = bundle(fileURLToPath(new URL('../src/main.js', import.meta.url))); lay(412, 915, '?mute=1&drive=1', { game: { name: 'Packed', line: 'One line.' } }); console.info = () => {}; new Function(code)(); await new Promise((r) => setTimeout(r, 20)); assert.ok(window.dev?.ready); window.dev.auto = true; window.dev.press('go'); window.dev.step(30); assert.equal(window.dev.screen, 'play'); });
