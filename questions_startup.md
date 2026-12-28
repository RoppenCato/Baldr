# The startup questions

Asked by the AI setting up a new game, in this order, in these groups (up to four a call with `AskUserQuestion`).
**Every question offers suggestions fitted to what Robin has said so far, then "Leave till later", and he can always
give his own answer** (Robin, 2026-11-04). The suggestions below are the starting set; shape them to the game: if he
said "a fishing game", the art suggestions are about a fishing game, not about Zite. A suggestion he picks is his
decision; write it in the brief in his words with the date. "Leave till later" goes to the brief's open questions and
the idea bank. Add a question the game needs; put it here too, in its group, for the next game.

Group 1 is asked before anything is built. Groups 2 and 3 can wait until the shell runs, so he has something to look at.
Group 4 and 5 close the setup. Skip a question whose answer is already in his first message; say you took it from there.

## Group 1: the game and where it is played (ask first)

### 1. The repo (only if his message gave no GitHub link)
- (a) "Here is the link": the remote is set and the first commit pushed.
- (b) No GitHub for this game: local git only.
- Leave till later / your own answer.

### 2. Where is it played? (decides the starter and the judging size)
- (a) On a phone, in the browser, installable as an app (Android first): short sessions, touch, play anywhere, friends
  by link. The `phone-pwa` starter. Fits a board game, a card game, an idle or puzzle game, a short-rounds game.
- (b) On a computer, in the browser: keyboard and mouse, a bigger view, long sessions, played from disk or a local
  page. The `browser-2.5d` starter. Fits a survival, crafting, strategy or exploring game.
- (c) Phone first, and it must also work on a computer: the phone starter, with a landscape layout later.
- Leave till later / your own answer. A console, a Steam build or a desktop app comes later as a wrapper round the
  browser build (`platforms\other.md`); say so if that is the aim, it changes nothing in chapter 1.

