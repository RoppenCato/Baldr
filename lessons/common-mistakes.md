# The common mistakes, each with its rule

From the Survival game (Clive, GD) and Zite (Miles, GD), 2026-11-04. The mistake first, then the rule it left. A new
game adds its own at the bottom, with the game and the date. Read before the setup and before any long session alone.

## Code and build

1. A second function with a name already used in the same scope wins silently; three real bugs in the Survival game.
   Rule: a duplicate-name check after every build (the browser starter's `tools\dupcheck.js`); TypeScript strict for
   the phone starter.
2. A `//` comment in the middle of a long line swallows the rest of the line. Rule: comments at the end of a line or
   `/* */`; the check reports it.
3. A build placeholder's name written in a comment got filled too (1.6 MB pasted three times). Rule: never name a
   placeholder in a comment; the build warns on a big one twice.
4. Shell quoting broke edits; one command tripped a safety check without cause. Rule: edits as small node scripts with
   a CRLF-aware replace that throws when the old text is missing or doubled.
5. Tests run from a subfolder gave ENOENT on fixtures. Rule: run tests and tools from the project root.
6. A change to what is saved with no migration; a save loaded under another world layout. Rule: a version with
   once-migrations and a layout key; a save that cannot be read gives nothing, never a crash; a lost save is a lost
   playtest.
7. A gate set in three places, found after half a day. Rule: a "what touches what" map in `CLAUDE.md` and a state file
   per system, read before and updated after a change.
8. A whole `CLAUDE.md` of 253,000 characters. Rule: `CLAUDE.md` is the direction and the rules; `docs\state\<system>.md`
   is each system; no dated paragraphs appended; what is gone is removed.
9. Two keys for one thing (a land's id and its name) left a land silent for days. Rule: one key, and a test that every
   creature, place and item has what it should (a voice, a picture, a price).

## The screen and the device

10. Reading pixels from a canvas that drew a picture from disk throws on `file://` (the whole frame died). Rule: one
    guarded pixel-read function with a fallback; try new things on a `file://` page when Robin plays from disk.
11. `filter`, `getImageData` or an image pattern on the game canvas in a frame drops the frame rate for good or by
    half. Rule: blur once into a kept picture; never read the canvas back in the loop; patterns from a canvas copy.
12. Sprite sheets loaded whole: 1.5 GB decoded for one hero. Rule: lazy by clip, warm a clip before it is shown, a
    decoded budget per model, four facings for small things, every frame trimmed.
13. Judging light and painted ground at the pane's small canvas. Rule: resize to the player's real size, capture, crop
    at full size; a hidden pane does not render, so show it first.
14. A hidden browser pane stops animating; scripted tests drift. Rule: a drive mode (`?drive=1` and `Loop.step` in the
    browser starter; Phaser's step through `window.dev` in the phone starter).
15. A tool call into the page over about 45 seconds, or a result too big for the tool. Rule: short steps; big results
    to a file and read from there.
16. Testing a page with sound on in the AI's browser pane: Robin hears it and cannot silence it. Rule: `?mute=1` on
    every page the AI opens.
17. Reloading the game page in the pane to swap a save. Rule: Robin's save is his; never reload his page; a pane save
    is not his; the in-game log and save buttons are his to press.
18. Judging a performance change by its fps alone. Rule: measure in alternation with a near-empty frame (the Admin
    board's frame skip); the pane shares the graphics card.
19. A number tuned in an editor living only in Robin's browser. Rule: "Download my settings" on the Admin board; make
    it the default in the file.
20. Text overflowed a phone's message box. Rule: a character budget per box, checked at phone size with the real font.
21. The server restarted while Robin played ("Cant start the game"). Rule: back up the database, restart when he is
    not mid-session or say so, and let the client reconnect on `visibilitychange` and `pageshow`.
22. The service worker served the old build after a deploy. Rule: check the live bundle's hash against `dist`;
    `registration.update()` then reload; Robin runs a deploy the AI is refused.

## Art and sound

23. Rendered pieces on a painted ground look like stickers. Rule: a thinner outer line on set pieces than on figures, a
    cast shadow, ground contact.
24. The art direction scrapped after a week of written review rounds. Rule: one still first, agreed on a picture at the
    judging size; concepts as two or three real, different stills; when Robin loves one thing, measure why.
25. Code-painted figures read as dolls; AI-made sheets flicker. Rule: a paper doll from one approved painting, or a
    skeleton with slots and parts on pivots, so every frame is the same character and equipment shows.
26. Layered synth hits lost to plain recordings nearly every time. Rule: a reference Robin likes first, lead with a
    recording, three candidates, Robin picks by ear.
27. A drop copied as a list of files. Rule: the whole folder; the JSON's boxes and anchors move with the pictures.
28. The look restarted because other games' pictures were taken as the reference. Rule: study how others solve a
    problem, never take an asset; Robin's own words and pictures are the reference.

## Design and the work

29. Building later chapters before the first was ever played through. Rule: chapters with checklists, the basics
    first, an idea bank for the rest.
30. A whole setting thrown away (2026-10-04). Rule: setting, tone, look and guidance settled by the questionnaire before
    the first asset; write "nothing of the old comes back" if it changes.
31. The developer writing the people's lines as placeholders that stayed. Rule: lines marked as placeholders with an id;
    a Lore Director only if the story grows (Robin, 2026-11-04).
32. The guidance style argued four times. Rule: a questionnaire answer, written in the brief with the date.
33. Asking Robin's permission at every step ("stop asking me all the time"). Rule: commit and push finished work;
    several things to do means all of them, tested, one report; ask only when a decision is his.
34. "More" answered with "new". Rule: when Robin asks for more of a thing, keep what he likes; name any redesign as a
    choice before making it.
35. A phone screen with every item on it (the shops). Rule: a few things per screen; rotate, don't list.
36. The sims blamed the game for the bots' faults. Rule: when the sims show a wall, check the bot before the game; log
    the deaths with what the bot carried.
37. A reward paid only on luck (a guard that gave mana only when hit). Rule: a choice's reward is for choosing it; the
    guide says what each choice gives, with the real numbers.
38. A creature reused as two things (a land's gate boss as its world boss). Rule: each thing its own.
39. The tests all green while the game was broken. Rule: tests print labelled numbers that a person reads; a scripted
    playthrough in the pane finds what Node cannot; Robin's numbered playtest notes are the real test.
40. A fault reported with no picture and no link. Rule: ask which link and what he sees; test the dev link and the
    live site before changing anything.

## Added by later games

41. FapleGlory, 2026-11-04: the page driven with held keys (`Input.key(code, true)`, then a wait) moved the hero nine
    units in a second and a half: the pane's window blurs when a tool call runs, and the page drops every held key on
    blur. Rule: test a page with `?drive=1` and `Loop.step(n)` inside one call; never with real time.
42. FapleGlory, 2026-11-04: the browser pane found no launch config, because it reads `.claude\launch.json` in the
    chat's folder, and the Game Developer's chat keeps the game's root (to commit the studios' drops) while the starter
    put the config in `Game Developer\`. Rule: the root gets a `launch.json` that serves `Game Developer\`; the setup
    script writes it.
43. FapleGlory, 2026-11-04: a screenshot of a drive-mode page timed out (no frame of its own, no paint to wait for),
    and the next one came back zoomed because the canvas had been fitted before the viewport was set. Rule: take the
    shot again; after setting the size, send a `resize` event and step one frame first.
44. FapleGlory, 2026-11-04: a one-line node script for three text replacements lost its backslashes between the shell's
    quoting and JavaScript's, and wrote `C:devFapleGlory` into a doc. Rule (lesson 4 again, sharper): small edits with
    the Edit tool or a script file, never a one-liner with paths in it; grep the result.
45. MrDriver, 2026-11-04: fifteen source files in one Bash call of heredocs died on a quote ("unexpected EOF while
    looking for matching `''") and wrote nothing. Rule (lessons 4 and 44 again): source files are written with the
    Write tool, one call per file, many calls in one message; the template's CRLF docs are edited with a small node
    script that throws when the old text is missing or doubled.
46. MrDriver, 2026-11-04: the dev server would not start (another game held 5173); then the pane reported 5175 while
    Vite took 5174 (`strictPort`), and the first screenshot was a blank error page. Rule: a free port in
    `vite.config.js` and in both `launch.json` files; read the preview logs for the real port before opening the page.
47. MrDriver, 2026-11-04: the Overpass API (free, shared) answered 502 and 504 "at capacity" on the first tries. Rule:
    a fetch script waits and tries again with growing waits (15 s to 8 min), caches the raw answer beside it (not in
    git), and the game never fetches live; one request per place, with a User-Agent that says who asks.
48. MrDriver, 2026-11-04: a test's road was shorter than the drive (the car ran off its end and the "on the road" test
    failed for the wrong reason), and a car deeper inside a building than its radius was never pushed out. Rule: a
    test world is bigger than anything the test drives; a collision test includes the deep-inside case.
49. MrDriver, 2026-11-05: a sheet's slide-in animation started from opacity 0, and in a hidden browser pane (where
    animations do not run) the panel stayed invisible, so a working screen looked broken. Rule: an entrance animation
    moves; it never starts from opacity 0.
50. MrDriver, 2026-11-05: two elements had the id `status` (the menu's message line and the money display); the
    menu's styles shifted the money and the menu wrote into the wrong one. Rule: search the page for an id before
    giving a new element one.
51. MrDriver, 2026-11-05: a function called at module load read a `const` declared further down ("Cannot access
    'borrowed' before initialization") and the whole page stopped at the start screen. Rule: a helper that runs at
    load is a function declaration, and the state it reads lives on an object made before it; after a refactor, load
    the page and read the console, not only the build.
52. MrDriver, 2026-11-05: a resistance stronger than the force that must beat it (the grass's drag over the reverse's
    pull) left the car stuck forever, and no test drove that way. Rule: every extra drag or friction stays under the
    weakest push that must overcome it, and a test drives each way out of it.
53. MrDriver, 2026-11-05: the bugs a game's tests did not find (buildings reaching into the street, a car stuck on
    the grass, a lift onto a dead-end road, the balance) were found in one evening by a bot that plays it. Rule: when
    the game has somewhere to go, a headless bot plays it with many seeds and reports where it got stuck, what it
    could not reach and what it earned an hour; its trail is read before the world is blamed.
54. MrDriver, 2026-11-05: a wall "kept 90% of the speed along it" on every step of contact, not once, so a car
    scraping a wall stopped in half a second (Robin: "you get stuck very easily and its hard to move"). Rule: a loss
    written per hit inside a step function is a loss per step; scale it by the step or by the push (friction in
    proportion to the speed into the wall).
55. MrDriver, 2026-11-05: on a slope the car could not turn from forward to back: the pedal stopped it at exactly
    nothing each step and the slope rolled it back a hair, so a car facing downhill never backed out of a wall.
    Rule: a speed that turns from one way to the other carries the rest of the step through zero; test both ways
    on a hill.
56. MrDriver, 2026-11-05: a bumped traffic car never drove off while the player touched it, because every step of
    the touch started its two seconds' wait again. Rule: a touch starts a timer once, when it begins.
57. MrDriver, 2026-11-05: after a square hit the tapped speed stayed set, so the car rammed the wall again and again
    (each ram a new hit) and backing out took four taps. Rule: with speed taps, a hit nose first takes the speed off
    and shows the one tap that gets out (the pedal flashes); measure "free within a few seconds, taps to get out" with
    a check that drives into things the way a player does, before and after.
58. Zite2, 2026-11-06: a game set up over a copy of another game (Zite, to take it in a new direction). What worked:
    copy the old game first (no `node_modules`, builds, renders or scratch), then run the setup script, which skips
    files that exist and adds the template's newer skills and forms; repoint every old path with one script that uses
    a regex and a Windows path written with forward slashes; keep the old studios' names in the copied docs as credits
    and say so in the root `CLAUDE.md`; move the old chapters and brief into `docs\zite\`. Rule: a game that starts
    from another is copied, then set up, then repointed, in that order, and its brief says what carries over and what
    is replaced.
59. Zite2, 2026-11-06: `git init` ran in the Game Developer folder, not the root, because the session's working folder
    had drifted into the subfolder between calls. Rule: `git -C "<root>" init` with the absolute path, and
    `git rev-parse --show-toplevel` before the first commit.
60. Zite2, 2026-11-06: the first version of a tap-to-fight mock-up left the Knight standing idle after his target
    fell, while the next creature ate him; the pane found it in a minute of play. Rule: in any game with a target,
    when the target falls the next creature that is after the player becomes the target, and a blow taken while
    standing idle makes the striker the target (Stardew Valley's phone port taught the first half).
61. Zite2, 2026-11-06: the browser pane ran a Phaser page at one or two animation frames a second while it said it
    was displayed and visible, so every timed check (a walk's distance, a tap-and-release block) came back wrong by
    twenty times, and a first stepping harness that passed `performance.now()` to `game.step` made it worse: the
    scene's clock and the `time` its update receives both come from the step's argument, so no time passed, a bump's
    kick never ended and a jump never fired. Rule: when the pane crawls, drive the page with `game.step(now +=
    16.7, 16.7)` from a fake clock started at `scene.time.now` on a fresh page, inside one tool call, and read the
    numbers back; never judge timing or feel from a crawling pane, and say in the report what was stepped and what was
    not seen moving.
62. Zite2, 2026-11-06, Robin's first round on his phone: "make them handle much better". What hurt: a swing or a blow
    taken froze the hero for half a second while the thumb pushed; every held button let go the moment the thumb
    wobbled off its disc (`pointerout`); two arrow buttons that a thumb could not slide between. Rule: in a thumb
    game, movement input wins at once over any animation (a swing cut short still lands if in reach), a held control
    lets go only when that finger lifts, and left and right are one pad the thumb slides across, not two buttons.
63. Drok, 2026-11-20: nine lettered questions in one chat message, on Robin's phone, got "Questionaire please". Rule:
    a round of several questions with choices goes as choice boxes, four a page, the recommended choice first; one
    question, or one that needs his own words, goes in the chat (the guide's step 4).
64. Drok, 2026-11-20: a commit message with quotation marks in it, passed to `git commit -m` from a PowerShell
    here-string, was cut into arguments ("pathspec 'vibrant' did not match any file") and nothing was committed; the
    push after it pushed the older commit and looked fine. Rule: write the message to a file and `git commit -F`;
    read the commit's own result before the push.
65. Drok, 2026-11-20: the phone starter came with no `launch.json` in the game's root and with Vite's port 5173,
    which Zite's dev server held. Rule: the setup script writes the root config for the phone too and takes
    `--port`; every game its own port, listed in the guide's step 3.
66. Drok, 2026-11-20: the numbers the tests print did not show: Vitest 5 hides what a passing test prints. Rule:
    `silent: false` in `vitest.config.ts` (the phone starter has it now), and read the lines after every run.
67. Drok, 2026-11-20: drive mode stopped the page's clock when the game said it was ready, which is before the
    clock starts, so it ran on; a screenshot of the stopped page showed the frame before, or timed out; and a script
    that awaited `requestAnimationFrame` in the hidden pane hung its call for 45 seconds. Rule: stop the clock on
    the first `POST_STEP` and again inside the step function; step once right before a screenshot and take it again
    on a timeout; never await an animation frame in the pane.
68. Drok, 2026-11-20: two quick presses on a menu's "+" counted once: the handler added one to the number the menu
    had last drawn, and no frame had passed between the presses. Rule: a button changes the state from the state,
    never from the screen's copy of it.
69. Drok, 2026-11-20: the console showed two errors that were not the page's: files half-saved during editing and
    hot-reloaded. Rule: load the page fresh and read its own error count (the starter's `window.dev.log.errorCount`)
    before believing the console.
70. Drok, 2026-11-20: a first play-through bot finished the chapter in nine minutes with no falls; nothing in the
    numbers had shown it, and it also showed money piling up unspent. Rule: before a chapter's numbers are called
    done, a bot plays the chapter through as a sensible player on several seeds and prints the time for each step
    of progress, falls, trips home and money earned and left.
71. Drok, 2026-11-20: a studio's chat could not be started from Robin's phone ("this turn can't start that
    session"), in the middle of work he had asked not to be asked about. Rule: start every studio's chat during the
    setup, at the desktop; when one must wait, write its first brief into the file it reads first, so a hand-made
    chat needs only "You are <Name>. Read CLAUDE.md."
72. Drok, 2026-11-20: the Art Director laid out a whole place (its own dock, chest, zones, a shoreline, things that
    block the way) while the Game Developer had laid the same place out in the rules. Rule: say in the first art
    request who lays a place out. In Drok the Art Director does, as a `place.json` the rules read their places from.
73. Drok, 2026-11-20: a drop's folder held the loose frames its atlas was packed from; copied whole into the page's
    public folder they would have shipped in the build. Rule: the game copies a drop whole except the sources the
    atlas was made from, and the studio keeps those in a folder named for it (`frames\`).
74. Drok, 2026-11-20: with pictures to load, the stopped page of drive mode had no play scene yet when the test
    script ran. Rule: a test steps the page until the scene it needs exists, then begins.
75. Drok, 2026-11-20: with rocks and trunks in the way, a tap that walked a straight line and slid round what it met
    got trapped in a notch between two rocks; the play-through bot found it by standing there for 70 minutes. Rule:
    the day a place has things in the way, a tap needs a way-finder (a coarse grid, the shortest way over open
    squares, pulled straight), not a slide. The thumb may still slide.
76. Drok, 2026-11-20: the offline cache took pictures but not their data files (json), so the installed game would
    have had art it could not place. Rule: after adding a kind of file to the game, read the build's list of what
    it caches (the phone starter's list has json now).
77. Drok, 2026-11-20: every test of moving and fighting broke when the Art Director's island replaced the open
    field, though no rule had changed. Rule: the tests of feel run on a plain test place made in the test's own
    holder; what must hold in a real place is tested in that place, and only those tests care where a rock stands.
78. Drok, 2026-11-20: the Art Director's second drop lay in his `out\` for half an hour before the Game Developer
    saw it: his message did not arrive, and the docs still said "to come". Rule: before saying what is missing
    from a studio, look in its `out\` and at the repo's log.
79. Drok, 2026-11-20: a picture from a packed set sat too high in a window: its frame carries the point it stands
    on as a pivot, and Phaser takes a frame's pivot as the picture's origin. Rule: a picture is placed by its own
    point on the ground, and its origin set by hand everywhere else.
80. Drok, 2026-11-20: the budget said "decoded pictures by place, 48 MB", but the game loaded every atlas at the
    start, 62 MB with two places; nobody broke a budget, the loading by place was never built. Rule: a budget that
    needs code gets an item on the chapter's plan the day it is written.
81. Drok, 2026-11-20: a PowerShell replace over a TypeScript file ate the `$` of a template literal, and
    `Set-Content -Encoding utf8` put a byte-order mark at the top of another. Rule: change source files with the
    edit tool, never with a shell replace.
82. Zite, 2026-11-20: the AI saw the public site on its new build after a refused publish and told Robin "your
    publish went through" without knowing who had run it; and for weeks the rule was "Robin runs the deploy" when the
    truth was narrower. Rule: a publish goes through when Robin asks for it in his own words and is refused when he
    has not; say who published only when you know; the setup and the rule are `GUIDE.md` section 11.
83. MrDriver, 2026-11-20: "The walking is a bit shaky with the camera" (Robin, on his phone). The game stepped 60
    times a second and the phone drew 90 or 120 pictures: a walker drawn where the last step left him stood still
    one picture and jumped the next, while the camera glided. The pane draws 60, so it never showed there. Rule: a
    game with fixed steps draws everything between its last two steps (a share of the way from the one to the
    other) from its first day, and a test draws at 50, 60, 90, 120 and 144 pictures a second.
84. MrDriver, 2026-11-20: a follow camera that a wall pulled in picked the nearest of eight places on its line and
    jumped in and out along every house. Rule: a camera's wanted place changes evenly with what it avoids, comes in
    fast and goes out slowly, and the camera is slid to it, never placed.
85. MrDriver, 2026-11-20: Robin, "the system needs to be separated from the maps so that any maps can be used": two
    towns had crept into the code (a street, an address, the start, "the other town"). Rule: what is special to a
    level or a map is in its own file, the game reads every one through one checked door that says in plain words
    what is wrong and fills in what is left out, a made-up map proves it, and a test reads the code for map names.
86. MrDriver, 2026-11-20: forty figures of twenty parts would have been 800 draws. Rule: many of the same thing are
    one instanced mesh for each kind of part across all of them; the hero, the crowd and the monsters share a body.
87. MrDriver, 2026-11-10: "When i stop at a spot, i cant click anything" (Robin). The stick's styles were written
    `.stick .row`, and the game puts the class `stick` on `<body>`: the rule caught every panel's rows and laid them
    over the buttons. Rule: a class put on `<body>` never starts a selector by itself, a shared name ("row") stays
    inside its own part of the screen, and after a change to the controls every sheet is opened once in the pane.
88. MrDriver, 2026-11-20: a test of smoothness ("no car moves more than a step, none turns more than a little")
    found kinks, hairpins and cars spinning on the spot that nobody had asked about. Rule: when a thing must be
    smooth, measure every step of a long run, not the case in mind.
89. MrDriver, 2026-11-21: a bicycle added as a second "car" broke the car rules' tests, which counted on the list's
    order. Rule: a test names what it needs from a new game; it does not count on a list's order or length.
90. MrDriver, 2026-11-21: a whole wave of sound was written with the sound off and called built. Rule: sound made
    with `?mute=1` is a guess: say so in the plan and to Robin, and ask the Sound Director before calling it done.
91. MrDriver, 2026-11-21 and 2026-12-01: Robin picked the toy figures on one branch and the other still had box
    people; the fix for a shaky picture (83) lived on one branch for ten days while the other juddered on his PC.
    Rule: a look he picks and a fix a lesson names go to every branch and every place that draws the same thing,
    or he is told where they are not yet.
92. MrDriver, 2026-11-30: a builder was handed the whole 3D library as a value (`build({ THREE })`); the bundler
    could no longer tell what was used and the script grew by 230 kB. Rule: every file imports what it uses by
    name; a library is never passed about as a value; the build's size is read after every new file.
93. MrDriver, 2026-11-30: a hull's last section was `cos(k π / 2)` with k a hair over 1, a negative number raised
    to 0.8: not a number, and a boat with holes. Rule: clamp what is fed to a root or a power.
94. MrDriver, 2026-11-30: nine flamingos stood on one spot and of 110 alligators none was a crocodile. The hash
    multiplied once a character, so keys that differed in their last character, or shared a tail, gave numbers
    that leaned the same way. Rule: a number from a key goes through a finishing mix (`mixed(key)`), and the old
    plain hash stays only where things already placed must not move.
95. MrDriver, 2026-11-30: ponds were painted into the ground's ten-metre cells and also drawn as their own shape;
    the paint reached ten metres past the bank. Rule: a thing is painted or drawn exactly, one of the two.
96. MrDriver, 2026-11-30: wet sand was laid over the beach as an unlit dark brown and showed exactly as bright as
    the sunlit sand: drawn, and invisible (painting it red found it). Rule: an overlay on lit ground is lit the
    same way; when a thing is drawn and not seen, paint it red before looking for why it is hidden.
97. MrDriver, 2026-11-30: a test held the pedal to the floor and saw 42 km/h on sand where the game, driven by its
    speed strip, holds 31: the cap is eased into. Rule: test a number the way the game asks for it.
98. MrDriver, 2026-11-30: a commit was chained after a test run piped through a filter (`vitest | grep && git
    commit`): the filter's exit was 0 and the commit went in with a failing test. Rule: run the tests, read their
    last line, then commit as its own command.
99. MrDriver, 2026-11-30: the script crept to its budget three kilobytes at a time and went one over on a small
    feature; the budget was raised. Rule: within a twentieth of a budget, the split (the rarely used screens
    loaded when asked for) is the next item on the plan, before the feature that would break it.
100. MrDriver, 2026-11-30: the first open after a publish ran the old script with the new data files, and showed
    plain words where the new build has its own. Rule: check a publish on its second load, and data files a new
    build reads must be readable by the build before it.
101. MrDriver, 2026-12-01: the browser pane was hidden, so the game's own loop never ran there and a change to it
    could not be seen working. Rule: when the loop itself must be seen running, start a headless Chrome with a
    debugging port, hold the keys through it, and read the frame log and the errors (the driving starter's
    `tools\dev\headless.mjs`).
102. MrDriver, 2026-12-11: "very laggy on pc" was answered with a guess (a fast screen's judder) and came back ten
    days later as "laggy like crazy". On his computer the game drew sixty pictures a second in every test; the
    browser was the suspect (no graphics card, or its fast script engine off), or another program. Rule: slow is
    measured on the device before anything is changed; when the game is fast there, the browser and the computer
    are measured next; and the game says what it is drawn with, on the start screen and in its log.
103. MrDriver, 2026-12-11: twelve hidden test browsers were left running on Robin's computer (Edge starts itself
    again under another process id, so killing the process a script started leaves the browser). The next
    numbers were up to twenty times worse and the sound was blamed. Rule: a script that starts a browser stops
    everything that holds its profile when it ends, however it ends, and counts the hidden browsers left; a
    number that is suddenly several times worse is first a question about the computer.
104. MrDriver, 2026-12-11: the watch that lowers the picture's level counted 120 pictures before its first step:
    over a minute at two pictures a second. It stopped watching once the picture was fast, and the log cut a
    picture's time at a tenth of a second ("10 a second" at two). Rule: a watch over time goes by the clock and
    never stops; what it finds at the start is kept, what it finds later is for this session; a log shows what
    was measured.
105. MrDriver, 2026-12-11: the start screen was a column centred in its box; taller than the screen, it lost its
    top (the title cut on a phone, nothing to scroll to). Rule: a scrolling list starts at the top and is
    centred by its first and last things' own "auto" margins, which give way when there is no room.
106. Shooter, 2026-12-22: a first-person 3D game was set up from the template with no starter for it ("none"), and
    the rules, two levels and the whole screen were written before Robin saw one picture. Rule: when there is no
    starter for the kind of game, put one room on the screen and into the chat in the first hour, then build out;
    and a game of a new kind is worth a starter once its bones hold (the skill `harvest`).
107. Shooter, 2026-12-22: the browser pane cannot take the mouse (pointer lock), and a hidden pane draws no frames
    by itself, so a screenshot showed a game with no gun in its hand. Rule: a game that locks the mouse has a drive
    mode from the first day: no lock, the player stood anywhere by a call, frames drawn on demand, the clock
    stopped by a call; and the mouse lock, the whole screen and the feel of the mouse are named as not checked.
108. Shooter, 2026-12-22: colours picked on paper came out wrong in the level's light (a hand turned pink under a
    sun of power 9; shade under a porch went black with the sky's light cut to a fifth). Rule: with a real sun,
    surface colours are picked dark and judged in the level's own light, and shade is never darker than about 0.4
    of the open, because the sunlit ground lights it.
109. Shooter, 2026-12-22: a shooter in a browser tab: Mouse 4 is "back", Ctrl+S saves the page, and Ctrl+W (crouch
    and walk forward) shuts the tab, which no page can refuse. Rule: refuse what can be refused, take the whole
    screen and hold the keyboard when play starts, ask "leave the page?" as the last guard, and give crouch a
    second key that is not Ctrl.
110. Shooter, 2026-12-22: the two studio chats were started as children of the Game Developer's and showed nested
    under it; Robin: "put all of you under Shooter, now it looks like Hank and Virgil is under Wade". Rule: after
    starting the studios' chats, put all three side by side in one sidebar group named for the game.
111. Shooter, 2026-12-27: a level's doors were a metre wide and a table stood a step inside one: the way-finder
    (cells of half a metre, a body 0.64 m wide) found no way in, so no outlaw and no bot entered a house, and
    every test of the rules was still green. Rule: decide the narrowest way a walker fits through before the
    first house is drawn (here 1.2 m), build every door, stair and gap to it, and give each level a test that
    asks for a way from the start to every enemy and every pickup.
112. Shooter, 2026-12-27: a lake between two shores was treated as a wall; it is a field with no cover. Rifles
    shot across it at 68 m and the bot died on the first bridge on every try. Rule: water, a canyon, a square:
    every long open line gets something standing in it, or no long gun at its far end; and whoever can fall in
    is taught the way out (a beach, a ladder) before the level is tuned.
113. Shooter, 2026-12-27: the first load was full, and each new place brought its own sound into it. Rule: from
    the second level on, what only one level needs (its sound, its models) is named by that level and fetched
    when the level starts; the first load holds only what every level needs.
114. Shooter, 2026-12-27: a studio's patch was applied with `git apply` from inside the game's folder; it said
    nothing, ended well and skipped every file, because the patch's paths start at the repo's root. Rule: a
    studio's patch goes in from the root with `git apply --directory="<game folder>"`, and `git status` is
    read after it: a patch that changed nothing was not applied.
115. Shooter, 2026-12-27: the Art Director drew a hearth where the rules had a sofa's box, and a box of the
    rules lay unseen across a door. Rule: when a studio dresses a place it delivers two lists, "drawn and not
    solid" and "solid and not drawn", and the Game Developer settles every line the same day.
116. Shooter, 2026-12-27: a new look (great clouds) hid the low sun of a level it was not made for. Rule: after
    a drop that touches the sky or the light, every level is opened and looked at, not only the one it was
    made for; and a studio's change to the rules is played through by the bot on every level before it is
    committed.
117. Shooter, 2026-12-27: a level read 5 of 6 with the bot where it had read 6 of 6, and was "tuned" three times
    on those six seeds; each change only shuffled which seed fell, and on 16 seeds the tuned level was worse
    than the one before. Rule: a bot's balance is read on 16 seeds or more before and after a change (make the
    runs cheap: one process a seed, all at once); one fall in six is not a finding.
118. Shooter, 2026-12-27: the bot's test played six levels one after the other on one core and grew past ten
    minutes, so it was near to being skipped. Rule: the bot's games are shared out to several workers from the
    first level on, the longest first; same seeds, same results (compare the old log with the new once).
119. Shooter, 2026-12-27: the way-finder went to the nearest place it could reach and never said "no way", so nine doors
    that nobody could pass went unseen through every test. Rule: a level is refused when the two sides of a door are
    not joined, and a test walks a man through every door of every level, both ways.
120. Shooter, 2026-12-27: a bot that plays to win walks the shortest way and never meets the holes. Rule: beside it runs one
    that wanders (runs, jumps, crouches, presses as luck has it, from hundreds of places in each level) and looks for:
    outside the level, under the floor, held fast, no way back, an error. What it calls a trap is tried again in the
    same game before it is believed. Shooter's: `tools\roam.mjs`.
121. Shooter, 2026-12-27: doors mended for the enemies made two levels much harder, for they now came from every side.
    Rule: a change to the way-finding is weighed on every level, like a change to a weapon.
122. Shooter, 2026-12-27: a studio's patch said "one ball breaks a mirror"; it took two, because the same field stood twice
    in one object and the last one won. Every test passed. Rule: each new thing a delivery's notes promise is tried once
    in the running game before the commit, and what is a rule gets a test.
123. Shooter, 2026-12-27: Robin picked a paper menu from three stills; all seven screens were built in it, and it was "awful" the
    same hour. Boards like the town's own signs, which he already liked, were right at once. Rule: one of the three ideas for the
    screens is made of what he already likes in the game; a picked look is built as one page and shown before the others.
124. Shooter, 2026-12-28: levels were made longer with keys and gates, and three locks could be walked round (a gap at a fence's end,
    a door that stood before its doorway) or worked through a shut door. Everything looked right and one test was green because of the hole.
    Rule: for every lock a test shuts that one, opens all the others, and asks whether one can come to both sides of it.
125. Shooter, 2026-12-28: Robin searched a whole hotel for a prize "in the trunk"; six trunks looked alike, and it took nine shots to open.
    Rule: what is hidden may be hard to reach, never hard to recognise; the use key opens it; a hint counts stairs, not floors.
126. Shooter, 2026-12-28: a level told the player where to go in sentences that named places he had not seen yet, for 3.5 seconds in the middle of the screen. He got lost and found the messages "uncomfortable to read".
    Rule: a place is named only when it can be seen or has a sign; a quiet mark in the picture shows the way; a line stands at the side, as long as it takes to read (4 s at the least, 0.07 s a letter).
127. Shooter, 2026-12-28: the test player cleared every level, so they were called done; it asks the code where things are. It could not find a tool nobody explained, a fence 5 cm higher than the jump, a menu whose
    "Continue" led somewhere else. Rule: walk a new level once reading only the screen; anything that looks climbable is climbable; a button is named after where it leads.
128. Shooter, 2026-12-28: the test player ended a game "still at" one spot after 25 minutes, and the place was nearly written down as a trap. It was walking to and fro between two goals, one over the other, each nearer on the
    map from where it stood. Rule: before a place is called a trap, or let go, trace the one game that failed, a line every few seconds; and a test player that turns between two goals without reaching either keeps to one.
129. Shooter, 2026-12-28: sofas and clocks stood in a new town for outlaws to hide behind and for nobody to see: the rules knew them, the picture had no shape for them, and each half was right by itself. Rule: a test asks of
    every thing in every level who draws it.
130. Shooter, 2026-12-28: the bubbles that say where a man swims were true to life, and from the roof where the player stands they were four white dots. Rule: a clue is judged at its real distance and in its real weather.
131. Shooter, 2026-12-28: a line written for the train ("The train went on without you") was read by everybody who fell off a cliff, for days. Rule: words written for one level are tied to that level, not to what happened;
    and each way to lose is tried once in each level and its page read.
132. Shooter, 2026-12-28: a script had fetched sounds from a free library whose robots.txt and ai.txt ask AI assistants not to. The licence (CC0) was right, the way was not. Rule: before anything is fetched from a site, read
    its robots.txt and ai.txt beside the licence; where it says no, give Robin the page links and Robin fetches them (Hank, SD's rule).
133. Shooter, 2026-12-28: Robin asked for a rifle with a scope that the game had had for four days. A style rule for the new menus had also filled the scope's glass, and its name said nothing of a scope. Rule: when a thing is
    asked for that is there, look at it in the running game first; after a change to the screens' style, everything that lies over the picture is opened once; and a weapon is named by what makes it different.
134. Shooter, 2026-12-28: one wrong line in a level's data stopped every level from loading, and the link Robin plays on with it, for some minutes. The build was green: it packs the data and does not run it. Rule: a small script that loads
    every level runs after each change to one, beside the build.
135. Shooter, 2026-12-28: fourteen weapons had been added one at a time, each good by itself. Laid in one table (seconds to fell a man, by distance) one was best everywhere, one best nowhere, and two barrels did less than one. Rule: from the
    third weapon on, a script prints them all side by side, and each must be the best at something.
136. Shooter, 2026-12-29: two new levels never fetched the sounds of wading and swimming, and a stand-in noise played in their place for a day, with no error and no silence. Rule: what a place needs is asked by what is in it (water, stone),
    not by a list each level keeps by hand; and a check writes down which files really play.
137. Shooter, 2026-12-29: things thinned for a distance were drawn from a shared picture made before they were in it: gone on the first load, right on the second, so the studio, who loads again and again, never saw it. Rule: look at a change on a fresh
    page, first load; and compare old and new at the same place dot by dot, both pages in step (a clock moves clouds and leaves).
138. Shooter, 2026-12-29: art was left out of sight with a switch to compare; 843 pictures with and without were the same, but two changes of the same drop did not hang on the switch, and there a window showed the sky. Rule: list all that a change
    leaves out and check the switch puts each of it back; and a test that finds nothing is first shown something it must find.
139. Shooter, 2026-12-29: a page opened before a change was to be the old one, but a file loaded only when a level opens came in new, and new was compared with new. Rule: ask the page which version it runs before
    believing a comparison, or put both versions in one page and switch between them.
140. Shooter, 2026-12-29: a bluff was drawn four metres high and was two in the rules; with one crate the player stood inside the hill, and a shot at its upper half left no mark. Rule: wherever the picture is higher than the rules, shoot at its top and climb it with what the player can carry; and run a check that finds nothing once on the version that had the fault.
141. Shooter, 2026-12-29: the picture found out what a wall is made of and the sound was to use it, but the player's own mark waited for the next picture and the sound had already played as wood. Rule: what two parts
142. Shooter, 2026-12-29: new breaking glass was right in the first level and could not be seen in 65 windows of five others, where a lit sheet stood behind the glass. Rule: before a change to a kind of thing is called done, list every one of its kind in the game by what is different about its surroundings, and look at one of each.
    both need is found out once, when the thing happens, and kept with the event; check a sound by the name of the file it started.
