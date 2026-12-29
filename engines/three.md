# three.js: 3D in the browser, on a computer and a phone with one link

For `starters/web-3d` (a figure run about in a world) and `starters/driving-3d` (a car in towns from map data). From MrDriver, Shooter and the browser version of Skargard. three.js draws; everything else (movement, hits, sound, menus) is ours. Where it plays: `platforms/both.md`.

## The parts

| Part | Choice | Why |
| --- | --- | --- |
| Drawing | three.js (`^0.187.0` in the starters), WebGL 2 | known through and through, works on every phone of the last years. Its WebGPU way is not tried by us |
| Language | plain JavaScript modules; a line of JSDoc where it helps | quick to write, the build reads every file |
| Build | Vite, with `vite-plugin-pwa` | a server that a phone on the same Wi-Fi can open; a build that installs like an app |
| Rules and movement | `src/rules/`, `src/sim/`: functions with no screen, no clock, no `Math.random` | tested in Node in seconds; the same start gives the same game |
| Words and boards | plain HTML over the canvas | sharp letters, thumbs and keyboards for nothing |
| Sound | Web Audio | `craft/sound.md` |
| Saves | `localStorage`, a version number, one step of migration a version | a broken save gives a new game, never a crash |

`npm run dev` plays it, `npm test` tests it, `npm run build` makes `dist/`. Each game gets a port of its own (`--port` in `tools/new-game.mjs`).

## How it is made

- **A fixed step of 1/60 s, drawn between the last two steps**, the eye too. Otherwise all he watches shakes on a screen of 90 or 144 pictures (MrDriver). `starters/driving-3d/src/sim/car.js`, `carBetween`.
- **Merge what stands still, instance what is many.** One mesh for a square's houses, one `InstancedMesh` for its trees and lamps. Few materials, colours in the corners (`vertexColors`) instead of pictures: a 200 m tile of town is then a few dozen drawings (MrDriver).
- **Build the world in squares round him and drop them behind.** MrDriver: 600 m squares; a new one takes 50 to 150 ms when it is reached, so it is spread over frames or made in a worker.
- **`dispose()` geometry, material and texture** of everything dropped. three.js frees nothing on the card by itself; memory climbs until the phone closes the tab.
- **One shadow map that follows him**, off at the lowest level. Fog hides the edge of what is built.
- **`renderer.setPixelRatio(Math.min(devicePixelRatio, 2))`.** A phone at 3 draws more than twice as many points for nothing he sees.
- **Make every material's program before he needs it**, or the first of a kind stops the picture: `renderer.compile(scene, camera)` (three.js's own way; not tried by us).
- **Ask for the strong card**: `new WebGLRenderer({ powerPreference: 'high-performance' })` (`starters/driving-3d/src/view/scene.js`). The phone may take the card back: listen for `webglcontextlost` and offer to load again (not tried).
- **Models are GLB**, squeezed (`npm run squeeze` in `starters/web-3d`), one skeleton for all people; how they are made: `craft/models.md`.

## What it can carry

| | Budget that held | Whose |
| --- | --- | --- |
| Script | three.js 650 kB (170 packed); a starter 765 kB (220 packed); a whole game 1,100 kB. Split before the budget is raised | MrDriver |
| First load on a phone | under 3 MB with art and sound, the rest fetched when wanted | Zite |
| Triangles in the picture | 1.7 million at the high level, 1.4 at the low; 70,000 and 60 meshes in a 200 m tile | MrDriver, on a phone |
| Three levels | picked by the game from real times: a watch of 90 pictures or 2.5 s; over 24 ms one level down, over 80 ms the lowest at once; then the picture itself at 75, 55, 40% | MrDriver, `starters/driving-3d/src/view/quality.js` |

**A budget is a test**: `starters/driving-3d/test/budget.test.js` builds every town in Node, counts, and fails when one grows too heavy.

## Looked at and tested by a chat

- `?mute=1` on every page a chat opens. More switches: `?q=low` the level, `?fps=1` the counter, `?hour=21` the time of day, `?drive=1` no loop of its own.
- **The browser pane draws no frames while it is hidden.** `window.dev.step(n, input)` runs steps and draws one picture. Smoothness, slow frames and held keys are judged only by the hidden browser (`npm run headless` in `starters/driving-3d`, `npm run bot` in `starters/web-3d`), which runs the real loop.
- **How fast it is on this very computer**: `starters/driving-3d/tools/dev/frames.mjs` plays the game in a hidden browser at a given size and prints pictures a second, the script's part, the card, and how it does without the card or without the fast script engine. It works on any page; the driving is the part to change for another game.
- **A hidden browser is closed for certain.** Edge starts itself again under another process id: stop everything that holds its profile, and end with a count, "hidden browsers left: 0". Twelve left running made every later number wrong (MrDriver).
- Size: 412 by 915 for a phone, 3440 by 1440 for the computer.

## Traps

- **A slow computer is most often the browser**, drawing without the graphics card, or Edge's "enhanced security" running the script without its fast engine. Ask the card's name (`WEBGL_debug_renderer_info`), say it on the start screen and in the log.
- **Leave out the page's own reload while he plays** (`server.hmr: false`): a chat's edit otherwise throws him out of his game.
- **Paths are relative** (`new URL('towns/x.json', document.baseURI)`; `start_url: './'` in the manifest), or the game breaks under `/its-name/` on GitHub Pages and in itch.io's frame.
- **A mesh moved by its shader needs a larger bounding sphere** (or `frustumCulled = false`), or it vanishes at the picture's edge.
- **Colours**: textures with colours get `colorSpace = SRGBColorSpace`, data (heights, normals) none; a wrong one is pale or black.
- **A long song is fetched whole and played from memory** (`fetch`, `blob()`, `URL.createObjectURL`). Cloudflare Pages sends the whole file whatever part is asked for: started in its middle, a song began at its beginning online and was right at home (MrDriver). Start a silent sound in the tap itself; when the song has come, the tap is long past and the phone refuses.
