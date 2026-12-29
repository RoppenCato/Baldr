# The mistakes, sorted

Every game of Robin's has left its mistakes here, each with the rule that keeps the next one from it. Read what the work in hand needs, not all.

| File | Read it |
| --- | --- |
| `start.md` | before any game, before a long session alone: forty lines |
| `code-and-build.md` | code, saves, paying and getting, tools, the shell, git |
| `screen-and-input.md` | controls, signs over things, boards, words on the screen |
| `3d.md` | the eye, size, ground, near and far, light, shaders, bodies |
| `speed.md` | something is slow, uneven or heavy |
| `art-and-sound.md` | finding a look, taking in a delivery, sounds, things from outside |
| `world-and-levels.md` | ways through, traps, emptiness, secrets, quests, levels as data |
| `fighting-and-balance.md` | blows, foes in numbers, balance by bot |
| `testing.md` | how tests and the browser pane have lied |
| `online-and-phone.md` | links, publishing, phones, servers |
| `working-together.md` | Robin, the plan, the documents, several chats |
| `driving-and-real-towns.md` | only for driving, or a town made from a real map |

How a thing is done **well** stands in `craft/`; how to test in `testing/`; an engine's own traps in `engines/`. Here is what went wrong.

The games: **Survival** (Viking survival in 2D, browser), **Zite** and **Zite2** (board world and side-view fights on a phone), **FapleGlory** (side-scroller, browser), **MrDriver** (driving in real towns, phone and browser), **Drok** (from above, phone), **Shooter** (first person, browser), **Skargard** (Viking survival in 3D, Godot).

## Adding a mistake

When something has gone wrong twice, or cost more than an hour, or Robin had to find it:

1. **The file** by what the next one will be working on when he needs it, not by where the fault lay. Fits two: the one read first, and nothing in the other.
2. **Look whether the rule is there already.** Then make that line better, or add the game to it. No doubles.
3. **The form**, at the end of its section, two or three lines:
   `- **The rule, as something to do.** What happened, with the number that shows it (Game).`
   Robin's own words in quotation marks: ("...", Robin, date, Game). A rule nobody could follow tomorrow is no rule.
   A number says whose it is: **"felt by Robin" only when he has said so after playing**; else "mine", "measured" or "by the bot". Whole games stand here whose numbers he never judged (Zite2: none; Drok: almost none).
4. **Only what another game can meet.** What only yours can stays in its own `docs/lessons.md`.
5. **An engine's own trap** goes to its page in `engines/`; a number that felt right to its page in `craft/`.
6. **Nothing private**: no family, no home, no address, no account, nothing said in a voice report beyond the words about the game. This repo is public.
7. Does it belong among the forty in `start.md`? Then one goes out for it: that page never grows.

One line in `CHANGELOG.md` for the round. The skill `harvest` in every game's Game Developer goes through these steps.

The old list numbered 1 to 142 was sorted into these files on 2026-12-29; it stands in git's history as `lessons/common-mistakes.md`.
