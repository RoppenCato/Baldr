# Plain canvas: a painted 2D or 2.5D world in a computer's browser

About `starters/browser-2.5d` (the side-scroller and the small games are plain canvas too: their own README.md tells how they are built), from the Survival game (Skargard in 2D). A wide view, a painted ground, many figures, light and weather, keyboard and mouse. Nothing to install: no packages, no build, a double click plays it. Where it plays: `platforms/computer.md`.

## The parts

| Part | Choice | Why |
| --- | --- | --- |
| Drawing | Canvas 2D, one canvas of a fixed logical size (the starter's `release.js`; Survival: 400 by 250 units at 2 or 3 points a unit), scaled to the window | one set of coordinates for everything |
| Language | plain JavaScript, no framework, no bundler | a change plays in seconds; the AI reads the whole file |
| Files | `index.html` and `src/*.js`, each loaded by a script line and also by `require` in Node; no module syntax, nothing of the browser touched while loading | the same code runs in the tests and in the game, from `file://` and from a server |
| Tests | Node, no browser | with `@napi-rs/canvas` pictures can be drawn there too |
| Pictures | sheets in PNG or WebP with a JSON of frames, anchors, headings and clips | `studios/Art Director/docs/3d-to-sprites.md` |
| Sound | Web Audio; packed into a script as base64 when the game runs from disk | a page on `file://` may not fetch a file beside it; a script loads |
| Saves | `localStorage` of the page's address, plus "Save to a file" and "Load from a file" | the save made from disk is not the save made online |

## How it is made

- **Everything is sorted by its foot** (y) and drawn from the back to the front; tall things thin out when he goes behind them.
- **What does not change is painted once** into a canvas of its own: the ground by pieces, a house, a tree, light round a fire.
- **One loop, a fixed step, `Loop.step(n)` under `?drive=1`**, so a chat can play it in a hidden pane.
- **One door for testing** (`Game.debug()`): the hero, the world, the log, placing things. Tests go through it, never through private variables.
- **After each build a check that every script parses and no name is declared twice** (`tools/` in the starter): long pages of shared scripts break silently otherwise.
- **Editors are pages that load the same scripts as the game.** A thing is tried there first.

## What it costs, and the traps

Measured in Survival at 1200 by 750 (2026-10): the game's own work 4 ms a frame; the rest is the browser's drawing, shared with all else on the computer (44 to 60 pictures a second with the same picture).

- **No `filter` on the canvas**: a pass over all of it for each fill; 40 pictures a second indoors. Blur once into a kept picture.
- **No pattern made from a picture**: 6 ms a fill.
- **Never read the canvas back** (`getImageData`): the browser goes over to drawing without the card, for good. Where it must be: a small canvas of its own with `willReadFrequently`.
- **On `file://` the canvas is tainted**: reading points throws. Everything that reads points is tried on a page from disk before it is called done.
- **Grass is baked, not drawn blade by blade**: it was a third of the frame.
- **A large autosave stops the picture** (120 ms every ten seconds): save less, or in pieces.
- **Opened sheets are the memory**: one hero with eighteen clips in eight headings is 1.5 GB if loaded whole. Load by clip, a budget for each model, the opened size in the frame log.
