# Sound: effects and places that are good from the first evening

Nobody but Robin can hear. A Claude makes sound by taking good recordings, measuring them against a sound he already likes, and
giving him two or three to pick from. Music has its own page: `craft/music.md`.

## 1. The order to work in

1. **The library first:** 1,300 sounds with their level, length, licence and how late they are loud. **Find one by a word:** `node library/tools/find.mjs roar monster`
   (`--quick` for what answers a press, `--loop`, `--json` for a script). To hear them: `library/sounds.html`. `world/`, `western/` and `driving/` are the newest and best. Robin: "whenever you need a new sound, check
   if those could be used" (2026-11-01); of the set `world/` comes from: "The new music and sounds are great." (2026-12-28).
2. **A free recording.** Robin: "it might be easier to get better sounds that way" (2026-10-20). He picked the plain recording over a
   layered version nine times of nine (2026-10-24).
3. **Soundbox**, for living things and crowds that neither has: a sentence becomes a sound on this computer (section 3).
4. **Layers of recordings**, when no single one does what the moment needs: a parry, a shot, a spell (section 4).
5. **A synthesizer alone** only for menus and tones. His word for synthetic blows: "The sounds of the sword swing are all bad", "missing
   the mark on all of them" (2026-10-15). A body with a pitch (a sine, a bell, a plucked string) is what makes a blow sound fake.

**The free sounds decide the design, not the other way.** Find and measure the recordings first, then build what they can feed: a player
for engines both pulling and coasting was built, and no free recording had both (MrDriver).

## 2. Free recordings: where from, and what is allowed

