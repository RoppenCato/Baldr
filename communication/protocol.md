# How the studios work together

The rules every studio reads each session stand in the game's root `CLAUDE.md` (from `root/CLAUDE.md`): names, who owns what, how Robin is worked with, three ideas for big work. This page is the rest: how a request, a drop and an answer go, in the cases where it went wrong before.
Helpers inside a studio: `communication/agents.md`. The forms: `communication/request-templates.md` (in a game: `Game Developer/docs/requests.md`).

**Which studios?** A full game has three chats: Game Developer, Art Director, Sound Director. A concept has none. A small game can begin with the Game Developer alone and open the others when the first look or song is wanted. A Lore Director: `communication/lore-director.md`.

## A request

- One thing a request, in the form, by `SendMessage`; the chapter's order decides what comes first. The studios ask the Game Developer and each other the same way.
- It says what is decided (Robin's words, dated) and what is the studio's to choose. Nothing chosen for them that is not decided.
- **It says who lays a place out.** Usual: the Art Director lays out what is seen and gives it as data; the rules read their places from it.
- It is answered with work. "This instead", with a reason, is an answer. A question goes to Robin only when nobody else can answer, in the studio's own chat, with a picture or a sound; the Game Developer is told that it waits.
- **Nobody waits.** A stand-in goes in at once and is marked; the drop replaces it.

## A drop

1. A whole folder, `out/<name>/`: the files, their data (origins, delays, boxes, gains, loop points), a before and after picture or an MP3, `NOTES.md` in the form. Sources a sheet was packed from lie in a folder of their own (`frames/`) and stay behind.
2. Committed by the studio, by its paths. The message names the commit; **the Game Developer takes that commit, not what lies on the disk** (`git archive <commit> "<folder>" | tar -x -C <where>`), because the studio is already at the next thing.
3. Each promise in the notes is tried once in the running game. For a dressed place, the two lists ("drawn and not solid", "solid and not drawn") are settled the same day. A drop that touches sky or light: every level is opened.
4. Then: into the game, commit, `docs/state/art.md` or `sound.md` brought up to date, a word back to the studio: what was taken, what not and why, and one picture of it in the game.
5. The studio shows it to Robin in its own chat with how to see or hear it. His verdict, when it comes, is written with the date where the thing's numbers stand. What he turns down goes to `out/_archive/`, with its source.

**Before anyone says "missing"**: look in `out/` and in `git log`. A message can fail to arrive.

## Changes across a border

- A studio does not edit the game's files. A small slip there: a message with file and line. A larger one: a patch against the repo's root, taken in with `git apply --directory="<folder>"`, and `git status` read after it.
- A studio's change to a rule (what blocks, what breaks) is played through by the bot on every level before it is committed.
- A look Robin picked, a fix with a lesson: to every branch and every place that draws the same thing.

## Budgets

The Game Developer sets them in `docs/art-demands.md` and `docs/sound-demands.md` from the weakest device, and builds what they need (loading by place, letting go) the same week. Memory in use counts, not the size of files. Within a twentieth of a budget the next feature waits.

## Two chats that work on code

A worktree each and `tools/team.sh` (`communication/agents.md`, 4). Done means: looked at or measured, committed, landed, then a message: what is new, what to look at, what was not verified.

## When Robin is away

The Game Developer works through `docs/autonomous.md` and leaves the morning report; the studios answer and deliver. What needs him waits in one list, numbered, with a recommendation for each. Nothing waits that does not need him.
