# phone-pwa: the starter for a 2D game on a phone

A small working game, played in the phone's browser and installed like an app: it updates itself, opens with no network, and its save can travel. The rules are a pure function tested in Node, the client is Phaser 4 in TypeScript, built with Vite. Copy it in, run it, then grow it. From Zite, with what Drok and Zite2 had to change.

**The one idea: the game is a pure function.** `rules/` has no screen and no network: `apply(state, action, rng, now) → { state, events }` over a seeded random stream. The client sends **intents** ("move to b2"), never results ("I rolled a 6"). So bots play it in Node, and a server can hold it later with the same rules. A test (`rules/test/purity.test.ts`) refuses the screen, a socket, `Math.random` and `Date` in there.

## Run it

Needs Node 22.12 or newer.

| Command | What |
| --- | --- |
| `npm ci` | the packages, as the lock file has them |
| `npm run dev` | http://localhost:5173/, and an address on the Wi-Fi for the phone |
| `npm test` | rules, bots, touch, saves, and that no picture or sound is missing |
| `npm run typecheck` | TypeScript strict |
| `npm run balance` | the bots on 500 seeds: read the lines marked `[numbers]` before and after a change of a number |
| `npm run build` | the game into `dist/`; `npm run preview` serves it at http://localhost:4173/ |
| `npm run play -- --out C:/folder` | plays `dist/` with real touches at 412 by 915 in a hidden browser, with pictures to look at |
| `npm run installed` | the installed game after a publish: see below. About two minutes; `-- --only update,offline` for some of it |

The last two use the Edge or Chrome that is on the computer, out of sight, sound off, with an empty profile that is thrown away.

**Online and on his phone:** `C:/dev/Baldr/tools/publish.mjs` builds, checks and sends it (sending only when Robin asked, each time); `C:/dev/Baldr/platforms/online.md` says where to, `C:/dev/Baldr/platforms/phone.md` what his phone needs. Every path here is relative (`base`, `start_url`, `scope` are `./`), so it runs in a folder as well, as on GitHub Pages. About the engine: `C:/dev/Baldr/engines/phaser.md`.

## What a new game changes first

1. **`data/game.json`**: name, one line, colours (`look`: `sky`, `ground`, `leaf`, `light`), `goal` (`gather`: `what`, `count`, `say`, `won`). It is the form of `C:/dev/Baldr/concepts/examples/README.md`; `tools/concept.mjs` and `tools/new-game.mjs` in Baldr fill it in. What this starter does not know (foes, weapons, a goal of another kind) is said once in the log: build it.
2. **`data/app.json`**: `offline` (below), `offline_limit_mb`, and `online_address` once the game has one.
3. `rules/`: the board, the actions, the events. Keep an `id` and a `player` on every action and a reason on every `rejected`. Numbers go in `rules/data/numbers.json`, never in code.
4. `client/src/scenes/`: they ask the holder and draw from the events. "Fewer effects" makes things jump instead of glide.
5. `newgame.` in the names of the saves (`move.ts`, `settings.ts`, `update.ts`): two games on one address must not share them.
6. The icons in `client/public/` (`npm run icons` makes the stand-ins), and what lies in `assets/` (`assets/CREDITS.md`).

## The newest build on open

