# Letting the game play itself

## 1. The way in for a script

Build it with the first room; it costs an hour then and a week later.

- **A test sets the same things the hand sets** (keys, mouse, stick), as near to the hardware as one can: real key events for what the player does, the fields behind them for a quick rules run. Never call the deed itself ("open the chest"): that hides the prompt that does not show.
- **A step on command**: the game's clock can be stopped and moved by so many steps, with the same result each time (fixed steps, a seed).
- **Stand him anywhere**: place, hour, weather, what he has. A line on the address or the command: `?drive=1`, `play="tp 60,4,-1.4; foe 3 close; snap a"`.
- **Ask the game**: where he is, what E would do, who is near, what is on the board, how many errors.
- **A log the player can hand over**: every error with place and version, every slow frame with what was going on. Without it "it got laggy" is a guess.
- **Silent, out of sight, own saves.** Sound off, window off the screen, saves in a folder of the run's own.

In the starters: Godot `bot=<name>` runs `game/tests/<name>.gd` (`want(cond, words)`, `secs(t)`, `tap(key)`, `tp(x, z)`, `pic(name)`), through `tools/run.sh`; the web starters `?drive=1` with `Loop.step(n)` or `window.dev`; real keys in a real browser `starters/driving-3d/tools/dev/headless.mjs`.

## 2. The bot that plays a part

1. **One part of the game, one function**, by name (`shore`, `house`, `boar`), run alone or in a row. Alone it gets what a player would have by then; in a row it gets nothing.
2. **It goes by the prompts**: walk to the place, look at the thing, wait until the prompt that begins with these words shows, press. If the prompt does not come within some seconds, that is the fault, and the bot says where it stood and what it saw.
3. **It waits for a state, never for a time**: until he has got up, until the talk is over, at most so long.
4. **It looks after each step**: is the thing in the bag, has the quest moved on, is the board open.
5. **A watcher beside it**: every error of a script, a number that is none, under the ground, outside the world, no progress for so many seconds. After twelve faults or its time it stops and says where it was.
6. **At the end** everything the game wrote is compared with what a load gives back.

**A middling hand.** For a balance the bot sees no more than a player (no man through a wall), answers after 0.25 to 0.35 s, aims a little off, drinks when low, wanders now and then. One that dies never or always has a fault of its own: read one of its runs line by line before the game is changed.
**A bot sees what the screen shows.** One that sees all round won every night of a lighthouse game; one that saw only the picture lost as a person would, and showed that the numbers were wrong.
**Three stupid ones.** Beside the good bot play one that does nothing, one that does only the first thing, one that does only the second. A stupid one that wins shows what the good one hides: in a trial of Baldr blind roaring won every day, 261 coins of the 60 asked for, and every test was green (2026-12-29).

## 3. Many seeds

- 16 before a change, the same 16 after. One in six is chance.
- One process a seed, as many as the processor has threads less a few; the longest level first. `tools/many.mjs`.
- Print for each: how far, how long, deaths and what he carried, money earned and left, where he stood still. A page that can be read, not a mean.
- Two builds are compared on the same seeds; the same build on the same seed must give the same run, or something is not seeded.

## 4. The wanderer

A bot that plays to win walks the shortest way and never meets the holes. The wanderer is set down at hundreds of places a man can stand (each room, roof edge, shore, behind each house) and for half a minute runs, jumps, crouches, strikes and presses E as luck has it. An hour of game time a round at the least.

It looks for: outside the world; under the ground; held fast for seven seconds; no way back to where the game begins; an error; memory that grows.
**Before a place is called a trap** it is tried again in the same game: running and jumping in 24 directions, some seconds each. Then the trace of that run is read. Shooter's `tools/roam.mjs` does all this; copy its shape.

For menus and quests the same: press boards' buttons at random for a thousand presses, buy, sell, equip, throw away, take back; count that nothing is made of nothing and nothing is lost.

## 5. The stranger

A bot knows where things are; so do you. Give an agent the start command, the keys and nothing else (the brief: `communication/agents.md`, "A tester who has not seen it").
What it brings that no bot can: "I did not know what to do for four minutes", a key nobody told of, a sign pointing at what cannot be seen, a button named for one thing that does another. Once for each chapter, with a new agent each time: it is a stranger only once.
**Send it through every new thing as well, on the day it lands**: buy it, use it, look what the screen says then. In Zite World an elixir had its price, its picture, its effect and its test, and a right click on it in the bag did nothing: all tests called it by its name. The stranger found that and twenty more in half an hour (2026-12-30).

## 6. The odd cases

For each thing the player can do, a table: across, what can happen in its middle; down, the deeds.

| In its middle | Then look |
| --- | --- |
| struck, thrown, dead | is he free, is the "doing it now" flag off, is what was paid paid for something |
| fallen, in the water, on a moving thing | does it go on in the air |
| menu, map, talk, sleep, the window loses the keyboard | does the key still hold, does time stand |
| saved and loaded; another place; the game shut | what he carried, who was with him, half built things, the boat |
| the bag full | lies what was won at his feet, was nothing paid |
| the thing gone: felled, burnt, taken by another | what was on it, what pointed at it |

Each way to lose or die, once in each level, and its words read. Then the order: do a later thing first, a quest's deed before the quest is given, give the thing away and come to deliver it. Then **wrong hands**: every key while every board is open; two keys at once; a hold let go outside.
**A test that fails one time in three is not a flaky test until you know why**: print all it stood on in that moment, run it six times side by side, compare a bad run with a good one. Once it was the game (a click swallowed by a villager 29 m behind), once the test (it took whoever stood nearest, and he was only passing by).
Then **again and again**: in and out of cave, house, boat, board, load, up to 80 times; whole years; count nodes, memory and what lies about.

## 7. The save

- Everything he can have, build, change or be told of, once, in one game; save; open anew; compare all, thing by thing. What is not on the list of what is kept is lost: compare the list with what the game wrote.
- Save in every state of the table above.
- **A player's old save in the new version**: a copy, opened, played for a minute, saved, opened again. The file itself is only read.
- A save without a key, with an unknown key, cut in half, from a newer version: a plain word, no crash, the file left alone.

## 8. After a studio's or a helper's change

Its part, then the parts beside it, then the chapter in one go. A change to the ways or to what blocks: every level, every door. A change to sky, light or a shared shape: every level looked at.

## 9. The papers are tested too

A page of instructions (a guide, a skill, a starter's README, a brief) is a program run by a reader. Its writer cannot test it: he fills the gaps without seeing them. Each rehearsal so far has found some.

1. A new agent, an empty folder outside the game, **nothing but the page** and the wish a user would write ("make me a concept of ..."). Not told what is being tested, nor what you know is weak.
2. It does what the page says, as far as it goes, and writes down as it goes: where it had to guess, what it looked for and did not find, which command failed, what it read in vain, how long until something could be seen.
3. Mend the page, not the agent: no answers on the way. Then a **new** agent; the first one knows too much now.
4. Done when one comes through without a guess that mattered. Again after a larger change, and before Baldr or a game is handed to a new chat.

The brief to copy: `communication/agents.md`, 5.
