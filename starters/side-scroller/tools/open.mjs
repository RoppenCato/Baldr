// Opens the game off the disk in the browser one uses (npm start).
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const page = join(dirname(fileURLToPath(import.meta.url)), '..', 'index.html'), w = process.platform;
const [cmd, args] = w === 'win32' ? ['cmd', ['/c', 'start', '', page]] : w === 'darwin' ? ['open', [page]] : ['xdg-open', [page]];
spawn(cmd, args, { stdio: 'ignore', detached: true }).unref(); console.log('opened ' + page);
