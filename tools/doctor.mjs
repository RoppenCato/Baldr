#!/usr/bin/env node
// What this computer has and lacks for making games with Baldr, in plain words. It installs nothing and changes nothing.
//
//   node C:\dev\Baldr\tools\doctor.mjs                 everything, by what it is needed for (about 10 seconds)
//   node ... --for browser,godot,phone                 only these: always, browser, godot, giving, phone, models, sound, voice, online
//   node ... --json                                    the same for a script: { machine, ready, items: [{ id, group, name, have, where, version, need, get, size, command }] }
//   node ... --lacks                                   only what is missing
//
// Sizes and addresses are those of 2026-12-29. Every download and every installation needs the owner's yes first.
import { exec } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statfsSync } from 'node:fs';
import { cpus, freemem, homedir, platform, release, totalmem } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { findGodot, templatesFolder } from './publish/godot.mjs';

const BALDR = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const WIN = platform() === 'win32';
const HOME = homedir();
const LOCAL = process.env.LOCALAPPDATA ?? join(HOME, 'AppData', 'Local');
const ROAMING = process.env.APPDATA ?? join(HOME, 'AppData', 'Roaming');
const args = process.argv.slice(2);
const value = (name) => { const i = args.indexOf(name); return i < 0 ? null : args[i + 1] ?? ''; };

const GROUPS = {
  always: 'Every game',
  browser: 'A game in the browser (three.js, Phaser, plain canvas), on the computer and the phone',
  godot: 'A game in Godot, on this computer',
  giving: 'Giving a Godot game to others, or putting it in the browser',
  phone: 'A Godot game as an app on an Android phone',
  models: 'Models and pictures of our own',
  sound: 'Sound and music',
  voice: 'Reports by voice while playing',
  online: 'Putting a game online',
};

// ---- finding things ------------------------------------------------------------------------------------------------

const ask = (command, ms = 60000) => new Promise((done) => exec(command, { timeout: ms, windowsHide: true, maxBuffer: 1 << 24 }, (e, out, err) => done({ ok: !e, out: `${out}`.trim(), err: `${err}`.trim() })));
const first = (list) => list.find((f) => f && existsSync(f)) ?? null;
const version = (s) => s?.match(/\d+(\.\d+)+/)?.[0] ?? null;

function onPath(name) {
  const ends = WIN ? ['.exe', '.cmd', '.bat'] : [''];
  for (const d of (process.env.PATH ?? '').split(delimiter)) for (const e of ends) {
    const f = join(d.replace(/^"|"$/g, ''), name + e);
    if (d && existsSync(f)) return f;
  }
  return null;
}

/** The newest folder in `at` whose name fits, with `rest` in it. */
function newest(at, fits, rest) {
  if (!existsSync(at)) return null;
  const all = readdirSync(at).filter((n) => fits.test(n)).sort((a, b) => b.localeCompare(a, 'en', { numeric: true }));
  return first(all.map((n) => join(at, n, rest)));
}

const programs = WIN ? [process.env.ProgramFiles ?? 'C:\\Program Files', process.env['ProgramFiles(x86)'] ?? 'C:\\Program Files (x86)', join(LOCAL, 'Programs')] : [];
const inPrograms = (...rest) => first(programs.map((p) => join(p, ...rest)));

/** What Godot's own settings say of a path (it keeps the Java and the Android folder there). */
function godotSays(key) {
  const f = first([join(ROAMING, 'Godot', 'editor_settings-4.8.tres'), join(HOME, '.config', 'godot', 'editor_settings-4.8.tres')]);
  return f ? readFileSync(f, 'utf8').match(new RegExp(`^${key} = "(.*)"`, 'm'))?.[1] || null : null;
}

// ---- the list ------------------------------------------------------------------------------------------------------

const items = [];
const item = (group, id, name, need, have, get, more = {}) => items.push({ id, group, name, have: !!have, where: typeof have === 'string' ? have : null, version: null, need, ...get, ...more });
const wanted = (g) => !value('--for') || value('--for').split(',').includes(g);

