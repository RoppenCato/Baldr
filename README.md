# Baldr

Robin's game engine for working with Claude: you say what game you want, and a Claude chat builds it with what is in here. It began as the 2D
game template (2026-11-04) and became Baldr on 2026-12-29, when nine games had taught it 2D, 2.5D and 3D, the browser, the phone and Godot.

It is not a program you open. It is a folder a Claude chat reads: working starters to begin from, pages that say how good art, light, movement,
fighting and sound are made, a library of sounds and models, tools, and the mistakes that need not be made again.

**An AI that comes here to make something begins in `GUIDE.md`.**

## What you can ask for

| Say in a new chat, in the game's folder | What happens |
| --- | --- |
| **"Make me a quick concept: ..."** (or `/concept`) | Something you can play, with stand-in art, the same hour. Ask for three different ones and they are built side by side. |
| **"I want to make a game: ..."** (or `/new-game`) | The full way: a few questions with suggestions, a running game, a plan in chapters, and three chats: a Game Developer, an Art Director, a Sound Director. |
| **"Put it online"** | A link for your phone, away from home (`platforms/online.md`). |
| **"Read my reports"** | You pressed N in the game and said what was wrong. It is written out, listed and mended (`modules/report/`). |
| **"What's next?"** | The list answers, at any time. |

## Starting a game, in three steps

1. Make a folder for it (say `C:\dev\The Name`), and a GitHub repo if you want one.
2. Open a Claude chat in that folder.
3. Say what you want, in your own words. "Leave till later" is always an answer to a question.

On a new computer, first: `node C:\dev\Baldr\tools\doctor.mjs`. It says what is installed, what is missing and where to get it.

## What is in here

| Folder | What |
| --- | --- |
| `GUIDE.md` | **Where the AI begins**: which way to go, step by step, and which page to read when |
| `concepts/` | how a playable idea is thrown up fast |
| `starters/` | small working games to begin from: Godot in 3D (with a whole role-playing kit), the browser in 3D, driving, a side-scroller, five tiny 2D games, a phone game with the thumb, a painted world from above |
| `genres/` | a page for each kind of game: what makes it good, what to build first, numbers to begin with |
| `craft/` | how it is done well: art, models, light, animation, fighting, movement and physics, camera, foes, balance, menus, levels, sound, music |
| `engines/`, `platforms/` | Godot, Three.js, Phaser, Canvas; computer, phone, both, online, stores |
| `library/` | sounds and music to hear and take (`library/sounds.html`), models, rigs, the kit that sculpts new ones |
| `modules/` | parts any game can take in, such as the bug reports you speak |
| `studios/`, `communication/` | the three studios, how they talk, and how agents share the work |
| `testing/`, `lessons/` | how faults are found without you, and the mistakes with their rules |
| `tools/` | sets up a game or a concept, checks the computer, publishes, runs soundbox |
| `principles.md`, `questions_startup.md`, `names.md` | what every game follows, the questions, the studios' names |

`CREDITS.md` says where everything from outside comes from. The repo is public: nothing private goes in.
It gets better with every game: what a game learns comes back here (`GUIDE.md`, "Giving back").
