# Reports by voice

The player presses **N**, says what he sees, and presses N again. The game goes on meanwhile. His voice, pictures from before and meanwhile, where he
stands, what he did, the faults the game has had and the save go into a folder; Whisper writes the voice out **on his own computer**. Then he says
"read my reports" to Claude. (Robin, 2026-12-29: "easily just press a key ... and it would recordd my voice and transcribe it? And also take screenshots if needed?")

**Two rules.** Nothing goes to any outside service. The microphone is open between the two presses, and for twelve seconds when it is tried on the page; never else,
and never in a test.

| File | What |
| --- | --- |
| `report.js` | for a game in a browser: plain JavaScript, no library |
| `report-server.js` | the small server part, for Vite or plain Node: lays what the game sends in `reports/` |
| `reports.py` | reads them, writes the voices out, answers (Python, nothing to install). `tools/reports.py` in the Godot starter is the same file |
| `test/test.mjs` | the whole of it in a browser without a window, with a made voice |
| `starters/godot-3d/game/src/report.gd` | the same for Godot, with its mark on the glass (`ui/report_mark.gd`) and its page in the settings (`ui/reports.gd`) |

## Read and mend them (Claude)

1. `python tools/reports.py` (or this folder's): the new ones with place, what was near, faults, and the words Whisper was unsure of. `sheet <id> out.jpg` lays the pictures on one sheet: look at them.
2. Give the player **a short list by topic**, with what you are unsure you heard right. Mend.
3. `mark <id> mended "what was done"`: he sees it in the game under Reports, and presses "It is good" or "Not yet". Those two are his alone.
4. When the mending is in the game he plays, write his words and the answer into `docs/`, then `clear` takes the mended ones away.

`reports/` is private and **never committed**: put `reports/` in `.gitignore` before the first one.

## In a browser game

```js
import { startReports } from './report.js';
const reports = startReports({
  canvas: () => renderer.domElement,
  game: 'My game', version: '1.2', names: 'Arla, the Salt Gate',          // names Whisper should know
  state: () => ({ p: hero.position.toArray(), yaw: hero.yaw, place: 'the harbour', hp: hero.hp, near: [[3.2, 'wolf waits']] }),
  save: () => JSON.stringify(game.save()),
});
// in the menu: a button that calls reports.open()
```

`state` is asked four times a second and at the press: plain data, quickly made. `p`, `yaw`, `eye`, `place`, `doing`, `board`, `hp`, `near` are known by name; anything else is kept and told as it is.
A phone gets a round button (`button: 'touch'`; `corner` says where). Its looks follow the page's CSS variables `--report-back --report-ink --report-edge --report-font`.

**The server part.** Vite: `import { reports } from './report-server.js'` and `plugins: [reports()]`. Any Node server: `const take = door(); take(req, res, next)`.
Serving a built game: `node report-server.js dist 4173`. Put `reports.py` beside it or in `tools/`, and voices are written out as they come. The game sends only to the server its own
page came from, and only when that is this computer or the home network (`localhost`, `192.168.…`, `*.local`). The door answers only its own page.

**Played from far away** (a published page): the reports stay in that browser. "Save them as one file" on the page, and `python reports.py take <file>` at home. Or he opens the game
once from the home server on the same address as before: what was not sent is sent. (Another address is another store: a report told on `my-game.pages.dev` is not seen from `localhost`.)

**A phone on the home network over plain http has no microphone:** browsers open it only on https or on the computer itself. The player is asked to write instead; pictures and place are kept as usual.

**Pictures come out empty?** They are taken in the same frame, right after the game has drawn (an animation frame asked for between two frames runs after the game's own). A game that draws at other times gives
`render: () => renderer.render(scene, camera)`.

## Whisper

`python reports.py whisper` says whether it is there (looked for in `$WHISPER`, `engine/whisper/` of this game and the games beside it, the PATH) and, if not, what to fetch: 9 MB of program and a model of 57 or 548 MB. **Ask before fetching.**
Without it everything else works: the sound files are kept and written out the day it is there. Six seconds of voice took 49 s with the large model on a busy computer; at the very lowest priority a busy computer never came to it, so it runs one step under the game.
English and Swedish both work with the large model. Give it the game's own names, or it writes something like them.

## Tried

`WORDS=80 node test/test.mjs voice.wav out/` (Chrome without a window, a made voice through a pretended microphone): N, the voice, pictures of a WebGL canvas, the server, the words, the answer seen in the game, "It is good",
no server, one file, sent later, a phone's size. **Not tried:** a real microphone in a browser, Safari and Firefox, a real phone.
