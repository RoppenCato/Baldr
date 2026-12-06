# The 2D game template

Robin's template for starting a game with three Claude studios: a Game Developer, an Art Director and a Sound Director,
each a chat in its own folder, talking to each other. Built on 2026-11-04 by Miles, GD (Zite, a 2D phone board game) and
Clive, GD (the Survival game, a 2.5D computer browser game) from what those two games taught. It fits a 2D phone game, a
2.5D computer browser game, what lies between, and since MrDriver a 3D driving game in towns from map data; a console or a desktop app is a wrapper round a browser build later.

## Starting a new game (three steps)

1. Make the game's folder (for instance `C:\dev\The Name`) and a GitHub repo for it.
2. Either copy `START_HERE.md` from here into that folder, or do nothing: the `/new-game` skill is installed in your
   own skills (`C:\Users\Robin\.claude\skills\new-game`).
3. Open a chat in the new folder and write something like "I want to make a game", with the GitHub link. (Or type
   `/new-game`.) The AI reads this template, asks you the startup questions with suggestions, builds the shell of the
   game, sets up the three studios, starts the three chats, and ends with a summary: what the game is, the challenges,
   suggestions, the first step.

Every answer you give is written down with your name and the date. "Leave till later" is always a choice. The AI then
feeds what it learnt back into this folder, so the next game starts further along.

## What is here

```
START_HERE.md              the small file to drop into a new game folder
GUIDE.md                   the AI's step by step: read, set up, ask, build, start the chats, summarize, feed back
questions_startup.md       the startup questions, in order, each with suggestions, "Leave till later", your own answer
principles.md              what every game follows (your rules of 2026-11-04 and the two games')
names.md                   studio names to pick from, and the ones already used
summary_template.md        the closing summary's form
CHANGELOG.md               one line per game: what it changed in the template
lessons\                   what Zite taught, what the Survival game taught, the common mistakes with their rules
platforms\                 the phone PWA, the computer browser, the 3D phone game (Three.js), and pointers for the rest
communication\             how the studios talk and deliver; request forms; the Lore Director contract (when one is needed)
root\                      the game's root CLAUDE.md and brief, as templates
studios\Game Developer\    the Game Developer's CLAUDE.md, docs and skills (the code comes from a starter)
studios\Art Director\      the Art Director's CLAUDE.md, docs, tools, the Blender pipeline, skills
studios\Sound Director\    the Sound Director's CLAUDE.md, docs, tools, the common sound library index, skills
starters\phone-pwa\        a tested Phaser + TypeScript + Vite PWA starter: rules as a pure function with tests
starters\driving-3d\       a tested Three.js driving starter: towns from map data, a car, a GPS, deliveries; MAPS.md, EXPAND.md
starters\browser-2.5d\     a tested Canvas 2D plain-script starter: y-sorted scene, sheets, save, admin board, tests
library\                   the sounds, rigs and clips of the earlier games, ready to take: README.md, sounds.html to hear them
sites\                     the sound board page, the moving-art page, the pick page; how to publish them
tools\new-game.mjs         copies the template into a new game and fills the names in
install\new-game\          the /new-game skill (installed in your skills folder on 2026-11-04)
```

## Where the big things live

The sounds and the rigs are in here, in `library\` (Robin, 2026-12-22: "there should be easy accessible rigs, sounds,
animations etc there"; until then nothing heavy was). It holds copies of the Survival game's eleven sound sets and Zite's
fourteen (1,035 sound files, about 60 MB), the Survival game's rigged Blender models with their clips, and the builder
scripts. `library\README.md` says what is there and how to take it; `library\sounds.html` plays every sound;
`library\tools\collect-library.mjs` copies in whatever a machine's games have that the library lacks. The originals stay
in the games that made them (the Survival game's sounds at `C:\dev\SG\Sound Director\out\sfx\` and
`C:\dev\SG\Game Developer\assets\sfx\`, indexed in `studios\Sound Director\library\INDEX.md`, fetched by name with
`tools\fetch-common-sounds.mjs`). The Mixamo clips are in `library\rigs\survival\mixamo\` on a machine that has collected
them and never in the repo. Art renders, sprite sheets and music stay in their games. Blender 5.2, Sonic Pi 5, ffmpeg
(`C:\dev\ffmpeg`), Node 24 and Python 3.14 are on this PC; the docs say which tool needs which.

## The repo

`https://github.com/RoppenCato/2D_Game_Template` (Robin, 2026-11-04). The AI setting up a game commits its changes to
the template here; pushing is yours to say.