const python = onPath('python') ?? onPath('python3');
const git = onPath('git');
const blender = onPath('blender') ?? first(programs.map((p) => newest(join(p, 'Blender Foundation'), /^Blender/, 'blender.exe'))) ?? first(['/Applications/Blender.app/Contents/MacOS/Blender']);
const ffmpeg = onPath('ffmpeg') ?? first(['C:/dev/ffmpeg/bin/ffmpeg.exe', 'C:/ffmpeg/bin/ffmpeg.exe']);
const godot = findGodot();
const jdk = first([process.env.JAVA_HOME && join(process.env.JAVA_HOME, 'bin', WIN ? 'javac.exe' : 'javac'), join(godotSays('export/android/java_sdk_path') ?? '-', 'bin', WIN ? 'javac.exe' : 'javac'),
  ...programs.map((p) => newest(join(p, 'Eclipse Adoptium'), /^jdk-17/, 'bin/javac.exe')), ...programs.map((p) => newest(join(p, 'Java'), /^jdk-?17/, 'bin/javac.exe'))]) ?? onPath('javac');
const sdk = first([process.env.ANDROID_HOME, process.env.ANDROID_SDK_ROOT, godotSays('export/android/android_sdk_path'), join(LOCAL, 'Android', 'Sdk'), join(HOME, 'Library', 'Android', 'sdk'), join(HOME, 'Android', 'Sdk')]);
const adb = first([sdk && join(sdk, 'platform-tools', WIN ? 'adb.exe' : 'adb')]) ?? onPath('adb');
const chrome = inPrograms('Google', 'Chrome', 'Application', 'chrome.exe') ?? inPrograms('Microsoft', 'Edge', 'Application', 'msedge.exe') ?? onPath('google-chrome') ?? onPath('chromium') ?? first(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']);
const butler = first([process.env.BUTLER, join(BALDR, 'engine', 'butler', WIN ? 'butler.exe' : 'butler')]) ?? onPath('butler');
const tunnel = first([join(BALDR, 'engine', 'cloudflared', 'cloudflared.exe')]) ?? onPath('cloudflared');
const wranglerIn = first([join(ROAMING, 'xdg.config', '.wrangler', 'config', 'default.toml'), join(HOME, '.wrangler', 'config', 'default.toml'), join(HOME, '.config', '.wrangler', 'config', 'default.toml')]); // only whether it is there: never read
const soundTool = join(BALDR, 'tools', 'soundbox.py');
const voiceTool = join(BALDR, 'modules', 'report', 'reports.py');

const quote = (f) => `"${f}"`;
const none = Promise.resolve({ ok: false, out: '' });
const [pyV, gitV, blenderV, ffV, godotV, npmV, jdkV, card, sound, voice, gitName] = await Promise.all([
  python ? ask(`${quote(python)} -c "import sys;print(sys.version.split()[0]);import numpy;print(numpy.__version__);import PIL;print(PIL.__version__)"`) : none,
  git ? ask(`${quote(git)} --version`) : none,
  blender && wanted('models') ? ask(`${quote(blender)} --version`) : none,
  ffmpeg ? ask(`${quote(ffmpeg)} -version`) : none,
  godot ? ask(`${quote(godot)} --version`) : none,
  ask('npm --version'),
  jdk ? ask(`${quote(jdk)} -version`) : none,
  ask('nvidia-smi --query-gpu=name,memory.total,memory.free --format=csv,noheader,nounits').then((r) => (r.ok ? r : WIN ? ask('powershell -NoProfile -Command "(Get-CimInstance Win32_VideoController).Name"') : r)),
  python && existsSync(soundTool) && wanted('sound') ? ask(`${quote(python)} ${quote(soundTool)} check`) : none,
  python && existsSync(voiceTool) && wanted('voice') ? ask(`${quote(python)} ${quote(voiceTool)} whisper`) : none,
  git ? ask(`${quote(git)} config --global user.name`) : none,
]);

const node = process.versions.node;
const atLeast = (v, a, b) => { const [x, y] = v.split('.').map(Number); return x > a || (x === a && y >= b); };
const template = (f) => existsSync(join(templatesFolder(), f));
const TEMPLATES = { one: 'templates', get: 'https://godotengine.org/download/archive/4.8-stable/  ("Export templates"), then in Godot: Editor > Manage Export Templates > Install from File; or its button "Download and Install"', size: '1.4 GB', command: `or by hand: the .tpz is a zip; what lies in its folder templates/ goes into ${templatesFolder()}` };

item('always', 'node', 'Node.js', 'runs the browser games, their tests and all of Baldr\'s tools (22.12 or newer; putting a game on Cloudflare 22.19)', atLeast(node, 22, 12) && process.execPath, { get: 'https://nodejs.org (the LTS, an installer)', size: '33 MB', command: 'winget install OpenJS.NodeJS.LTS' }, { version: node });
item('always', 'npm', 'npm', 'fetches the parts of a browser game (comes with Node)', npmV.ok, { get: 'https://nodejs.org', size: 'with Node' }, { version: version(npmV.out) });
item('always', 'git', 'git', 'keeps every version of the game', git, { get: 'https://git-scm.com/download/win', size: '75 MB', command: 'winget install Git.Git' }, { version: version(gitV.out), note: git && !gitName.out ? 'git does not know who commits: git config --global user.name "..." and user.email "..."' : null });
item('always', 'python', 'Python', 'cuts pictures and sounds, reads the reports, the checks of models', python && pyV.out, { get: 'https://www.python.org/downloads/ (tick "Add to PATH")', size: '33 MB', command: 'winget install Python.Python.3.14' }, { where: python, version: pyV.out.split(/\r?\n/)[0] || null });
item('always', 'numpy-pillow', 'numpy and pillow for Python', 'every tool that makes or measures pictures', pyV.ok, { get: 'from PyPI', size: 'small', command: 'python -m pip install numpy pillow' }, { version: pyV.ok ? pyV.out.split(/\r?\n/).slice(1).join(' and ') : null });

item('browser', 'chrome', 'Chrome or Edge', 'to play in, and for the tests in a browser nobody sees', chrome, { get: 'https://www.google.com/chrome/', size: 'Edge comes with Windows' });

item('godot', 'godot', 'Godot', 'the engine: starters/godot-3d, everything heavy in 3D', godot, { get: 'https://godotengine.org/download/archive/4.8-stable/ (Windows, 64 bit, without .NET); unpack both programs into C:\\dev\\Baldr\\engine or into engine\\ of the game', size: '70 MB', command: 'no installation: the program is the whole engine. Or set GODOT to where it lies' }, { version: version(godotV.out) });
item('godot', 'godot-console', 'its _console program', 'the same engine, but it writes its errors into the shell and is waited for: every script uses it', godot?.includes('_console'), { get: 'lies in the same zip as Godot', size: 'nothing more' });

item('giving', 'godot-pack', 'a Godot game to unpack and start, on Windows', 'Godot\'s own program beside the game\'s data; needs nothing but Godot (node tools/publish.mjs --to zip)', godot, { get: 'Godot itself, above', size: '70 MB' }, { where: null });
item('giving', 'templates-windows', 'Godot\'s export templates: Windows', 'a program with the game\'s own name and picture, without Godot\'s editor in it', template('windows_release_x86_64.exe') && templatesFolder(), TEMPLATES);
item('giving', 'templates-web', 'Godot\'s export templates: the web', 'a Godot game as a page. Not needed when GitHub exports it (tools/publish.mjs --to github)', template('web_nothreads_release.zip') && templatesFolder(), TEMPLATES);

item('phone', 'templates-android', 'Godot\'s export templates: Android', 'the app itself', template('android_release.apk') && templatesFolder(), TEMPLATES);
item('phone', 'jdk', 'Java JDK 17', 'signs the app', jdk && version(jdkV.out + jdkV.err)?.startsWith('17') && jdk, { get: 'https://adoptium.net/temurin/releases/?version=17 ; or Godot 4.8 fetches it with the next one: Project > Setup Android Build', size: '169 MB', command: 'winget install EclipseAdoptium.Temurin.17.JDK' }, { version: jdk ? version(jdkV.out + jdkV.err) : null });
item('phone', 'android-sdk', 'Android SDK', 'builds the app and puts it on a phone by cable or Wi-Fi (adb). Its licences are the owner\'s to accept', sdk && adb && sdk, { get: 'Godot 4.8: Project > Setup Android Build ; or https://developer.android.com/studio#command-line-tools-only', size: 'several GB with the NDK (not measured)', command: 'android sdk install platform-tools build-tools/36.1.0 platforms/android-36 cmdline-tools/latest ndk/29.0.14206865 cmake/3.22.1' });

item('models', 'blender', 'Blender', 'models, movements and pictures of our own, all by script', blender, { get: 'https://www.blender.org/download/', size: '366 MB', command: 'winget install BlenderFoundation.Blender' }, { version: version(blenderV.out) });

item('sound', 'ffmpeg', 'ffmpeg', 'cuts, levels and packs every sound; reads films', ffmpeg, { get: 'https://www.gyan.dev/ffmpeg/builds/ (release essentials), its bin folder on the PATH', size: '120 MB', command: 'winget install Gyan.FFmpeg.Essentials' }, { version: version(ffV.out) });
const heard = (k) => sound.ok && new RegExp(`^\\s+${k}\\s+there`, 'm').test(sound.out);
const SB = (what, size, more) => ({ get: 'https://github.com/mirli-ai/soundbox (now called Mirli)', size, command: `python tools/soundbox.py setup${more}   (says what it would fetch; ${what})` });
item('sound', 'soundbox-effects', 'soundbox with its model for effects', 'animals, water, places, from a sentence', heard('effects') && sound.out.split(/\r?\n/)[0].split('   (')[0], SB('--yes fetches it', 'about 5 GB with the engine', ''));
item('sound', 'soundbox-songs', 'soundbox with its model for songs', 'music from a sentence, or a tune of ours played anew', heard('songs') && sound.out.split(/\r?\n/)[0].split('   (')[0], SB('--yes fetches it', '5.8 GB more', ' --songs'));
const sonic = inPrograms('Sonic Pi', 'app', 'gui', 'build', 'Release', 'sonic-pi.exe') ?? first(programs.map((p) => join(p, 'Sonic Pi')));
item('sound', 'sonic-pi', 'Sonic Pi', 'music written as code (the older way; not needed beside soundbox)', sonic, { get: 'https://sonic-pi.net', size: 'size not looked up' }, { extra: true });

const lines = voice.ok ? voice.out.split(/\r?\n/) : [];
item('voice', 'whisper', 'Whisper with a model', 'writes out what the player says to the game, on this computer alone', lines.length === 2 && existsSync(lines[0]) && lines[0], { get: 'https://github.com/ggml-org/whisper.cpp/releases (whisper-bin-x64.zip) and a model from https://huggingface.co/ggerganov/whisper.cpp', size: '9 MB and 574 MB', command: 'python modules/report/reports.py whisper   (says where each goes)' });

item('online', 'wrangler', 'signed in to Cloudflare', 'https://the-name.pages.dev, the first choice for a browser game. wrangler itself is fetched by npx when it is used', wranglerIn, { get: 'an account at https://dash.cloudflare.com (free), then the owner types the command', size: 'nothing', command: 'npx wrangler@4 login' }, { note: wranglerIn ? 'signed in once; whether it still holds: npx wrangler@4 whoami' : null });
item('online', 'butler', 'butler', 'sends a game to itch.io again and again, only what changed. Without it the zip is dragged onto the page', butler, { get: 'https://itchio.itch.io/butler ; the owner signs in once: butler login', size: 'small' }, { extra: true });
item('online', 'cloudflared', 'cloudflared', 'a link for an hour to a game that runs here, to try on a phone away from home', tunnel, { get: 'https://github.com/cloudflare/cloudflared/releases', size: '56 MB', command: 'winget install Cloudflare.cloudflared' }, { extra: true });

const disk = (() => { try { const s = statfsSync(BALDR); return Math.round((s.bavail * s.bsize) / 2 ** 30); } catch { return null; } })();
const [cardName, cardAll, cardFree] = card.ok ? card.out.split(/\r?\n/)[0].split(',').map((s) => s.trim()) : [null];
const machine = {
  system: WIN ? `Windows ${+release().split('.')[2] >= 22000 ? 11 : 10} (${release()})` : `${platform()} ${release()}`, processor: cpus()[0]?.model.trim(), memoryGB: Math.round(totalmem() / 2 ** 30), memoryFreeGB: Math.round(freemem() / 2 ** 30),
  card: cardName, cardGB: cardAll ? Math.round(cardAll / 1024) : null, cardFreeGB: cardFree ? Math.round(cardFree / 1024) : null, diskFreeGB: disk,
};
const has = (...ids) => ids.every((id) => items.find((i) => i.id === id).have);
const ready = {
  'a browser game, computer and phone': has('node', 'npm', 'git', 'chrome'),
  'a Godot game on this computer': has('godot', 'godot-console', 'git'),
  'a Godot game given to a friend as a zip': has('godot-pack'),
  'a Godot game as a page, exported here': has('godot', 'templates-web'),
  'a Godot game as an Android app': has('godot', 'templates-android', 'jdk', 'android-sdk'),
  'models of our own': has('blender', 'python', 'numpy-pillow'),
  'sounds and music from a sentence': has('soundbox-effects', 'soundbox-songs', 'ffmpeg'),
  'reports by voice': has('whisper', 'python'),
  'a browser game online on Cloudflare': has('node', 'wrangler') && atLeast(node, 22, 19),
};

// ---- saying it -----------------------------------------------------------------------------------------------------

if (args.includes('--json')) console.log(JSON.stringify({ machine, ready, items: items.filter((i) => wanted(i.group)) }, null, 2));
else {
  const m = machine;
  console.log(`This computer: ${m.system}, ${m.processor}, ${m.memoryGB} GB memory (${m.memoryFreeGB} free), ${m.card ?? 'no graphics card found'}${m.cardGB ? ` with ${m.cardGB} GB` : ''}, ${m.diskFreeGB} GB free on the disk Baldr lies on.`);
  if (m.diskFreeGB !== null && m.diskFreeGB < 40) console.log('  Little room: the templates, the Android SDK or the sound models take 2 to 10 GB each.');
  console.log(`\nReady for:      ${Object.keys(ready).filter((k) => ready[k]).join('; ') || 'nothing yet'}`);
  console.log(`Not ready for:  ${Object.keys(ready).filter((k) => !ready[k]).join('; ') || 'nothing: all of it is here'}`);
  const said = new Set();
  for (const [g, title] of Object.entries(GROUPS)) {
    if (!wanted(g)) continue;
    const list = items.filter((i) => i.group === g && (!args.includes('--lacks') || !i.have));
    if (!list.length) continue;
    console.log(`\n${title}`);
    for (const i of list) {
      if (i.have) console.log(`  has    ${i.name}${i.version ? ` ${i.version}` : ''}${i.where ? `   ${i.where}` : ''}${i.note ? `\n           ${i.note}` : ''}`);
      else {
        console.log(`  ${i.extra ? 'could have ' : 'LACKS  '}${i.name}: ${i.need}`);
        if (i.one && said.has(i.one)) console.log('           in the same download as above');
        else console.log(`           ${i.size}, ${i.get}${i.command ? `\n           ${i.command}` : ''}`);
        said.add(i.one);
      }
    }
  }
  console.log('\nNothing was installed. Ask the owner before every download; the winget lines are for PowerShell.');
}
