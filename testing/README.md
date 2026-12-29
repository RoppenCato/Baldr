# Finding the faults without a human

The rule: **the game plays itself from the first day, and somebody who did not make it looks at what came out.** What a script cannot tell is said plainly: how it feels, how it sounds, whether it is fun. That is Robin's.

| Page | When |
| --- | --- |
| this one | what to test with, and before anything is shown |
| `testing/playing.md` | writing the bot, the wanderer, the stranger, the odd cases, the save |
| `testing/looking.md` | pictures, movement, frame time |
| `testing/faults.md` | writing faults down, closing them, Robin's notes and spoken reports |
| `lessons/testing.md` | how tests have lied to us |

## The ladder: cheap first

Each step finds what the one before cannot. Run 1 to 3 after every change, 4 and 5 after every feature, the rest before a chapter is called built.

1. **Does everything parse?** Seconds. Every script read once, names used twice, data files read.
2. **The rules, without a picture.** Milliseconds each. A step function with a seed, given keys, looked at after. The purity test keeps it so: no screen, clock or unseeded chance in the rules.
3. **Does it start, and does every level load?** A build is not a start. A new game, each level or water once, the menus once, no error in the log.
4. **The bot with real keys**: a part of the game each, begun at a place made for it.
5. **A look**: pictures from the player's own eye at his size, by one who did not make them.
6. **From start to end in one go**, by the bot, then the same from the saves of each part.
7. **Many seeds**: 16 or more for anything with chance in it.
8. **The wanderer**: an hour of game time of running, jumping and pressing at random, from hundreds of places.
9. **The odd cases**: broken off, full, in the wrong order, saved at the worst moment, eighty times over.
10. **The stranger**: an agent that has read nothing plays by what the screen says.
11. **Frame time**, at his size, with the card free.
12. **Robin.** Everything before is there so that his hour goes to what only he can tell.

## What kind of fault, which test finds it, where to look

"In Skargard", "in Shooter": Robin's own games, on his computer; look, do not change (`C:\dev\SG 3D\game\tests\`, `C:\dev\Shooter\Game Developer\`).

| The fault | What finds it | Example |
| --- | --- | --- |
| a typing error, a name used twice | parse, duplicate names | `starters/browser-2.5d/tools/parsecheck.js`, `dupcheck.js`; `starters/godot-3d/tools/check.sh` |
| the rules hang on the screen or the clock | the purity test | `starters/phone-pwa/rules/test/purity.test.ts`, `starters/driving-3d/test/purity.test.js` |
| a number that is wrong, a rule that does not hold | a rule test with a seed | `starters/driving-3d/test/car.test.js`, `starters/phone-pwa/rules/test/game.test.ts` |
| stuck in a wall, through a wall | drive into it, and begin inside it | `starters/driving-3d/test/walls.test.js`, `hits.test.js` |
| data that is missing or points nowhere | every row has what its kind must have | `starters/driving-3d/test/towns.test.js`; `places.test.js` |
| a door, a stair, a gap nobody can pass | a way from the start to everything; a walk through each door both ways | Shooter `test/level.test.js` |
| a lock that can be walked round | shut one, open the rest, reach both sides | Shooter `test/locks.test.js` |
| a hole, a trap, a fall out of the world | the wanderer | Shooter `tools/roam.mjs` |
| too hard, too easy, one weapon best at all | the bot over many seeds; all weapons in one table | Shooter `tools/bot-many.mjs`, `tools/guns.mjs`; `studios/Game Developer/tools/many.mjs` |
| long stretches with nothing | walk the way and count | Shooter `tools/walk.mjs` |
| a quest that cannot go on | the chapter played by its own prompts | Skargard `play0.gd`, `play1.gd`, `play2.gd` |
| the player does not know what to do | the stranger | Skargard `wayne2.gd`; the brief in `communication/agents.md` |
| lost by a save | everything compared after a load; a player's old save in the new version | Skargard `saved.gd`, `any_save.gd` |
| broken off, wrong order, full bag | the odd cases | Skargard `qa_odd.gd`, `qa_chain.gd` |
| grows slower by the hour | in and out eighty times, memory and nodes counted | Skargard `qa_round.gd` |
| hangs in the air, stands in another thing | each foot measured against the ground; pictures | Skargard `footing.gd` |
| leaps into another shape, appears at a ring | the change from frame to frame counted | Skargard `tools/pops.sh`, `grass.gd` |
| the eye in a wall, a leap as it turns | the eye turned round at houses, trees, corners | Skargard `eye_moves.gd`, `spin.gd` |
| a style that lays one board over another | the style sheet read as text; every board opened and pressed | `starters/driving-3d/test/css.test.js` |
| a button that does nothing | a real press at its place on the screen | `starters/driving-3d/tools/dev/headless.mjs` |
| a sound that is missing, too loud, not the right one | the names and loudness of all that plays, in silence | Skargard `studios/sound/tools/heard.sh` |
| slow, uneven | real frames at his size; what the picture costs by name | `starters/driving-3d/tools/dev/headless.mjs`, `weigh.mjs`, `test/budget.test.js` |
| a page of instructions with a gap | a fresh agent with nothing but the page | `testing/playing.md`, 9 |
| the wrong version, an old script | the page says its version; look on the second load | `platforms/online.md` |

## A test worth having

- **It says what it looked at**: "214 doors walked, 0 faults", never only "ok". Zero looked at is a fault.
- **It has been seen to fail** once: on the old version, or with the fault put in.
- **It counts every script error, however the rest goes**, and says when it did not come to its end.
- **A mark for a fault** (`!!`) that is searched for in the whole output, with what, where and how to get there.
- **A seed** in its first line, so that the same run can be had again.
- **It ends by itself** within its time, stops all it started, and touches no save of his.
- **A fault that got through becomes a test**, the same day.

Many at once: `node tools/many.mjs --n 16 -- node tools/bot.mjs level-1 --seed {n}` or a list of tests, one a line (`--list`). A run that says nothing, stops halfway or takes too long counts as a fault. It comes with every game.

## Before anything is shown to Robin

**The least, for a concept**
- [ ] It starts from what he will press: the link or the file, on the machine he will use. The link has been asked for an answer this very turn.
- [ ] Two minutes played by hand or by real keys: move, jump, strike, be hit, die, begin again. No error in the log.
- [ ] A picture at his size, looked at. The text can be read.
- [ ] The message says how to play it and what is not done.

**For a build of a full game, also**
- [ ] The short check and all rule tests are green, and their last lines have been read.
- [ ] The bot has played the new part, and the whole chapter once in one go since the last change to it.
- [ ] A save from the version he has now, copied, opens in the new one; nothing is gone.
- [ ] Each new thing was tried once with the hands' keys, seen in every place its kind stands, and tried broken off in its middle.
- [ ] The new part was looked at by one who did not make it: by day and by night, at 3440 by 1440 and at 1920 by 1080; a phone at 412 by 915.
- [ ] Frame time beside the last version's, in the heaviest place.
- [ ] His own notes from last time have each an answer: done, not yet, or a question.
- [ ] What nobody has seen, heard or felt is said in the message, in one short list he can go through.
- [ ] Nothing of ours still runs on his computer.