| Source | Good for | May a script fetch it? |
| --- | --- | --- |
| OpenGameArt (rubberduck, qubodup, HaelDB; Kenney's packs lie there too) | wood, metal, steps, creatures, yells | **no**: its robots.txt asks AI tools not to. Robin fetches by hand |
| BigSoundBank (Joseph Sardin, CC0) | weather, water, stone, horses, bells | **no**, its ai.txt says the same |
| Freesound | everything; engines, crashes, places | needs a sign-in for the full files: Robin |
| Internet Archive, Wikimedia Commons | old libraries (USC's weapons, CC0) | yes; look for CC0 |

- Read a site's robots.txt and ai.txt before the first file. Every download is named to Robin (what, how large, whence, licence) and
  waits for his yes. Never sign in or accept terms for him.
- Take **CC0** or "any use, may be passed on". CC BY works too, but then the name must stand in the game's credits. Not "non-commercial",
  not "no redistribution": the repo is public. Write the origin and licence down the same hour, never later.
- One pack hides duplicates; levels between packs differ by 30 dB; many files begin with 20 to 70 ms of silence. Measure each file, cut at
  its true start and level it before anything is built from it.

## 3. Soundbox: a sound from a sentence

`python tools/soundbox.py check` says whether it is on this computer; `setup` tells what it would fetch and how large, and waits for a yes.
Then `sound "words" out.ogg --takes 6 --seconds 5`, or `list asks.txt folder` for many. Free, nothing leaves the computer, silent. 19
clips took 17 seconds with their measures (RTX 5070 Ti). The model is MiDashengLM-Gen: one channel, **nothing above 8 kHz**.

**Good at** (some 800 clips measured, about one in three clean): wolves, gulls, geese, crows, ravens, songbirds, boar, deer, bear, cow, sheep,
goat, hen; crowds, a market, a tavern; monsters' throats; water along a hull.
**Better from recordings:** rain, waves, wood cracking. **Bad at:** axe in wood, blows, footsteps, a man's grunts, a campfire, ice, a whale, an owl, a
woodpecker, picking berries (it gave noise, speech or music).

Words that worked, to copy:

- "A wolf howls long in the distance at night in a forest, clean recording, others join in"
- "A single herring gull calls over a quiet beach, clean recording, no waves"
- "A flock of wild geese flying overhead honking, far, clean recording"
- "a cow mooing once in a quiet meadow, close recording, clear low moo"
- "one sheep says baa, trembling voice, low and calm, dry close recording, silence behind"
- "a busy outdoor market, many people talking at once, murmur, calls, no music, no traffic"
- "people talking and laughing in a small wooden tavern, cups on tables, indoors, no music"
- "a huge monstrous beast roars, very deep throat, long, close, silence behind"

**How to ask:** one sound in one whole sentence, not keywords. What is *heard* (the thing, what it does, how near, in what room), never what it is for:
not "beach ambience". End with "clean recording", or "dry close recording, silence behind", and "no music". Ask for 4 to 8 seeds and throw most away. The
same words and seed give the same sound, so keep a good seed and change one word.
**Always after:** they begin late (0.3 s is common) and are sometimes cut off while they still sound; `soundbox.py` cuts, levels, packs and says
so. For a crowd lay three or four over each other, one backwards, so no word can be made out (Skargard).

## 4. Building an effect

A blow is up to five layers, each with its own job and its own part of the range:

| Layer | Says | Where | How long |
| --- | --- | --- | --- |
| attack | that something hit | everywhere, bright | 1 to 10 ms |
| body | what was hit | 150 Hz to 1.5 kHz | 50 to 200 ms |
| weight | how heavy | under 100 Hz | 50 to 150 ms |
| pieces | what flew off | 2 to 8 kHz | 10 to 60 ms each, a little late |
| tail | the place | | almost none; the game adds the room |

- **Set the body first**, fit the rest to it. One layer owns the lows; take them out of the others.
- **The attacks fall on the same millisecond**, or it sounds like two hits. Only the pieces may come late.
- **A hit's slap, 1 to 4 kHz, is its loudest moment.** All body reads as "a bump"; what Robin wanted was "a sharp fleshy slap" (2026-10-16). Numbers:
  attack under 5 ms, centre 800 to 1600 Hz, under a fifth of its strength below 250 Hz, 150 to 250 ms long.
- **A swing is a low "whoom" that rises to the contact**, not a hiss: 300 to 400 Hz, up 38 dB in the last 50 ms, gone 40 ms after (measured on
  swings Robin made himself). No narrow filter sweeping over noise.
- **A parry** is the reward of the fight and may ring: "There also needs to be a nicer sound for the parry" (Robin, 2026-12-28). A **warning** before a blow is
  quiet: it "should be more subtle" (the same day).
- **A shot** is a crack, a blast, a thump and a roll away; near and far are two files, not one turned down (Shooter).
- **A thing that breaks:** the break, then its pieces falling 0.25 to 0.6 s after (Shooter).
- **Wood and stone** differ most in where they ring; 500 to 630 Hz tells them apart (Shooter).
- **What is far is dull**, not only quiet: a low filter that closes with the distance (Godot's from 6 kHz).

Tools, in `studios/Sound Director/tools/`: `sfxkit.js` (cut, filter, stretch, layer and measure in Node, no installs), `sfx-level.js` (levels a set),
`sfx-ogg.js` (packs it), `sfx-measure.js`. For one file: `python tools/soundbox.py finish IN OUT`, and `vary IN OUT --takes 4`.

## 5. What repeats must vary

- **Four or more takes of anything heard often** (steps 5 to 8, one foot a file; hits 3 to 6), one for what comes once a minute. Never the same
  one twice running; the pitch strays 5 % and the level 1 dB each time.
- A sound heard a hundred times an hour sits a few dB under what he first liked, and is dull on purpose.
- The same name again within 0.02 s is not played; for a beast's bark wait 0.45 s, or a pack that starts up together is one great noise. At most four voices of a name, 24 of
  the hero's own and 24 from places in the world (Skargard).
- Under your own shot or blow let the hit answer 0.15 to 0.3 s later, or it is not heard (Shooter).

## 6. Levels

1. **Every file at its best level** (peak -1 dBFS, or -3 when packed), and **a number beside it, `gain`, that says how loud the game plays it**.
   Balancing is then editing numbers.
2. **One anchor.** The sound of the game's main act (the sword's hit, the shot) is 1.0, all others are measured against it: a step 18 to 20 dB under a shot, music
   at least 12 under, the wind some 30 under (Shooter).
3. **Weigh as an ear does.** Plain strength counts low thumps too high. `soundbox.py measure` and `sfx-level.js --weighted` take the loudest twentieth of a
   second, lows down, the upper range up. A file with two sides reads 3 dB too high against one channel.
4. Music about -18 LUFS, never clipped. Four sliders in the settings: all, music, effects, places.

**On time.** A sound that answers a press is loud within 0.03 s, or the hand feels a slow game. No ear is needed: look at **`loud`** in `library/sounds/index.json` or in what `find.mjs` prints:
seconds from the start of each take until it is really heard (70 percent of its loudest 5 ms). `brute_roar` begins with a breath and is loud only after 0.24 to 0.54 s: right for a beast that rouses itself,
wrong for a BOO under the thumb.

1. **Take another**, or only its quick takes: `find.mjs hit --quick` names them.
2. **Else cut the game's own copy**, one number a take, `loud` less 0.02: `python tools/soundbox.py finish IN OUT --cut 0.225 2.4`. It is the same in every engine and does not tick
   (`brute_roar_1`: loud after 0.02 s then).
3. **Or begin it later**, with a `skip` for each file in the game's list of sounds. `node library/tools/late.mjs <folder>` lists a game's late ones; with `--index` and `--for "step_*"` it writes the `skip` into a Godot starter's index,
   which `src/snd.gd` reads; `web-3d` measures by itself what `QUICK` names. (A foot in snow was heard a quarter of a second after it stood.) In the others (`browser-2.5d`, `side-scroller`: `src/sfx.js`; `small-2d`:
   `src/base/sound.js`; `web-3d`: `src/snd.js`; `driving-3d`: `src/audio/bank.js`): `source.start(when, skip)`. In Phaser (`phone-pwa`, `client/src/sound.ts`): `play(key, { seek: skip })`. In Godot (`src/snd.gd`): `a.play(skip)`.
   It counts in the file's own seconds, whatever the pitch. If it ticks, let the gain rise over 5 ms, or cut as above.

A blow that lands later than the press is the other way round: start the sound `loud` seconds **before** the contact, and its loudest moment falls on it.

## 7. Places and distance

- **Do not make an endless bed for everything.** For a board game Robin said "Nah we dont need ambient sound" (2026-11-03): ask. In a world one walks in,
  a place is a quiet bed (wind, water, leaves) and single sounds now and then: a bird, a gull, a creak.
- **Beds** come from where they are: hold the sea's loop at the nearest shore, never inside the ear (4 m off at the least). Crossfade two takes so that no loop is recognised.
- **Distance (Skargard):** full strength within 7 m, half for every doubling, and each sound has its own reach: thunder and geese 90 m, a howl or a crow 45, a blow 14,
  a hen 4. Snow swallows a third of it.
- **Indoors** everything from outside goes through a low filter; a cave gets an echo. One bus for each, switched as he goes through the door.
- **What is not seen is heard from its side.** Test it with the listener turned a quarter each time.

## 8. Loops

- A bed holds nothing one remembers: no single bird in it, or it comes round like a clock.
- Fold the end over the beginning (`soundbox.py finish IN OUT --loop`, or `loopOf` in `library/tools/sound-lib.mjs`, which looks for the length where the end best
  matches the start). Filter before the fold, touch nothing after it.
- **An MP3 is not a loop:** its decoder may put silence at the start. Pack loops as OGG. If it must be MP3, keep a tenth of a second of the loop before and after
  it in the file and loop a stretch inside, by points kept as data (MrDriver).
- **Check the packed file, not the master:** Vorbis at low quality leaves a step at the join. `node "studios/Sound Director/tools/loop-joins.js" FILE` marks it; quality
  6 mended a song that ticked at 5. A loop under 1.5 s goes round twice in its file, for ffmpeg and Chrome cannot trim an OGG of one page (measured 2026-12-29).

## 9. Engines, and other things whose pitch moves

`library/sounds/driving/`: twenty engines, each one to six recorded loops at steady revs, and `engine.js`, which plays them all at once, each sped up or slowed to
the engine's revs (0.45 to 2.6 times), and lets the two nearest be heard. The same serves a windmill, a saw or a ship's sail.

- **A recording's revs are in its notes.** Every note of a four-stroke engine is a multiple of its cycle (two turns), so revs = 120 times the lowest common step.
  Three files named "idle" stood at 2,100. `node library/tools/sound-cut.mjs FILE --comb` reads it, `--steady` finds where the pitch holds, `--shape` draws the loudness as a row of digits.
- Write the note that proves the revs in the recipe, and check after cutting that it is still there (`library/tools/collect-driving.mjs` does).
- A stretch where the revs climb can be played back so they stand still (`follow` and `steady` in `sound-lib.mjs`).
- Keep the old sound made in code under each recorded one until its file has come: nothing waits for a file.

## 10. Working deaf

1. **Get a reference Robin likes** before making anything: a sound of his, a film, a game, or one from the library he has praised.
2. **Measure both** (`python tools/soundbox.py measure NEW --against REF`): when it begins, how fast the attack, how long, how loud as an ear weighs it, how its strength
   lies over the range, how far up it goes. Mend the largest difference first. Measure single recordings *before* layering them.
3. **Offer two or three by letter**, the plain recording among them, in the order the game plays them, and say what differs. His pick goes in, the rest into an archive.
4. **Put each where he can try it in one press:** an arena, a sound board, a key in the test menu.
5. **Write his words down** with the date. A sound turned down twice needs a new idea, not a third dressing.
6. **Never play anything aloud while working.** Render to files; test the game with its sound off (`?mute=1`, or `--audio-driver Dummy` in Godot).
7. Say plainly what nobody has heard yet.

## 11. How many a first chapter needs (mine, from what the games ended with)

Skargard ended with 485 names in 1,950 files. Take these first, nearly all are in the library:

| Kind of game | The first evening | Then |
| --- | --- | --- |
| **Any** | menu open, close, press, refuse; a thing taken, a thing given; a title song, one place's music | saved, level gained, a find's short tune |
| **Survival, adventure** | steps on 4 grounds, jump and land; swing, hit, hurt, death; axe in wood, tree falling, pick on stone; fire, wind, sea; 5 birds and beasts | doors, chests, building, eating, night, rain, each beast's own voice |
| **Role play, MMORPG** | the above; 3 weapons with swing, hit and block; each monster's step, breath, warning, blow, hurt, death; coins, bags, a quest given and done, a level gained | each spell its charge, cast and hit; a town's murmur, smithy, inn; portals; a boss's own song |
| **Shooter** | each gun near, far, empty and loading; bullets in wood, stone, flesh, air; steps; hurt | doors, glass, horses, a train |
| **Driving** | one engine, road, wind, tyres, two crashes, a horn | an engine a car, gravel, passing cars, radio |
| **Board, cards, puzzle** | a piece moved, a card turned, a die, a turn begun, a win, a loss | each rare event its own short tune |

## 12. Files, sizes and the engine

- **OGG Vorbis everywhere**, 48 kHz (44.1 is fine): one channel and quality 4 for effects, two channels and 5 to 6 for music. WAV masters stay out of git.
- **On the web:** a first load under 3 MB; short sounds in one packed file per kind, under 1.5 MB, 50 ms between them; each song fetched when its place nears. **Sound cannot start
  before the first press.** A long sound that must start in the middle is fetched whole and played from memory: some hosts (Cloudflare Pages) send the whole file whatever part is asked for; ask the
  live host before building on it (MrDriver).
- **On a phone** a sound with nine tenths of its strength under 250 Hz is gone. Cut roars at 330 Hz and add a crack or a breath in the middle.
- **In Godot:** `.ogg` loads as it is (`AudioStreamOggVorbis.load_from_file`), so a folder with a `.gdignore` spares the importer thousands of files; but then an exported game is
  **silent** unless that folder is packed or lies beside the program (Skargard). `starters/godot-3d/game/src/snd.gd` is the player: takes, distance, buses, music.
- Names say what is heard, then the take: `step_grass_3.ogg`, `hit_leather_1.ogg`. One JSON a set: files, gain, loop, length, origin.

## Common mistakes

| What happened | Why | Do |
| --- | --- | --- |
| Every blow sounds like a toy | a synthesizer's tone as its body | recorded wood, metal, flesh |
| "a bump" | no slap between 1 and 4 kHz | make the slap the loudest moment |
| Steps like a machine gun | one file | 5 to 8 takes, never twice running |
| One great noise when a pack attacks | all bark in the same frame | a gap and a cap for each name |
| Doors tick as he goes in | the low filter opens to 20 kHz and closes | call 16 kHz open (Skargard) |
| The hit is heard before it is seen | silence at the file's head differs | cut at the true start, note where the peak lies |
| The roar comes after the scare | the take swells for a quarter second | `loud` in the index; section 6 |
| A tick every eight seconds | the packing, not the loop | `loop-joins.js` on the packed file |
| Perfect in the editor, silent in the export | files the importer never saw | test the exported game once, early |
| An hour on a sound nobody wanted | no reference | ask for one, or show three |