**The fault** (Zite, on Robin's phone): after a publish the installed game ran the old build once more, asked for files that were gone, and the host answered with the page and "200". Pictures stayed empty.

**The cure**, in `client/src/boot.ts` and `update.ts`: before the game starts it asks the site (4 s at most), fetches the new build (20 s at most, "Play the one I have" at any time), and reloads into it once. Never two reloads within a minute. What makes it safe to stop waiting is in `vite.config.ts`: a new copy never takes over by itself, so the old build keeps every file it has; and each file carries a fingerprint, so a half-finished publish is refused whole. A build that comes while he plays (asked for when he has been away ten minutes) is offered, never forced.

**The proof** is `npm run installed`: builds A and B with other file names, a small host that answers a missing file with the page (`tools/dev/host.mjs`), and a hidden browser. It tries a publish, no network, a network that never answers, a slow one, a half-finished publish, a missing picture, a publish while he plays, a host with something newer at every ask, the online-only game, a folder, and a moved save. With the cure taken out it fails, with Zite's empty pictures.

- After a publish: `npm run installed -- --url https://the-game.pages.dev/` says whether all of it is there and whether it keeps itself. (Tried on a local host only.)
- **A host must not rewrite the page.** Statistics or e-mail hiding that a host writes into `index.html` breaks its fingerprint: the game plays, but nothing is kept or updated. Leave them off. (From how it is made, not tried.)
- The build's time stands at the bottom of the screen: "which one do you see?" has an answer.

## Offline, or not

`"offline": true` in `data/app.json`: everything in the build is kept on the phone, of any kind, with no list to forget one in. Over `offline_limit_mb` the build fails and names the largest files. `"offline": false`: only the first page is kept, and with no net it says "This game needs the net". One switch; false is for a game of hundreds of MB.

## Saves

- A save belongs to its address: the home link, the page online and an itch.io frame each have their own. **Save** on the screen gives a link that carries it (`#move=...`, never sent to a server), a file, or text, and takes them in. The save that was there is put aside, and one press brings it back.
- Changing the state's shape: raise `STATE_VERSION` and add a step in `rules/src/save.ts`; nobody loses a game. A save from a newer build is never touched by an older one: it says so.

## Pictures and sounds

Everything lies in `assets/` and is asked for by its whole name: `url('pictures/ground.jpg')`, `clip('hero/stand')`, `sounds.play('coins')`. Vite gives a changed file a new name. `client/test/files.test.ts` reads the names out of the code and fails when one is missing or lies there unused, or when a path would work only at home.

## Thumbs

Five small parts in `client/src/touch.ts` that know nothing of the screen; the button **Thumbs** opens a yard with all of them (from Zite2 and Drok).

| Part | What it keeps to |
| --- | --- |
| `Pad` | one sliding pad wherever the thumb lands; it comes along past its reach; a dead stop on the lift |
| `Held` | lets go when its own finger lifts, not when it slides off |
| `Early` | a press up to 150 ms too early is kept |
| `Guard` | a tap holds for 0.45 s, a hold until the lift |
| `Tell` | shown exactly as long as the wind-up |

## For scripts and the browser pane

- `?mute=1` sound off, always when testing. `?seed=tide` a fresh game, the same each time, not saved. `?drive=1` stops the clock: `dev.step(60)` is one second, however slow the pane is (Drok).
- `window.dev`: `dev.holder.actNow({ type: 'move', player: 'local', to: 'b1' })`, `dev.holder.state`, `dev.log.text()`, `dev.built`, `dev.ready()`.
- **No hot reload** (`hmr: false`): a file saved here never restarts the page he plays on (Drok). Open the page again for new code. New files in `assets/` are seen without starting the server again.
- The browser pane cannot keep an offline copy: that is what `npm run installed` is for.
- A phone has no console: **Log** gives him the frame log and the errors as a file.

## Where things live

```
data/game.json, app.json     the idea; offline, limit, address online
rules/src, data, test        the game with no screen; numbers; bots (bot.ts) and tests
client/index.html            the page, and the box for notes
client/src/boot.ts           first step: update.ts, then move.ts, then main.ts
client/src/main.ts           Phaser, the clock, window.dev
client/src/local-game.ts     holds the state and saves it
client/src/idea.ts, layout.ts, files.ts, sound.ts, settings.ts, note.ts, game-log.ts
client/src/save-panel.ts     the save board
client/src/scenes, view      board and yard; words, buttons, clips, thumbs
tools/dev                    browser.mjs (hidden), host.mjs, installed.mjs, play.mjs
```

**To cut away:** the yard: `ThumbScene.ts` with its button, and `touch.ts`, `view/thumbs.ts`, `touch.test.ts` if no thumb steers (then also the second half of `tools/dev/play.mjs`). The save board: `save-panel.ts` with its button. Leave `boot.ts`, `update.ts`, and the tests of files and purity.

## Not tried

None of it on a real phone yet. Only his phone can tell: that the installed game takes a new build there as it does here, how long that takes on a phone's network, how pad and guard feel under a thumb, the sound's first start, heat and frames after ten minutes. An iPhone may give an installed game a store of its own, apart from Safari's: move the save after installing (not tried).
