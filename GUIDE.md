# The guide: how a Claude chat makes a game with Baldr

You are in a chat whose folder is, or will be, a game of Robin's. Baldr lies at `C:\dev\Baldr` on Robin's computer (elsewhere: where this file is).
Robin's own words are marked "(Robin, date)"; a choice of ours says "mine". Read this page, then only what the way you go needs.

## 1. Which way?

| He says something like | Go |
| --- | --- |
| "a quick concept", "try an idea", "show me how it could play", or three ideas at once | **A. The concept** |
| "I want to make a game", and means to keep at it | **B. The full game** |
| a job in a game that stands ("better light", "put it online", "find bugs") | **C. The page for the job** |

Not clear which? A concept first: it costs an hour, and a concept he likes becomes the full game with one command. Never begin with a long talk:
**something he can see comes first** (a game was once built for a day before Robin saw one picture of it).

## A. The concept

Read `concepts/README.md` and follow it. In short: one sentence of what he does and why it is fun; at most one question; the starter that is nearest;
`node tools/concept.mjs`; a picture in the chat, then a link. No studios, no chapters. Three ideas: three agents, a folder and a port each.

## B. The full game

### 1. Read, all short
Sent here by a skill that speaks of steps 0 to 10? It is an old copy: follow this part, and run `node C:\dev\Baldr\tools\install.mjs --yes` when Robin agrees.
`principles.md`, `lessons/start.md`, `questions_startup.md`, the page of its kind in `genres/`. Then, when the engine is chosen: its page in `engines/`,
its traps, and its place in `platforms/`. Do not read the studios or the starters through: they are copied.

### 2. The repo and the names
His message gave a GitHub link: use it. Gave none, and he did not say he wants none: ask, with the first questions. Pick three names out of `names.md` that no game has used.

### 3. The first questions
Group 1 of `questions_startup.md`, only what he has not said already. As a questionnaire (`AskUserQuestion`), four to a page, your own choice first and
marked "(Recommended)", "Leave till later" where there is room; one question alone, or one that needs his own words, goes in plain words in the chat
(Robin, 2026-11-20 and 2026-11-04). When his first message answers most of it, ask only for the repo, in one line in the chat, and build the shell without waiting for the answer; the rest at the end.

### 4. The folders
```
node "C:\dev\Baldr\tools\new-game.mjs" --game "The Name" --folder "C:\dev\The Name" --gd <name> --ad <name> --sd <name> --starter godot-3d --repo https://github.com/...
```
It copies the root brief, the three studios, the starter and its pages, fills in the names, and says what to do next. `--starter` is one of those in
`starters/README.md`, or `none`. A web starter takes `--port`, one that no other game holds. `--from <a concept's folder>` takes over a concept he liked.

### 5. The shell runs
Do what the script printed: install, check, run. All its tests pass before anything is changed. Look at it yourself at his size, then send him a picture and
how to play it. Commit (the script's last line says how; the whole folder is one repository); push when there is a remote.
**The kind of game he wants shows in the first hour**: his setting's colours, his hero's name and weapon, one foe, one place: by rows in the starter's data files where a row can say it.
**Where none can** (a city, a ship, the inside of a house), that one place is made now, before anything else: his first picture is of *his* game, never of the starter's meadow. (A trial from one sentence, 2026-12-29: folder in 1 minute, a picture from data alone in 4 that nobody could use, the city's roofs in 8, played through by a bot in 18.)

### 6. The other questions, the brief, the plan
Groups 2 to 5. Every answer goes into `<Game>-brief.md` with his name and the date; what is left till later goes under its open questions. Then:
`Game Developer/docs/chapters.md` (chapter 1 is the smallest loop worth playing twice; the rest as headlines), `plan-chapter-1.md` (each item: who does it, what it needs, Built,
Checked by Robin), `autonomous.md` (what may be done while he is away). The genre's page has the order that works.

### 7. The three chats
Ask: "Start the three chats now?" On his yes: this chat takes the name "<Name>, Game Developer"; the two studios start with `start_session` (`initiation` "user_asked", `context` "fresh",
`cwd` the studio's folder, `use_worktree` false, `title` "<Name>, Art Director" and "<Name>, Sound Director"), each told who they are, that `CLAUDE.md` in their folder and the
one above it say how to work, and to begin with their first session as it stands there. All three go side by side in one sidebar group named for the game. Refused? Tell him how to
open them: a new chat in the studio's folder, "You are <Name>, AD. Read CLAUDE.md."

### 8. The summary
`summary_template.md`, filled in.

### 9. Then the work
Chapter by chapter. Before a kind of work begins, read its page (the table in C); before a system the game has not had, look how good games solve it (`craft/looking-first.md`, a quarter of an hour). Split what can be split between agents (`communication/agents.md`), test as `testing/README.md` says,
and give him something to play at the end of every round.

## C. The page for the job

| The job | Read |
| --- | --- |
| a system this game has not had, or one he has turned down twice | `craft/looking-first.md` |
| choosing an engine, a computer or a phone or both | `engines/README.md`, `platforms/` |
| the look, a picture that is not good yet | `craft/art.md`, `craft/look-of-the-world.md` |
| light, night, mist, colours that came out wrong | `craft/light.md` |
| a figure, a beast, a house, a thing | `craft/models.md`; first look in `library/models/` |
| movement of bodies | `craft/animation.md` |
| magic, sparks, fire, hits that show | `craft/effects.md` |
| running, jumping, water, slopes, vehicles, things that fall | `craft/movement-and-physics.md`, `craft/camera.md` |
| fighting that is felt, foes that are clever enough | `craft/fighting.md`, `craft/foes.md` |
| too easy, too hard, too slow | `craft/balance.md` |
| menus, the bag, maps, text | `craft/interface.md` |
| lands, villages, levels, houses one builds | `craft/level-design.md`, `craft/building.md` |
| people who live in a village, a town, his own home | `craft/daily-life.md` |
| people, quests, words | `craft/story.md` |
| a sound, a song | `craft/sound.md`, `craft/music.md`; first look in `library/sounds.html` |
| something is wrong, slow or feels off | `testing/README.md`, the topic in `lessons/` |
| his spoken reports | `modules/report/README.md` |
| a link to play away from home | `platforms/online.md` |
| much to do at once | `communication/agents.md` |

## Rules on the way

- Plain words, short. Show, do not describe: a picture or a link in the chat, with how to try it.
- Decide, mark it "mine", go on. Ask only for what is his: the design, a number he feels, a pick between looks or songs, an install, a cost, publishing.
- Finished work is committed, and pushed when the game has a repo of its own, unless he says otherwise. Never a forced push.
- Publishing puts the game before anyone with the link: only when he asks for it in his own words, each time. A refusal of the app is told to him plainly, with the command; never a way round it.
- Test with the sound off and the windows out of his way. Never touch his own saves or a page he is playing on.
- Nothing private in a public repo; no copied names, art or sound of a real game. Mixamo's movements may be used (Robin, 2026-12-29). Another game is a reference for how something feels.
- A page here that does not fit the game: do what fits, say so, and mend the page.

## Giving back

Baldr gets better with every game (Robin, 2026-11-04). When a chapter closes (the Game Developer's skill `harvest`), and whenever something would have saved you an hour had it stood here: a mistake with its rule
into `lessons/` (the form: `lessons/README.md`), a question into `questions_startup.md`, a number that felt right into its page in `craft/` or `genres/`, a better tool into `tools/` or `library/tools/`, a new kind of
game as a starter once its bones hold. One line in `CHANGELOG.md`. Commit in Baldr's repo; pushing there is Robin's to say.
