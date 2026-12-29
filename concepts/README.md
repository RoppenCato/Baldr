# The quick concept: something to play within the hour

For "try an idea", "show me how it could play", or three ideas at once. A concept answers one question: **is this fun, and does it look like something one wants to go into?**
It is not a small version of the whole game.

## The way

1. **One sentence**: he (who) does (the one thing) in (where), and it is fun because (why). Cannot be said? Ask that, in plain words, and nothing else. All other choices are yours, marked "mine".
2. **Read the idea's page in `genres/`** (its heart, its smallest loop), and nothing more.
3. **Take the nearest starter:**

| The idea | Starter | First picture after |
| --- | --- | --- |
| a figure in a 3D world, to be tried on a phone or sent as a link | `web-3d` | minutes |
| a figure in a 3D world, on his computer, where the picture and the handling matter most | `godot-3d` | minutes |
| driving | `driving-3d` | minutes |
| 2D, small: catch or tap, a board or pairs, walk round seen from above, jump, a small car | `small-2d` | minutes |
| running, jumping and fighting seen from the side | `side-scroller` | minutes |
| cards, dice, long play with the thumb, to be installed on a phone | `phone-pwa` | under an hour |
| a wide painted world seen from above, on a computer | `browser-2.5d` | under an hour |

4. **Write the idea as a file** (the examples in `concepts/examples/`), then:
```
node C:\dev\Baldr\tools\concept.mjs --spec idea.json --folder "C:\dev\concepts\the-idea" [--port 5190]
```
   The folder may hold your notes and the idea's file, but no game yet. It copies the starter, turns the file into its rows of data, gives the folder a short `CLAUDE.md`, and says how to run it.
5. **Look at it at full size.** Mend what looks worst first. Usually that is the light, then the ground, then the figure (`craft/light.md`, `craft/look-of-the-world.md`).
6. **Spend the hour on the one thing** the sentence names: its handling, its answer (a sound, a push, a flash, a number), its small goal ("ten of them before the sun goes down"), and a reason to do it again.
7. **Run it by script**: it starts, the one thing works, no fault for a few minutes of random play (`testing/README.md`).
8. **Show it**: a picture in the chat, how to start it, which keys. Then a link if he is not at home (`platforms/online.md`; his to ask for).
   Say what is stand-in, what was not felt by anybody, and the two things you would do next.

## What a concept leaves out, and what it never leaves out

| Leave out | Never leave out |
| --- | --- |
| menus, saves, settings, a story, more than one place | the handling of the one thing |
| balance beyond "neither trivial nor hopeless" | a sound for it, and one for the place |
| art of its own: stand-ins from `library/`, in the idea's colours | a light and a colour key of its own: it must not look like the starter |
| studios, chapters, checklists | a way to win or a score, and a way to begin again with one key |

## Several at once

Three ideas, or three ways to play one idea: one agent each, all started in one message (`communication/agents.md` has the brief to copy). Each gets a folder and a port of its own, the same hour, and the same three pictures to
bring back: the first sight, the one thing being done, the moment of winning. You look at all of them yourself, then show them side by side with one line each: what is good, what is not, which you would take.
Make them truly different: another view, another verb, another mood; not three colours of one idea.

All concepts on one page, each with a Play button: `node C:\dev\Baldr\tools\shelf.mjs` (`--lan` for a phone on the home network).

**When the way of playing is itself the question** (tap to fight or a stick, from above or from the side), the concepts are the ways: the smallest version of each on one link, and he picks after playing, not from words (Zite2).

## When he likes one

`node C:\dev\Baldr\tools\new-game.mjs --from "C:\dev\concepts\the-idea" --game "The Name" --folder "C:\dev\The Name" ...` makes the full game of it, with its studios and plan (`GUIDE.md`, B). What he said about the concept is the first entry
in `docs/playtests.md`. The ones he did not take stay in `C:\dev\concepts\`: an idea often comes back.
