# Mistakes: code, saves, tools, git

The rule first, then what happened (the game). Newest mistakes go to the end of their section.

## Names and data

- **No name twice in one scope.** The second function with a name wins and says nothing: a prompt gone for a day, a job that paid nothing (Survival, three times). A check after every build (`starters/browser-2.5d/tools/dupcheck.js`), or TypeScript strict.
- **No field twice in one object.** "One ball breaks a mirror" took two, for the same field stood twice and the last one won; 275 tests passed (Shooter).
- **No two files that differ only in capitals.** `runeStone_*` landed on top of the older `runestone_*`: one file to Windows (Skargard).
- **One key for one thing.** A land's voices were looked up by its id and packed by its name: silent for days (Zite). A test asks of every creature, place and item that it has what it should: a picture, a voice, a price.
- **The same proper name for two people is found by a test, not by the player** (Shooter: a gravedigger and a sexton).
- **What is made by a tool is never changed by hand**, and shape and data come out of the same run. Seven houses had their data turned half round from their shape: the visible door was shut and the back wall open (Skargard).
- **Load the data after every change to it.** One wrong line in one level stopped all levels from loading, on the link Robin plays; the build was green, for it packs the data and does not run it (Shooter).
- **A rule that asks for something that does not exist never speaks.** Hares lived on the ground "grass"; no ground had that name, and nobody saw a hare for a day (Skargard). Refuse unknown names when data is read, and count that each kind is met at least once.
- **Numbers read out of JSON may all be decimals.** The key `4.0` is not `4`, and `3.0` is no index (Godot). Use strings as keys, whole numbers where a number is an index.
- **Never ask whether two decimals are equal.** A picture was fitted only when its width was exactly right; one tile stayed empty (Skargard).
- **A number that should be 1 is sometimes a hair over.** Clamp what goes into a root, a power or an arc: a boat had holes in it (MrDriver).
- **A time in the rules is not a whole number of steps.** 0.45 s is 27 steps or 28, by rounding; sound and picture came apart. Use 0.44, or count in steps (Shooter).
- **A chance drawn from a name needs a mixing step.** Keys that differ only in the last letter gave nearly the same number: nine flamingos on one spot, no crocodile among 110 alligators (MrDriver).
- **A rectangle written backwards draws nothing and says nothing.** A tunnel had no walls (Shooter). Turn it round or refuse it when it is read.

## Order and state

- **What runs at load reads nothing that is declared later.** The page stopped at "Cannot access before initialization" (MrDriver). After moving code, load the game, not only the build.
- **A table made at load out of another script's table may be empty** when the two scripts know each other: which is read first changes when somebody adds a third (Skargard: the villagers forgot how to stand). Look it up at first use, or fill it when the game begins.
- **What outlives a new game in the same run is set back when a game starts.** Trees half cut in the last game stood half cut in the next; its season, its cracking ice, its ship at the helm and its arrows' streaks came along too (Skargard). One `start()` for each part, and a test that begins a second game.
- **What happens later belongs to the game's own time**, and is dropped with the game. A timer of the engine called something that was gone a second later (Skargard). Moving pictures too are set from the rules' clock, not their own (Drok).
- **A setting that does nothing is overwritten somewhere.** "Field of view" was written back to 62 every frame (Skargard). Try each setting once by its effect.
- **What two parts need is found out once, when it happens, and kept with the event.** The picture learnt that a wall was brick, a frame after the sound had played as wood (Shooter).
- **A touch starts a timer once, when it begins.** Each step of the touch began the wait anew, so a bumped car never drove off (MrDriver).
- **Walk a list backwards, or over a copy, when something in it may go.**
- **The gate of a thing stands in one place.** A flag set in three was found after half a day (Survival). `docs/state/<system>.md` says where.

## Saves

