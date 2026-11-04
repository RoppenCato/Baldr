# What the Survival game taught (Clive, GD, 2026-11-04)

The Survival game is Robin's Viking survival crafting game: 2.5D (a three-quarter camera on a 2D world), played in a
computer browser, at `C:\dev\SG\Game Developer`. It began on 2026-10-04 and has four sessions: the game, an Art Director,
a Sound Director and a Lore Director. The stack: Canvas 2D, plain JavaScript, no bundler, no framework; Blender models
rendered to sprite sheets; Sonic Pi for sound and music. Robin plays it from disk (`file://`) and online (GitHub Pages).

These are the lessons, numbered, one paragraph each, with the why. "(Robin, date)" marks his decisions; "mine" marks the
Game Developer's own choices. The long record is the game's `docs/notes-archive.md` and `CLAUDE.md`.

## What worked

1. **One repo, one page, no bundler.** The game is one HTML page stitched from templates and `src/*.js` by a small build
   script; the built pages are committed. A change is playable in seconds, from disk and from a local server, with nothing
   to install but one npm package for headless tests. The price is a 9,000-line script in one scope, which lesson 12 pays.

2. **Editors first, then the game** (Robin's rule). A new thing is tried in an editor or a test scene (the Combat Arena for
   fights and sounds, the Art Editor for set pieces on the game's ground, the Sea Editor for boats), with sliders over a
   spec of plain numbers and a "Use in the game" button that writes the numbers to browser storage. When Robin likes them he
   pastes the text and they become the defaults. Shared logic lives in `src/`, so the editor and the game run the same code.

3. **Rules as plain data.** Every number (a beast's speed, a weapon's damage, a recipe's cost, a tree's wood) lives in a
   table. Balancing is editing numbers, not rewriting code. Tests print the numbers, and Robin can read them.

4. **Studios as sessions with their own folders.** The Art, Sound and Lore Directors each have a folder with a `CLAUDE.md`,
   docs, tools and an `out/`. A studio never edits the game's files; it reads them, and delivers a drop into `out/<name>/`
   with a `HANDOFF.md`. The game copies the drop as a whole folder (its JSON carries boxes and anchors that a list of files
   loses) and commits it, so the game builds without the studios. Every session goes by a name and a tag (Clive, GD;
   Colin, AD; Derek, SD; Alistair, LD) and always writes the full form (Robin, 2026-10-22).

5. **Robin's playtest loop.** Robin plays and sends numbered notes. The Game Developer fixes them all, tests, and answers
   with one report: a table of what was said, what was done, and whether it was tried (and how). Then Robin gets a numbered
   list of what to check next time, in the order he will meet things. He answers with the numbers that fail and a line on
   each. Four rounds of this on chapter 0 found more than any bot run did.

6. **Chapters with checklists** (Robin, 2026-10-26 and 2026-10-30). A chapter is a stage of functionality, never announced
   in the game. Each has a checklist: every item is Built by the developer, then Checked by Robin. A change to a checked
   item moves it back to Built. Only a chapter with every item checked goes to the alpha branch. Two versions are published:
   dev on every push, alpha on purpose. This is the "what's next" list the game always has.

7. **Logs inside the game.** Every error a page throws goes to an error log; every second of play writes a line to a frame
   log (fps, the worst frame, what the frame spent its time on, the memory of decoded sheets); a frame over 50 ms writes a
   SPIKE line with the game's state. An Admin board (Escape) downloads both, and "Download my settings" dumps every tuning
   the browser keeps, so a number that lives only in Robin's browser can be made the game's own. Robin puts the files in the
   project folder and the developer reads them. Without this, "it got laggy" is a guess.

8. **Tests that print, not assert.** The tests in `tests/` run in Node, print labelled values and exit 0 unless something
   throws; a line marked `!!` is a fault. A random test replays from a seed. Reading the numbers against their labels is
   the review. Before judging an engine change, the same seeds run on the committed code and on the change.

9. **Scripted playthroughs in the browser pane.** A drive script takes over `requestAnimationFrame` so the page animates
   while hidden, and a play script walks the whole of chapter 0 a step a call (walk here, chop, shoot, talk, sleep, sail).
   It found the bugs a bot in Node cannot: what the player sees, prompts that shadow each other, a body that vanished when
   a beast died off screen.

10. **A state file per system, and a map of what touches what.** `docs/state/<system>.md` says how a system stands now;
    it is read before a change and updated after. `CLAUDE.md` has a section "how the game fits together" listing which gate
    lives where and what a change reaches (Robin, 2026-10-27: "so that when you change something at one place, it doesn't
    break on another place"). It cut the half-day hunts for a flag set in three places.

11. **A Lore Director for the words** (Robin, 2026-10-16). Names, people, what folk believe and every spoken line come from
    a fourth session as data keyed by id, with a status (canon, in-game, proposed) that the build enforces, so a proposal
    never reaches the game by accident. The game decides what is true; the lore says what people believe. The words got
    much better than a developer's placeholders, and the developer stopped writing dialogue. See
    `communication/lore-director.md`.

## What went wrong, and the rule that came of it

12. **One scope, two functions with one name.** A page's script is one long scope; a second `function x` silently wins over
    the first wherever it is called. It happened three times (`menOf`, `bodyNear`, `storeAdd`): a prompt gone for a day, a
    job that gave nothing into the chests. A `//` comment in the middle of a long line swallowed the rest of the line for a
    day too. The rule: after every build run a parse check (`new Function` over each page's scripts) and a duplicate-name
    check; comments at the end of a line only, or `/* */`. Both tools are in the browser starter.

13. **A build placeholder named in a comment.** The build fills every mention of `__SPRITES__`, comments included; two
    comments pasted a 1.6 MB table into the game three times and into three editors twice (7.9 MB of pages). The rule:
    never write a placeholder's name in a comment, and let the build print a warning when a big one appears twice.

14. **Pictures from disk taint the canvas.** When Robin plays from `file://`, a canvas that has drawn a picture from disk
    cannot be read back (`getImageData` throws). A seasonal grading of every tree read pixels, the frame died before the
    hero was drawn, and Robin saw only the ground. The rule: one guarded function for every pixel read, with a fallback,
    and try anything new on a `file://` page before calling it done. The local server never shows this.

15. **Canvas performance traps.** Reading the canvas back in the loop drops the browser to software drawing for good. A
    pattern made from a picture flushes everything drawn so far (6 ms a fill; make it from a canvas copy). A `filter` on
    the canvas costs a pass of the whole canvas each fill (the windows' light pools took Robin to 40 fps indoors; blur once
    into a kept picture). Live grass as geometry cost a third of the frame (baked tufts fixed it). The autosave's ground
    diff cost 120 ms every ten seconds (keep it until the ground changes). Measure a change in alternation with a
    near-empty frame, because the pane shares the graphics card with everything else.

16. **Sheet weight, not render time, is the cost of rendered characters.** The hero's eighteen clips in eight facings were
    22 MB of PNG and 1.5 GB decoded; the browser crawled. The rules: budgets per model (a beast 50 MB decoded, the hero
    350), lazy loading by clip, warm a clip before it is shown or the figure vanishes while it loads, four facings for small
    things, fewer idle frames, trimmed boxes.

17. **"The trees look pasted on like stickers"** (Robin, 2026-10-21). Rendered set pieces on a painted ground read as
    cut-outs. The cure was three things, now the rule for every set piece: a thinner outer line on set pieces than on
    figures, a cast shadow drawn by the game under every piece (full by day, longer and bluer at dusk, gone at night when
    the fires' shadows take over), and ground contact (a dark halo and the meadow's own grass blades over the foot, on grass
    only). The AD's board that showed the options is the model for how a look is decided.

18. **Layered synth sounds lost to plain recordings nearly every time.** The studio's first hits, built in Sonic Pi from
    layers, were "a bump"; Robin wanted "a sharp fleshy slap". The rules: start from a reference Robin likes; lead with a
    recording and layer only to fix it; deliver three or four candidates (a, b, v) and let Robin pick by ear in a board;
    neither the studio nor the game can hear. The game aligns a hit's loudest moment to the contact frame. Test pages open
    with `?mute=1`, because Robin hears the pane and cannot silence it.

19. **Guidance was argued four times.** Robin's rule is subtle guidance: the game states no goals and explains nothing; no
    journal, no checklists, no labels; prompts, people speaking in their own voice, and how things look. After four
    playtests one exception was allowed: a small `!` or `?` over a person for a quest to get or hand in, and on the maps.
    The questionnaire should settle this before the first prompt is written.

20. **A whole setting was thrown away** (2026-10-04). The game had another setting first; nothing of it remains. The engine
    survived, the content did not. Decide the setting, the tone and the look before any asset, and write "nothing of the old
    comes back" where the AI reads it, or it drifts back.

21. **Too much before the basics.** Raids, ships, runes, a hird and a second biome were built before the first island was
    ever played through. Robin's rules of 2026-10-20 and 2026-10-30: one chapter at a time, the basics done before new
    things, what belongs to a later chapter is moved there and not worked on now, one engine and one set of numbers
    throughout. Keep an idea bank for the rest.

22. **Saves broke quietly.** Every change to what is saved needs a once-migration flagged in the save, run at load; a
    layout key drops a save made under another world layout rather than loading it wrong. Older saves are Robin's playtests:
    losing one costs a day of his time.

23. **The browser pane is not a player.** A hidden pane stops animating; sheets load lazily so people are blank for a
    second; a tool call into the page must stay under about 45 seconds; a result too big lands in a file. Judge light and
    painted ground at Robin's real size (1200 by 750 at 3 pixels a unit on a 34-inch screen), not at the pane's 800 by 500.

24. **Standing rules Robin had to repeat** (so write them down on day one): commit and push finished work without asking
    ("stop asking me all the time"); several things to do means do them all, test, and send one report; mark his decisions
    as his and the AI's as its own; "better to have something and change it later" (Robin, 2026-10-31) for lore and studio
    choices; never sign in anywhere, accept terms or change account settings for him.

## What I would do from day one

25. The parse check and the duplicate-name check in the first commit, run by the test script.
26. The error log, the frame log and the Admin board in the first playable build, before any content.
27. Chapters and their checklists before the first feature, with the "Built, then Checked" rule and the dev and alpha
    versions published from the first playable build.
28. The three studios' `CLAUDE.md` files with names, the drop rule, the "never edit the game's files" rule and the
    "three options for anything big" rule, on the day the project starts.
29. The setting, tone, look and guidance style settled by the questionnaire before the first asset, with "nothing of an
    earlier setting comes back" written down if the setting ever changes.
30. Sheet budgets and lazy loading in the sheet loader from the first model; a `file://` test before any pixel read.
31. A reference-first sound rule and a sound board page from the first sound.
32. The drive script and a scripted playthrough from the first screen the player sees.
33. A docs/state file for each system the moment it has a second part, and the "what touches what" map in `CLAUDE.md`.
34. The playtest report table and the numbered check list as templates, so each round costs minutes to prepare.
