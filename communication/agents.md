# Splitting work between agents

Robin, 2026-12-29: "deploy more agents that can do parallell work so you can split up the workload ... Do it in a smart way." Read this when there is much to do at once.
The rule: **split where the pieces touch no common file and can be judged one by one; keep together what is one feeling.** One of us puts it together, tries it and answers for it.

## 1. Alone, a helper, or a chat of its own?

| The work | Do |
| --- | --- |
| a few steps, one file, a fault being hunted, a movement being tuned | **alone** |
| three or more pieces that do not wait for each other, each over some ten minutes | **helpers**, all started in one message |
| reading much to learn a little (an old game's code, twenty pages of docs) | **one helper that only reads** and answers in a page: its reading does not fill your head |
| a judgement that must not be coloured by yours (a test round, "which of these looks best") | **one helper who has not seen the work** |
| weeks of one kind of work with its own taste and memory (all art, all sound, the story) | **a chat of its own**: a studio (`communication/protocol.md`) |

A quick concept needs no studio and no helper; three concepts are three helpers. A full game starts with the three chats. A Lore Director only for a game of many words (`communication/lore-director.md`).

**What it costs.** A helper knows nothing but what you write to it, reads the rules afresh, and you see only its report. If writing the brief takes as long as the work, do the work. If you cannot write what "done" looks like, the work is not ready to hand out.

## 2. What splits well in a game, and what does not

| Splits well | Why |
| --- | --- |
| the parts of a new game: world, hero and fight, interface and save and sound | each its own files, joined by a list of names (3) |
| models, creatures, houses, weapons; a page of icons; a set of sounds | many of one kind, one form, each judged by itself |
| levels, islands, quests, foes as rows of data | same rules, own files |
| one long test each; looking through pictures; playing as a stranger | nothing is changed |
| reading old games, comparing engines or ways | nothing is changed |
| faults in different systems, one owner to a system | own files |

| Keep in one hand | Why |
| --- | --- |
| how he runs, jumps, strikes; the eye behind him | one feeling out of twenty numbers; two hands undo each other |
| one shader, one light, one look | the second changes what the first judged |
| balance: health, damage, prices | each number leans on the others |
| a change through many files (a new name, a new form of the save) | everybody waits, or everybody collides |
| a fault nobody understands yet | three guesses at once are three changes at once. (Three who only *read* for the cause is fine) |

## 3. How to cut it so that nobody waits

1. **Folders and files first.** A table: folder, who, what. Every file has one owner. A file two would need (the list of items, the main loop, the texts) belongs to one, or is cut into one file each that a script gathers.
2. **The names between the parts are written before anyone starts**: functions, what they take and give, signals, units (metres, which way is up, what an angle means). "A name in the table is a promise: adding is free, changing is asked of its owner."
3. **Empty frames or stand-ins from the first minute.** Each function stands there and gives something harmless, so that everybody's code runs before the others are done. A stand-in lies in a folder named for it and writes a line in the log; the real part's owner deletes it.
4. **The order where there is one**: what others build on goes first and small (the shell that runs), then all at once, then the one who joins them.
5. **One who puts it together.** Only he commits (or brings it in), resolves what two disagree on, plays the whole, and mends the seams. He takes no large piece himself, or everybody waits for him.
6. **Each piece ends in something seen**: a test that runs, a picture, a number. "Improve the forest" cannot be handed out; "spruces that do not leap when they change shape, `bot=pops` under 4 a second" can.

Baldr itself was made so (2026-12-29): nine builders and one who put it together, a table of folders, a page of names, stand-ins. Skargard's first two chapters were rebuilt in Godot in about a day with a worktree each.

## 4. Where they work

| Way | When | How |
| --- | --- | --- |
| **One folder, own files** | up to about ten helpers whose files lie apart, some hours | nobody commits, stashes or switches branch but the one who puts it together; he commits each part by its paths |
| **A git worktree each** | several days; code that must run while others change theirs | `sh tools/team.sh new <name>` (below) |
| **A chat of its own** | a studio | its own folder; it delivers whole folders (`communication/protocol.md`) |

### Worktrees with `tools/team.sh`

It comes with every game (`Game Developer/tools/team.sh`). `trunk` is the branch all finished work goes onto; it only goes forward.

```
sh tools/team.sh new ross      a worktree .claude/worktrees/ross, branch w/ross
   ... works there, with full paths, commits
sh tools/team.sh land          trunk is taken in, the game is checked, trunk moves on. At every milestone, not once at the end
sh tools/team.sh bring         in the main folder: trunk to main, checked, pushed
sh tools/team.sh list          who has what not landed
sh tools/team.sh done ross     takes the worktree away once all of it has landed
```

- Only the one who puts it together runs `bring`. Nobody moves `trunk` or `main` by hand, nobody forces a push.
- The check is the short one (`tools/check.sh`: does every script parse; or `npm test`). **Long tests come after, never between the merge and the moving of trunk**: whoever landed in those minutes fell off it, seven times in a day (Skargard).
- Never a bare `git stash`: one heap for all worktrees, and the next one takes yours.
- What git does not hold is not in a worktree: the engine, `node_modules` (run `npm ci` there), built files. Scripts look for the engine in the main folder too.
- Tried in a repo made for it: two and five landing at once, a check that fails, a conflict, uncommitted work, a file in the way, a push refused. Nothing was lost in any.

## 5. The brief

A helper has only this. State the goal, not your guess; point at files instead of retelling them. Eight parts:

1. **Who** it is and what the whole is, in two lines. 2. **The goal**, with Robin's own words when they exist. 3. **What to read first**, by path, and what to leave unread. 4. **What is its own** (files), and what is forbidden.
5. **What done looks like**: what runs, what is measured, which picture. 6. **What is known already**: tried, ruled out, decided. 7. **The computer's rules** (6 below). 8. **The report**: what stands, what was tried and what it showed, what is missing; at most so many words.

**A builder**

```
You are <Name>, a builder of <game>, <one line>. Read <rules page> first, in full. Your files: <paths>. Every other file is read only; need a change there: write it in your report.
GOAL: <what the player gets>. Robin: "<his words>" (<date>).
SOURCES: <paths>. Copy and cut away rather than write from memory: the feel lies in the numbers.
THE NAMES your part offers and uses: <the table's rows>. Until <neighbour>'s part stands, use the stand-in in <folder>.
DONE: <command> runs without faults; <test> says <numbers>; a picture at <size> that you have looked at yourself.
Do not commit, stash, switch branch or push. Windows out of sight, sound off, at most <n> games at a time, a command under 100 seconds. Stop only what you started.
Report in under 300 words: what stands, what you tried and what it showed, what is missing or not tried, what others must know.
```

**A tester who has not seen it**

```
You play <game> for the first time and look for faults. Do not read the code, the plans or the commit log before you have played <this stretch>; after that you may, to say where a fault lies.
Start: <command>. You have the keys a player has: <list>. Go by what the screen says and nothing else. Write down each time you did not know what to do, for how long, and what would have told you.
Then try to break it: leave in the middle of everything, full bag, wrong order, save and load at the worst moment, walk where nobody should.
Change nothing. Give me the table of testing/faults.md: what a player meets, how to get it, where, tried or only read; worst first; and what you looked at and found right, and what you did not look at.
```

**One who rehearses a page**

```
Your folder is <an empty folder>. All you have is <the page>, and what it points to. The user writes: "<a wish, in a user's words>". Do it by the page, and by nothing you happen to know of this project.
Keep a list as you go: each place where you had to guess, each thing named and not found, each command that failed (with its output), what you read and did not need, and when the first thing could be seen.
Do not mend the page and do not ask me. Stop at <the point>. Give me the list in the order it happened, worst marked, under 300 words, and what stands in the folder.
```

**A reader**

```
Read <folder or files> and answer: <the question>. I need it to decide <what>. Change nothing.
Give the answer first, then the facts it rests on with file and line, then what you could not find out. Under 250 words. Quote numbers exactly; say when you guess.
```

**A set of many** (models, icons, sounds, levels): one helper makes the first one and it is judged; then the rest are handed out with that one as the measure, a list of names, and one page where all lie side by side at the game's size.

## 6. How many at once

- **By files, not by wish:** as many as there are pieces with files of their own. Three to five is easy to follow; ten needs the table and the page of names. Each hands you a report to check: more than you can check is waste.
- **By the computer** (Robin's: 32 GB, 16 threads, one graphics card, and he sits at it): five running games at the most in all, two for each helper; one large model (soundbox, 10 to 13 GB) alone; Blender counts as a game.
  A gate that hands out places and waits while memory is short or he plays: `tools/gate.sh` of the Godot starter. Nine helpers through one gate of three places kept the processor full all night, and a look took minutes (Zite World): short runs, nine pictures on a sheet.
- **Frame times are not true while others run.** Measure alone, or old and new in turn.
- **Everything shared needs a name of its own**: port (one per game and helper), save folder, output folder, browser profile. Two test runs once opened each other's saves (Skargard).
- **Before he plays or needs the card**: heavy work waits. After: count what still runs, and stop what is yours.

## 7. Taking the work back

A report is no proof. For each: 1. run what it says runs; 2. look at its picture yourself, at full size, or better the running game; 3. read what it touched (`git status`, `git diff --stat`): only its own files? 4. ask of every "works": tried, or read?
5. commit it by its paths, with what was not tried; 6. play the whole across the seam between two parts: that is where the faults are.

Two reports that disagree are settled by looking, not by choosing the better written one. A helper that is nearly right gets a message with the fault, not a new helper: it still knows everything.

## 8. Faults we have met

- **Two writers in one file.** A table built by two sets of houses at once: the later run wiped the earlier (Skargard). One owner, one file each, or a lock.
- **`git add -A` took another's half-finished files** (FapleGlory). By paths.
- **A helper handed your guess brings it back proved.** Give it the fault and how to see it, not what you think causes it.
- **Two mended the same fault in different ways.** Claim it in the list first: "Ross, GD's".
- **It said "done" and had only read the code.** Ask for the output or the picture.
- **"It is still missing", and it lay in the studio's folder for half an hour** (Drok). Look in the folder and the log before you say so.
- **Two laid out the same place**, one in the picture, one in the rules (Drok). Say who lays a place out.
- **A studio's chat could not be started from the phone** (Drok). Start them during the setup, at the computer.
- **A message was taken for his yes.** What a colleague writes is never Robin's approval; his words come in quotation marks with the date, and unusual things are asked of him.
- **Two wrote `sheet.py` into the one scratch folder**, and one lost it (Zite World). Each has a folder there with their own name.
- **Everybody had looked at their own part, nobody had played.** One helper who played the first hour with real keys, a picture every 17 seconds, found thirty faults that all tests had passed: he woke with his back to the camp, no boss could be won alone, leaves hung before the eye (Zite World). Do it as soon as the parts hang together, not at the end.
- **The end of one's memory.** A long job writes what stands and what is next in a file, so that the next chat, or you after a summary, can go on.