- **A new thing is not kept until a load has shown it.** What happened in chapter 2, what a robbed village remembers, dyes, shelves, whether the fellows are home: all written, none read back, because the list of what a save returns did not know them (Skargard, again and again). Every test run ends by comparing what the game wrote with what a load gives back.
- **Save in the awkward moments**: carrying something, aboard, at the helm, mid-rite, mid-raid, dead, in the air, on ice, in the first seconds. He woke in a castle with his ship undone; silver was his and lay there again (Skargard).
- **Write beside, then move over**, or a fall of the game leaves half a save.
- **A version with one step up from each to the next**, from the first day; a save that cannot be read gives nothing, never a crash. A lost save is a lost playtest (Survival, Zite).
- **When the land changes, an old save is set right as it is read**: put on dry ground, the boat in water. A new jetty was built through a ship lying in an older save, and nothing brought her out (Skargard).
- **Try an old save of the player's in every new version**: a copy, read only.
- **Test runs have a folder of saves of their own, and each run its own slots.** Two runs at once opened each other's game (Skargard).
- **A tuned number that lives in his browser is lost with it.** "Download my settings", then it becomes the default in the file (Survival).

## Paying and getting

- **Pay when it stands.** Wood was taken before three seconds of knocking; he left in between: wood gone, nothing there. The same with a blood offering, a roast handed over and a sail (Skargard).
- **Look for room before you pay, and lay what was won at his feet when there is none.** A landed fish, half of a thing taken apart, one of two torches: lost with a full bag (Skargard).
- **A flag of "now doing it" is cleared however the act ends.** Struck between two cuts, he could never cut up a beast again (Skargard).
- **What stands on or lies in a thing goes somewhere when the thing goes**: the chest's things, the roast on the hearth, the beast on the table, the heap on the floor (Skargard).
- **A thing the story needs can always be had again.** Lose the loom's parts after the swap, and no ship could ever be built (Skargard).

## Tools and the shell

- **Source is changed with the edit tool or a written file.** Shell quoting ate `$`, backslashes and quotes, a replace put a byte-order mark at the top, fifteen files in one heredoc wrote nothing (Survival, FapleGlory, MrDriver, Drok). A script that must replace stops when the old text is missing or there twice.
- **A comment in the middle of a line swallows the rest of it**, and a build's placeholder named in a comment is filled too: 1.6 MB three times (Survival).
- **Run tools and tests from the project's root**; let a script go to its own folder first.
- **A tool looks for all it reads before it empties what it makes.** A sound set was cleared, then its source was not there (Skargard). Make it beside, swap at the end.
- **A tool never reads another project's working folder**: that project changes its branch one day. Take it from a commit (`git archive`).
- **Every file imports what it uses by name.** A whole library handed about as a value grew the script by 230 kB (MrDriver).
- **A long run says when it cut lines, and never cuts a fault.** Skargard's runner cut both without a word at first.

## Git

- **The message goes in a file, `git commit -F`.** A quotation mark cut it into arguments, nothing was committed, and the push after it looked fine (Drok).
- **Commit as a command of its own.** `test | grep && git commit` went in with a failing test: the filter had ended well (MrDriver).
- **Read the diff before you write the message.** Two messages told of edits that had failed (Survival).
- **Commit by path.** `git add -A` took another studio's half-finished files (FapleGlory).
- **`git -C "<root>"` and `git rev-parse --show-toplevel` before the first commit.** A repo was begun in a subfolder (Zite2).
- **A patch goes in from the root, and `git status` is read after it.** From a subfolder `git apply` said nothing and skipped every file (Shooter): `git apply --directory="<folder>"`.
- **Line ends are settled in `.gitattributes`** before a second worktree exists; a shell script with Windows line ends does not run.
- **A check says how much it read.** An import cut off by the clock gave an empty answer, and empty was taken for clean. `tools/check.sh` of godot-3d wants a last line from Godot ("248 scripts, 67 shaders read") and is a fault without it. A shader is read without a screen as soon as one asks for its uniforms (Zite World).
