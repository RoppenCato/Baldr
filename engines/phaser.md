# Phaser 4: 2D for the phone and the browser

For `starters/phone-pwa`, from Zite. A game board, cards, a puzzle, arcade, idle, fights by taps, a small world seen from above or the side. Where it plays: `platforms/phone.md`.

## The parts

| Part | Choice | Why |
| --- | --- | --- |
| Drawing | Phaser 4 (`^4.2.1` in the starter): WebGL, scenes, input, tweens, sound, sprites in batches | one code for phone and browser. PixiJS only draws; it is the lighter way if Phaser's weight ever shows (not tried) |
| Language | TypeScript, strict | the rules and the client share their types; `npm run typecheck` finds what tests do not |
| Build | Vite with `vite-plugin-pwa` | a phone on the same Wi-Fi opens it; the build installs like an app |
| Rules | `rules/`: `apply(state, action, rng, now)` gives `{ state, events }` | no screen, clock or chance of their own; tested in Node with Vitest; the client draws from the events |
| Saves | `localStorage` under one key, `STATE_VERSION`, one step of migration a version | |

## How it is made

- **Intents, not results.** The client sends "I tap square 7"; the rules answer with events or `rejected` and a reason; the screen shows the events. Then the whole game is played by bots in Node, and playing together over the net is a later chapter, not a rewrite (`platforms/online.md`, "Friends in the same world").
- **Fixed design size, scaled**: 412 by 915, `Scale.FIT`. Art drawn at two or three times that size.
- **A tap is answered within a frame**: the thing squashes and pops with a tick (Robin, 2026-11-01), before the rules have said anything.
- **Bots before balance.** A sensible player goes through the whole game with many seeds and prints where it gets stuck and what it earned. Every change of numbers runs them (Zite; the starter has them: `npm run balance`).
- **Few atlases, every frame trimmed.** What counts is the opened picture in memory: width times height times four, not the file's size.
- **Fetch by place**: the art and music of a later part when he comes near it.

## What it costs

Phaser is about 1.4 MB (360 kB packed). First load under 3 MB with art and sound (Zite's budget). 60 pictures a second on a middling phone: no filter or blur each frame, no reading the picture back, what can be baked is baked, a switch for fewer effects. Sound effects in one file with a list of places (OGG), music loops under 2.5 MB each.

## Tested by a chat

`npm test`, `npm run typecheck`, `npm run build`; then the pane at 412 by 915 with `?mute=1`. `window.dev` gives the pane the game, the log and the rules, so that a test acts without clicking. Bring the pane to the front first: hidden, it runs no frames. A call into the page stays under some 45 seconds.

## Traps

- **Make a scene's objects anew in `create()`, not in the constructor**: Phaser uses the same scene object again.
- **Take away listeners and tweens in `shutdown`**, or the second visit answers each tap twice.
- **Each text is a canvas of its own**: change it only when the words change (many numbers that change want a bitmap font; not tried).
- **Sound begins only after the first touch.** Start the music in the first tap, not before.
- **A new file must be in the installed copy**, or the installed game asks for a file it has not (Zite). The starter's build takes every kind of file by itself and fails when one is missing or unused; in another setup name the kinds in `globPatterns` (`platforms/online.md`, "Updating").
