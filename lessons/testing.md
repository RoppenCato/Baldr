# Mistakes: tests that lie, tools that mislead

The rule first, then what happened (the game). How to test: `testing/README.md`.

## Green, and broken

- **A test that finds nothing is first shown something it must find** (an old version, a fault put in on purpose). 843 pictures of an unseen change were the same (Shooter). And it looks often enough: bounds of the grass a metre too narrow showed in one picture of sixty, in none of the first 24 (Skargard).
- **It says how much it looked at, and nothing looked at is a fault.** "No faults in the walls" stood there for a day; no wall had been marked as one (Skargard). A walk to 120 places skipped every town whose ways were not written and said "no faults, 0.0 minutes of play"; it stood as passed in two rounds, and the first true run found a stair in the first camp that nobody could climb (Zite World). Read the time and the count, not only the verdict.
- **What he double-clicks is run as he runs it, from a fresh copy of the repo.** Every test found the engine by a script of its own; `Play.bat` had another list and would have ended in "No Godot found" (Zite World). Put `echo` before its last step and run it.
- **The tries by which a number was tuned do not prove it.** Fresh tries, on one version, when all numbers stand still (Zite World).
- **It asks each round whether it still stands where it tries things.** The hero had walked out of the cave, and four in ten of the numbers were nonsense (Skargard).
- **Every wall is pushed at, not walked past**: sent at it each metre and a half, at a run and in a leap, he found the holes that no walk had (Skargard).
- **An error in a script is a fault, whatever the last line says.** A run ended "no faults" with a dead script behind it (Skargard). Look for the fault marks in the whole output.
- **A run that did not come to its end is a fault.** So is one that forgot its faults when it loaded a save (Skargard).
- **A stand-in that works hides what is missing**: a noise in place of wading, an empty shape in place of a door. Stand-ins write a line in the log.
- **Both sides of a rule are measured from where the rule holds them.** A test compared a thing with a copy of itself (FapleGlory).
- **The test stands in the world the player has.** Its sky stood at nine in the morning, so every night raid was tested in daylight (Skargard).
- **A part that several places use is tested in each of them after a change**, not only where the change was wanted. The villages were green, and a camp that ran on the same code stood empty (Skargard).
- **The build is not a start.** It packs the data and does not run it (Shooter): start the game and load every level.
- **Numbers printed with their names are read by somebody.** Vitest hides what a passing test prints: `silent: false` (Drok).

## The bot

- **It asks the code where things are.** It cleared every level that Robin got lost in (Shooter). Beside it: one who wanders, and one agent who reads only the screen.
- **A thing it never does is a fault of the bot.** It hardly ever saw a foe wind up and so did not guard; the numbers of that run said nothing (Skargard).
- **It waits until he can act**: got up, talk over, board open. Else it presses into nothing (Skargard).
- **Two goals, one over the other**: keep to one until it is reached (Shooter).
- **Each part begins at a place made for it.** What earlier parts left standing changed the later ones (Skargard).
- **Tests of feel run on a plain field of their own**; what must hold in a real place is tested there (Drok: a new island broke every test of moving).
- **A test world is larger than anything the test drives through** (MrDriver), everything a test puts in it stands inside it (Drok: a monster set down beyond the edge jumped), and it holds the case of being deep inside a wall.
- **A test names what it needs from a new game**, not the third thing of a list (MrDriver: a bicycle broke the car's tests). So does each test scene: when the making of the world changed, some stood there without their town (Survival).
- **Many games are shared out to workers from the first level on**, or the test grows past ten minutes and is skipped (Shooter).

## The browser pane

- **A hidden pane draws nothing, or one picture a second.** Step the game by a call (`?drive=1`, `Loop.step(n)` in `starters/browser-2.5d`; `window.dev` in the other web starters), inside one call, never by waiting.
- **Step until the scene the test needs is there**, then begin: with pictures to load it is not there at the first step (Drok).
- **A step gets a clock that goes on** (`now += 16.7`), or no time passes in the game (Zite2). The engine's own glides (tweens) hardly move in a stepped page: time a sequence by the clock (Drok).
- **Held keys are dropped when a tool runs**: the window loses the keyboard (FapleGlory). Hold them by the drive mode.
- **Never wait for an animation frame in it, and no call over 45 seconds.** Big results go to a file.
- **A picture shows the frame before, or times out**: set the size, send `resize`, step once, take it, take it again (Drok, FapleGlory).
- **It cannot take the mouse, and gives no true frame time or feel.** Say what was not checked. To see the real loop run: a headless Chrome with real keys (`starters/driving-3d/tools/dev/headless.mjs`).
- **Its errors may be from files half saved.** Load fresh, read the page's own error count (Drok). It keeps old scripts, too: ask the page for its version before you compare old and new (Shooter: new was compared with new). The dev server may hand out old data after a JSON was changed: start it again (Drok).
- **It reads `.claude/launch.json` in the chat's own folder**, and the port in it may be another than the server took: read the log (FapleGlory, MrDriver).

## On Robin's computer

- **What a script starts, it stops, however it ends.** A browser starts itself again under another number: stop all that hold its profile, and count what is left (MrDriver). Never stop what you did not start.
- **Sound off, windows out of his way.** Godot moves a window back that lies beyond the screen, and draws nothing when minimized (Skargard: `aside.gd`).
- **Tests wait or go gently while he plays**: they took a third of his pictures (Skargard). The queue must not count that time: its waiting ran out after forty minutes and a test went in beside the player (Zite World).
- **Every test can also run without a screen** (`LIGHT=1 FLAGS=--headless`): then the work goes on while he plays. Two traps: the window is 16 dots wide until the bot gives it a size, so the mouse hits nothing; and a picture that is waited for never comes (Zite World; both are in `bot.gd` of godot-3d).
- **Runs at once have a folder of their own each** for saves and pictures.
- **A failed run on a busy computer is run once more alone** before it is believed.

## His reports

- **"It doesn't work": ask which link and what he sees, and try both links yourself first** (Zite).
- **He asks for something the game has: look at it in the running game first.** Something hides it (Shooter).
- **Answer what he asked.** "very laggy" was answered with a cure for something else (MrDriver).
