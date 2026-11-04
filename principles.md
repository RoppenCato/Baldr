# The principles every game follows

Robin's are marked with his name and the date. The rest came from the two games and are marked by who learnt them. A
game may add its own in its brief; it does not drop these without Robin's word.

## Robin's (2026-11-04, the brief for this template)

1. **Automatic tests that catch errors.** From the first commit: the rules tested headless in Node, a check after every
   build (the parse and duplicate-name checks for plain scripts; the type check for TypeScript), a purity test that keeps
   the rules away from the screen, the clock and the network, and a scripted playthrough in the browser pane for what Node
   cannot see. Tests print numbers a person can read; a green run with a broken game is the mistake both games made.
2. **An ideas section.** `docs\idea-bank.md` holds every undecided idea and open question, with who asked and when.
   Undecided things never go into the brief; the brief holds only decisions.
3. **Chapters from the start**, even when there is only one. A chapter is a piece of the game that matters (move your
   character and fight, for instance), not a piece of story, and it ends in something playable. Finish one before
   spreading out; art may run one chapter ahead.
4. **A checklist per chapter**, broken into sub-items, each with who does it and what it needs from the studios. Every
   item goes Built, then Checked by Robin; a change to it re-opens it. There is always a list of what to do next, so
   "what's next" and "what should you do" have an answer at any time.
5. **A list the Game Developer can work through alone** (`docs\autonomous.md`) for long sessions while Robin is away:
   items that need no decision of his. The Game Developer asks the Art and Sound Directors for pieces as he goes,
   commits each finished item, and leaves a report of what was done, what was checked, and what waits for Robin.
6. **The studios decide how; Robin decides what and how it feels.** Robin keeps the design (the brief), the numbers he
   wants to feel, what is installed on his PC, and his credits. The Game Developer asks the Art and Sound Directors
   directly and takes their calls as made (Robin, 2026-11-01 in Zite).
7. **Big art gets three concepts; any song gets three versions.** A hero, a world map, a title screen, a main creature:
   three real, different stills at the judging size, numbered on one page, Robin picks. A theme, a zone, a boss, any
   song: three different pieces of about a minute each, Robin picks, then the pick is finished. Not for a random
   monster, a button or a single effect.
8. **The template improves with every game.** Questions missing, mistakes made, tools improved: back into
   `C:\dev\2D game template`, so the next game starts further along. Every game keeps a playtest book
   (`docs\playtests.md`: Robin's notes word for word, what was found, done, the rule) and its felt numbers, and at every
   chapter's close the Game Developer runs the skill `harvest`, which moves what the chapter taught into the template's
   lessons for that kind of game and proposes a starter when the bones are worth one (Robin, 2026-11-04, FapleGlory).

## Both games' (Miles, GD and Clive, GD, 2026-11-04)

9. **The game is a pure function where it can be.** `apply(state, action, rng) → { state, events }`, over a seeded
   random stream; the screen draws from events; intents go in ("move to 12"), never results ("I rolled a 6"). Solo play
   and co-op then share the code, and every rule is testable in a millisecond. (Zite's one idea; the Survival game's
   rules are plain data for the same reason: balancing is editing numbers.)
10. **Saves and data carry a version from day one**, with a migration from each version to the next, and a save that
    cannot be read gives nothing rather than a crash. A lost save is a lost playtest.
11. **Decisions are written down with the name and the date**, in the brief and in the docs, and never reopened without
    saying so. "Better to have something and change it later" (Robin, 2026-10-31): a studio delivers without waiting for
    a yes, marked as its own choice; Robin's choices are marked as his.
12. **Docs say what is true now.** `CLAUDE.md` is the direction, the rules of working and the map of what touches what;
    `docs\state\<system>.md` is read before a system is changed and updated after; nothing is appended as a dated
    paragraph under an old one; what is gone is removed, and the full history lives in git and `docs\log.md`. The
    Survival game's `CLAUDE.md` reached 253,000 characters before it was split; a new game starts split.
13. **Plain words, short sentences, no jargon.** Robin's own docs are the model. Code comments say why, not what.
14. **Show, don't describe.** Every delivery is a picture or a sound sent into the chat, with how to try it; Robin
    follows from his phone and cannot open a path. Anything that moves gets a page where it moves.
15. **Judge at the real size, in the real scene**, with the sound off while the AI tests (`?mute=1`). Robin's own device
    is the final judge; every build he can try is a link.
16. **Small files, light repo.** Budgets for art and sound are the Game Developer's to set and confirm; renders, raw
    model files and `node_modules` stay out of git; `archive\` keeps what is no longer used, nothing is deleted that
    might be needed again.
17. **One owner per file.** A studio never edits the game's folder; it delivers a whole folder into its `out\` with a
    note, and the game copies the folder whole. Two writers never share a file.
18. **Never touch Robin's own play.** His save is his; a save made in the AI's browser pane is not his; his page is never
    reloaded by the AI; the in-game log and save buttons are his to press.
19. **Robin's usage rule** (2026-11-01): when the weekly limit is at 90%, every session of a game switches to Opus.
    Self-contained pieces of code go to cloud sessions on his credits; the browser pane, pictures and his phone need the
    local session.
