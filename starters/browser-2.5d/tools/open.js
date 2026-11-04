// Opens index.html from disk in the default browser (npm start): the way Robin plays. His save then lives under file://.
const path = require('path'), { spawn } = require('child_process');
const page = path.join(__dirname, '..', 'index.html');
const cmd = process.platform === 'win32' ? ['cmd', ['/c', 'start', '', page]] : process.platform === 'darwin' ? ['open', [page]] : ['xdg-open', [page]];
spawn(cmd[0], cmd[1], { stdio: 'ignore', detached: true }).unref();
console.log('opened ' + page);