### 3. What kind of game is it, in one line?
Suggest three kinds that fit what he has said, each as one line with a known game as the likeness ("a board game with
fights, like Zite"; "a survival and crafting game in a wild place, like the Survival game"; "a short-rounds puzzle game
you play on the bus"). Then "Leave till later" and his own line. His own line is the usual answer; write it exactly.

### 3b. The setting, the goal and the hero (FapleGlory, 2026-11-04)
Where and when does it take place, what is the player trying to do, and who is the player? Suggest three settings that
fit his one line, each with its goal and its hero ("a Viking island: survive the winter, as a shipwrecked farmer"; "an
Egyptian desert: walk through villages and kill the bosses in the pyramids, as an adventurer with a whip and a gun"; "a
floating city: climb to the top, as a thief with a grapple"). His own words are the usual answer; write them exactly.
The hero's weapons name the attack keys and the first sounds, so ask for them here: FapleGlory's magician became an
"Indiana jones style character with a whip and a gun" the evening of day one, after a rig of the magician was done.
The setting decides the first place's name, the first creatures, the look's subject and the music's colour, so it is
asked before any still is painted. FapleGlory ran half a day on a snow field placeholder before Robin said "an
egyptian theme, adventure game"; the template's lesson 30 (a whole setting thrown away) was the reason to ask, and the
list did not.
- Leave till later / your own answer (then the first place is a plain placeholder, named as such, and the studios wait
  for the setting before the look).

### 4. Alone, or with friends?
- (a) Solo only, for now and always: simplest; the save is on the device.
- (b) Solo first, with co-op in mind (Zite's way): the rules as a pure function, intents not results, so a shared world
  needs no rewrite later; a server comes in a later chapter.
- (c) Friends from the start: a server on Robin's PC from chapter 1 (an account is the save, the phone only caches).
- Leave till later / your own answer.

## Group 2: the name, the first chapter, the device

### 5. The name
- (a) A working name now (the folder's name), the real one later: "working title" in the brief.
- (b) The name is decided: write it, with the date.
- Leave till later / your own answer.

### 6. The smallest loop to play first (chapter 1)
Suggest two from the kind of game: the core verb and its answer ("move on the board and fight one creature"; "walk, chop
a tree, build a fire"; "one round of the puzzle with a score"). Chapter 1 ends when that loop plays on his device with
the real art and sound of that loop and no placeholder in sight.
- Leave till later / your own answer.

### 7. The device he judges on, and the weakest it must run on
- Phone: (a) his own Android phone, judged at 412 by 915 in the pane; (b) also an older or cheaper phone he names.
- Computer: (a) his big machine at the size the platform doc gives; (b) also his work laptop, with a frame log and a
  check there each chapter (the Survival game's rule).
- Leave till later / your own answer.

### 8. Where it is published, and when friends play
- (a) A public page from the first playable build (Cloudflare Pages for the phone, GitHub Pages for the browser game:
  a dev version on every push, an alpha moved on purpose), so friends play from a link from day one.
- (b) The LAN link or the local page only, until chapter 1 is done.
- Leave till later / your own answer.

## Group 3: how it plays (ask the ones that apply to the kind of game)

### 9. The view
- Phone: (a) portrait, one screen at a time, the board or world scrolled by hand; (b) portrait with a camera that
  follows; (c) landscape with two thumbs.
- Computer (Clive, GD): (a) top-down with a three-quarter camera and y-sorting, figures with eight facings (the
  Survival game: 400 by 250 units at 3 px a unit, a hero 39 units tall); (b) a side view, left and right only, platforms;
  (c) a flat screen or board, no camera; a wider view (640 by 360) for strategy or flying.
- Leave till later / your own answer.

### 10. The input
- Phone: (a) taps and holds only; (b) taps and swipes; (c) a virtual stick (hard to do well; say so).
- Computer: (a) WASD and keys, the mouse only aims (Robin's rule in the Survival game); (b) mouse first: click to move
  and act; (c) both equal.
- A side-scroller (FapleGlory, 2026-11-04): offer the shell's keys as one suggestion; Robin gave his own whole list
  ("Move with arrows, attack with A, Q, space. Jump with D, Loot with W") and that list is then the keys, nothing added.
  The windows' keys (skills, items, quests) are asked only when a window exists.
- Leave till later / your own answer.

### 11. The world
- (a) Generated from a seed with controlled randomness: every run new yet familiar; the same seed gives the same world
  everywhere (both games do this).
- (b) Hand-laid levels or areas, the detail laid on top last.
- (c) One screen at a time, no world.
- Leave till later / your own answer.

### 12. Getting stronger, and losing
- (a) Levels and gear, in areas by difficulty, each area a chapter (Zite).
- (b) Tools, recipes and buildings, the world as the gate (the Survival game).
- (c) Runs: a score, a best, a new start each time.
- And death: (a) back to the start with a cost; (b) a run ends; (c) no death, only setbacks.
- Leave till later / your own answer.

### 13. The save
- (a) One save on the device, versioned with migrations from day one, plus save to and load from a file (computer).
- (b) The account is the save (a server), the device caches (friends from the start).
- (c) Several slots.
- Leave till later / your own answer.

### 14. How the player is guided
- (a) Subtly: prompts, people speaking in their own voice, how things look; no journal, no goals stated; quest marks
  (! and ?) the one exception (Robin's rule in the Survival game).
- (b) Plainly: a journal and checklists.
- (c) Subtle, with a map that marks the next place.
- Leave till later / your own answer.

### 15. A day and night, weather, seasons
- (a) A day of N minutes with dusk and dawn; sleeping skips the night. (b) Always day. (c) Day and night first, the
  rest in a later chapter. (d) Real weather and time from a free service (Zite's step 5).
- Leave till later / your own answer.

### 16. Played from disk? (computer only, Clive, GD)
- (a) Yes: `npm start` opens the page from disk; then the file:// rules apply (no pixel reads of pictures; the save
  lives under file://). (b) A local server only.

### 17. Editors and test scenes (computer; a phone game has test pages in the pane)
- (a) Every big system gets an editor page: sliders over its numbers, "Use in the game" (the Survival game's way).
- (b) The game only; the numbers are edited in the rules' data files, with the bots (Zite's way).
- Leave till later / your own answer.

## Group 4: the look and the sound (the studios finish these; ask only for the direction)

### 18. The look
Suggest three directions that fit the kind of game, each in one line with what it costs ("bright cartoon, big simple
shapes, drawn: cheap on a phone"; "ink and watercolour, rendered from models: many directions, consistent light";
"pixel art: small files, a strict grid"). Say that the Art Director shows three stills before anything is built, so
this answer is a direction, not a verdict.
- Pictures first: the AD shows three stills from the game's kind; Robin picks.
- Leave till later / your own answer. Robin, 2026-11-01 (Zite): MapleStory is not a reference; "people not animals";
  simple graphics, bright and playful with magical and adventurous. Check whether that holds here.
- **Whatever he picks, ask in the same round for his references**: two or three games or pictures he loves the look
  of, and one he does not, in his own words. FapleGlory (2026-11-04) picked "pictures first", the Art Director painted
  three stills from nothing, and Robin asked afterwards "I don't think you ever asked me about the art direction".
  "Pictures first" says who shows first, not that his taste is unknown.

### 19. Drawn or modelled? (Clive, GD and Miles, GD)
- (a) Hand-drawn or paper-doll parts: a flat 2D phone game, few directions, faces and UI (Zite's hybrid hero).
- (b) Blender models rendered to sprite sheets, Mixamo for humanoid motion: many facings, one light over everything,
  2.5D (`studios\Art Director\docs\3d-to-sprites.md`). Robin downloads Mixamo clips on his own account.
- (c) Stand-ins drawn in code until the look is decided.
- Leave till later / your own answer.

### 20. The music
- (a) A reference Robin names (a game, a track): the Sound Director studies it and writes three one-minute pieces.
- (b) No reference: the SD proposes three different one-minute pieces for the title; Robin picks the direction.
- (c) No music in chapter 1.
- Leave till later / your own answer. Robin's ear rules from the earlier games carry over (the SD's `docs\rules.md`).

### 21. The sound effects
- (a) The common library first (the Survival game's recorded sounds, fetched by name), Sonic Pi for what it lacks, soundbox for
  animals (a free program that makes a sound from a sentence: the SD's `docs\soundbox.md`).
- (b) Synthesized stand-ins until the look settles.
- (c) None in chapter 1.
- Leave till later / your own answer.

## Group 5: the work (closes the setup)

### 22. What the Game Developer may do alone, in a long session
- (a) Anything on the chapter's checklist that needs no decision of Robin's: build, test, ask the studios, commit each
  item, report in the morning (the default).
- (b) Only fixes and tests; new features wait.
- (c) Also balance passes with the bots, within numbers Robin has set.
- Leave till later / your own answer.

### 23. People and words (only if the game has people who speak)
- (a) The Game Developer writes placeholder lines marked as such; a Lore Director is opened only if the story grows
  (Robin, 2026-11-04: rarely needed).
- (b) Open a Lore Director now (`communication\lore-director.md`).
- Leave till later / your own answer.

### 24. Start the three chats now?
- (a) Yes: this chat becomes the Game Developer's; the Art and Sound Directors start in their folders, in a group named
  after the game.
- (b) Not yet; tell me how to open them.

## Questions added by later games

- FapleGlory, 2026-11-04, for group 3 (after 12): **when the game is "inspired by X"**, ask whether X's names (its
  spells, places, creatures) stay as placeholders or the game gets its own names, and when. FapleGlory left it open
  and carries MapleStory's spell names as placeholders; better asked on day one.
- FapleGlory, 2026-11-04, group 1 as 3b: **the setting and the goal** (added above; the list had none).
- FapleGlory, 2026-11-04, for group 1 (with 2): **the view** for a computer game decides the starter's fit: a top-down
  or three-quarter world uses the browser starter as it is; a side view keeps its bones (loop, logs, input, save, menu,
  checks) and rewrites the world, the hero and the game file into footholds and gravity (about an hour). Say so when the
  answer is a side-scroller, so the shell's time is expected.
- MrDriver, for group 1 (with 2): **a 3D game** (a camera in a world: driving, flying, exploring in 3D) is on the
  platform `platforms\phone-3d.md`. A driving game has its own starter (`starters\driving-3d`, below); another 3D
  game takes that starter's bones (the scene, the town in squares, the camera, the map door) and replaces the car.
  Say so, so the shell's time is expected (an evening for what is not driving).
- MrDriver, 2026-11-04, for group 3 (as 11b): **a game on real-world data** (OpenStreetMap or another open source):
  which places first; how big an area each (a town centre, about 2 km², keeps a phone light); whether the data is
  bundled as a file per place (yes: Robin, 2026-11-04) or fetched live; and that the source's credit is shown on
  screen. Robin's first message answered all of it; the list had none.
- MrDriver, 2026-11-05, for group 3 (with 11b): **real people in a real place**: whether a real person's home (a
  friend's, family's: MrDriver is for Robin's brother, who lives in Norrköping) may be shown, and how the game uses
  real shop names and addresses. MrDriver's answer (Robin's yes to the plan's assumptions, 2026-11-04): real shops by
  name while the game is private; the family's own home never marked; a house on his street to buy instead.
- MrDriver, 2026-11-05, for group 1: **who plays it and how old**: a young player bumps a lot and needs a how-to
  screen, a "back to the road" button and cheap repairs; the balance follows the player, not the developer.
- MrDriver, 2026-11-04: when the first message answers most of group 1, the shell comes first and the rest is asked
  at the end. (It also said "all questions in plain words in the chat, never `AskUserQuestion`"; Robin asked for the
  questionnaire in Drok on 2026-11-20, and the guide's step 4 now says when each is used.)
- Drok, 2026-11-20: **all rounds as a questionnaire** (choice boxes, four questions a page, the recommended choice
  first; the guide's step 4). Robin's first message came from a brainstorm and listed "Decided", "Suggestions (not
  decided: ask me)" and "Still open": each suggestion became a question with the suggestion as the recommended
  choice, and none went into the brief before he had picked. He picked the recommended choice in 13 of 16.
- Drok, 2026-11-20, for group 3 (with 10): **a game fought in real time** (an action RPG, a grinder): a target with
  auto-attack, or swings the player aims himself; the class's first skills and how many buttons the first build
  gets; which hand holds the phone. **When the way of steering is itself the open question, the first build is a
  control test**: one field, one kind of monster, the ways to steer on a switch, before chapter 1. Robin asked for
  exactly that; the rules know only "walk there", "push this way" and "that is my target", so three ways cost an
  evening.
- Drok, 2026-11-20, for group 3 (with 12): **a game with loot and a long grind**: how loot is picked up (walking
  close or a tap); what death costs in numbers (a share of the money carried, or all of it with a bank that keeps
  savings); how harsh a failed upgrade is (costs a slot, or can destroy); whether timers (rare spawns, bosses) run
  on the real clock while the game is closed; whether a collection book gives bonuses or only records.
- Drok, 2026-11-20, for group 4 (with 18): **when the look named in the first message and a later answer
  disagree**, ask the theme again before anything else, with "three stills, then pick" as one of the choices, and
  tell the Art Director at once to hold work on the old one.
- Zite2, 2026-11-06, for group 1 (with 3): **when the game starts from another game** ("use Zite in another
  direction, but keep the old game"): what is copied (the game folder without `node_modules`, builds and the
  database; the studios without renders and scratch; a GitHub link or not; the git history or a fresh repo), what
  carries over unchanged (the world, the classes, the gear, the look, the sound), what is replaced (the way it is
  played), and whether the studios' names are new. Robin's answers that day: "Copy only what you need"; "Do what makes
  sense"; new names from the template. When the way of playing is itself the open question, chapter 1 is a few
  playable mock-ups on one link, each the smallest version of one way, and Robin picks after playing them.
- MrDriver, 2026-12-06, for group 1 (with 2): **a driving game** has a starter, `starters\driving-3d`
  (`--platform driving-3d`): it drives in a made-up town on the first evening, and a real town is one line and one
  command. Ask with it: **which places** (real towns by name, or the made-up one first; each about 2 km² to start,
  a whole city later); **what he does there in chapter 1** (drive free, jobs between places, races); **which
  vehicles first**, and whether real makes are named or look-alikes with made-up names; **phone, computer or
  both** (the stick or the pedals on a phone, W A S D with gears on a computer: both are in the starter);
  **traffic and people** from the start or later; whether a hit costs anything; who plays it and how old.
- MrDriver, 2026-12-06, for group 3 (with 11b): **places he names that the map may not name** (a school, a bath
  house, a shop): ask for the street with the name, in the same round. MrDriver looked for a sweet shop that the
  chain's own list did not have in that town.
- MrDriver, 2026-12-06, for group 3 (with 11): **several maps that belong together** (a city, its islands, its
  marsh): one name in the list with its parts to choose, driven between by a ring at each map's edge; real places
  far apart are not made one map. Say so when he asks for them "joined".
