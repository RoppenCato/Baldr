# Music: tunes he hums, made on this computer

Three ways to make it, all free, silent and offline. What decides is the tune: "I like it a lot; missing a memorable tune, so that you
remember the song and start humming it" (Robin, 2026-10-15). Sound effects: `craft/sound.md`.

## 1. Which way

| Way | Take it for | Its limits |
| --- | --- | --- |
| **The library**, `library/sounds/music/` | the first evening: 35 quiet pieces for thirteen moods and places, a title, journeys, village, night, cave, danger, battle, a rite, three quick western songs | Nordic and western |
| **1. The band:** a song written as rows of signs, played on recorded instruments. `studios/Sound Director/music/band/` | **every song that is to stay.** Our tune, our chords, exact bars, loops without a seam, any bar changed in 20 seconds | no singing; solo strings and brass a little stiff |
| **2. Soundbox** (the model ACE-Step 1.5 Turbo): `python tools/soundbox.py music "words" 60 out.ogg` | a sketch in a minute to settle the kind of music with Robin; **playing our own tune anew** with a real string orchestra or a choir (`cover`) | cannot be told a tune; never a true loop; one listens for wrong notes |
| **3. Sonic Pi 5:** `studios/Sound Director/docs/pipeline.md` | electronic, chip and synth music; Robin playing with a pattern live | real time; needs an awake sound device; its flutes and strings sound made |

The best so far joins the first two: the band plays the tune, soundbox plays the same tune as strings and choir, the two are laid over each other. Skargard's title is made so.

**What Robin has loved:**
- "The new music and sounds are great." (2026-12-28, Skargard's: way 1, the title with way 2 over it)
- "Yeah this is the kind of music I want." (2026-12-28, Shooter's three quick western songs, way 1; hear them: `library/sounds/music/western/`)

## 2. The band

```
node "studios/Sound Director/music/band/play.js" village quick-hands      20 s a song, silent; .wav and .ogg in the studio's work/music/
```

A song is a small file: `songs/village.js` (calm) and `songs/quick-hands.js` (snappy) are there to copy; the signs are explained at the top of `play.js`. It takes the tempo, the chords
(`F A# F C`, major and minor), rows of strokes for whoever accompanies, a tune as `c5:1 a4:0.5` (note : beats), held chords (`pad`), and sections with one thing changed in each.
Players: 73 kinds, 433 recorded notes, all free (CC0, `notes/notes.json`); the guitar and the whistle are made in code (`hands.js`):

- *tunes:* flute, recorder, recorder_low, whistle_wood, ocarina, oboe, clarinet, bassoon, fiddle, trumpet, horn, trombone, cello, and a whistling man
- *under them:* harp, piano, piano_soft, dulcimer, kalimba, psaltery, chimes, glock, pizz, guitars, organ, violins, violas, cellos_many, horns
- *below and beside:* bass, low, big drums, frame drums, war drum, timp, snare, shaker, tambourine, claps, boots, anvil, sleigh bells, men's "huh"

**Why it sounds real:** each note is a player's own, at its measured pitch, brought to one level; no two strokes alike (a seeded stray of some ms and dB); one hall for all; the end of the song rings
into its beginning, so there is no seam to hide. After a run read its table: every bar's loudness (a bar 4 dB under its neighbours is a hole) and the level, -18 LUFS.
**A new instrument:** single notes from VSCO 2 Community Edition or VCSL (github.com/sgossner, both CC0): cut, level, measure the pitch, add to `notes.json`. **Their octave names differ between
instruments: trust the measured pitch, never the file's name.**

Skargard has the same idea in Python (`band.py`, `calm.py`, with numpy, and the whole VSCO and VCSL on disk): wider, two channels, for one who wants the last bit. It notes tunes as `F5:q. E5:e r:h |`.

## 3. Soundbox

`python tools/soundbox.py check` (is it here), `setup --songs` (says what it would fetch, some 6 GB, and waits for a yes). A minute of song takes 9 to 25 s on an RTX 5070 Ti; close large programs
first, Windows must have 12 GB to promise it. Only one at a time.

**From a sentence.** Order the words: "instrumental", the kind of music, each instrument *and how it is played*, one word on the recording, key, tempo, the mood last, "no vocals". One kind only.
These two worked as sketches:

- "instrumental, Scandinavian folk, solo wooden flute carrying a clear singable melody, celtic harp arpeggios, warm string section, upright bass, light shaker, bright summer meadow, F major, 118 bpm, no vocals, seamless loop"
  (F major came, at 110; the loop did not)
- "instrumental, viking battle music, huge real war drums from the first bar, war horn melody, low strings, D minor, 124 bpm, heroic and thrilling, no vocals, no synthesizers" (124 came; two thirds of its strength lay under 125 Hz: a rumble on a phone)

**Always wrong in them:** silence at both ends, thin places, clipped tops, a tempo a little off. `music ... --bpm 96 --key "C major" --loop` looks for the best join by itself (one asked for at 96 stood at
95 and closed at 16 bars); then hear whether it is a loop or only nearly. "seamless loop" in the words does nothing.

**Playing our tune** (`cover`): render the tune alone with the band (`SOLO="flute" RAW=1`), then

```
python tools/soundbox.py cover tune.wav "words" out.ogg --stay 0.15 --near 1 --bpm 66 --key "G major"
```

- **`--stay`** how much of the tune is held: 0 loses three notes in ten; **0.15 keeps the notes and lets the instrument change**; from 0.35 everything stays as it was, the old instrument too. `--near` 1, or 0.5 for a freer solo.
- **One group at a time**, laid over each other afterwards. Words that worked:
  - "instrumental, large string orchestra, violins, violas and cellos playing legato with warm vibrato, slow and noble, lush, breathing together, real live recording in a concert hall, no drums, no piano" (near 1, stay 0.15 to 0.25)
  - "wordless women's choir singing ah, soft and warm, many voices, a cappella, no words, no instruments, Nordic, recorded in a stone church" (near 1, stay 0.15 to 0.25)
  - "solo nyckelharpa, Scandinavian keyed fiddle with ringing sympathetic strings, slow expressive melody, unaccompanied, close real recording in a timber hall" (near 0.5, stay 0.15)
- **Give it eight beats of the song before the start and after the end**, and cut them away: that closes the loop.
- **Check the notes** against the score: nine of ten stood within 8 cents; one came 100 ms late and was moved back by hand.

The model's licence is MIT, and what it makes is ours. The program can also split a song into its parts, but that model is for research only: not in a game.

## 4. Writing one he remembers

1. **A hook of two bars on short notes**, one rhythm, a leap at its end, said twice with a changed ending. If it cannot be hummed from the written notes it is not one yet.
2. **Name the energy in numbers before the first note:** tempo, notes a beat in the busiest part, which bars have drums, what moves under a long note. Claude's own taste drifts to lullabies: "sounds too much lullaby; it should be
   more like Wind Waker, like you are traversing water and going on adventure" (Robin, 2026-10-15).
3. **Full from the start.** No slow build: "good from around 2:27" (2026-10-14). One drop and one return are the event of the song.
4. **One leads, one answers.** The hook leaves a hole, somebody else fills it. Nobody doubles for thickness; each has a register of his own: bass under E3, the busy middle, the tune from E4 up.
5. **New every 20 to 40 seconds**: another voice takes the hook, a second tune, a step up in key. A long song is the theme in new colours: "to not grow tired of it, and to also make you remember the theme tune" (2026-10-15).
6. **Calm is not empty.** The same tune in warmer, lower voices, not fewer notes: of a version with holes, "did not like this ambient version; maybe a church or credits" (2026-10-14).
7. **The place's colour is in the tune and the mode.** A new place gets its own key, lead voice and rhythm, or it is "the meadows theme just with other instruments" (2026-10-14).

Tempos below are ours, the quotes his:

| Mood | What makes it | What spoilt it |
| --- | --- | --- |
| Adventure, sea | a horn or strings on a broad tune with great leaps over something that never stops running; 100 to 125 | flute, harp and bells together: the lullaby |
| Village, town | clarinet or fiddle, off-beats, major; 85 to 120 | the field's tune with other instruments |
| Night | the day's tune an octave down, soft piano or harp, the same tempo | taking notes away |
| Cave, dark, foreign | minor, a flat second, a slow heartbeat, a fifth held below; 50 to 70 | one major chord: "a bit too happy around 44 seconds" (2026-10-15) |
| Fight | a ramp of a few seconds, then real drums from bar one, a fill every fourth bar, strings and a horn above; 116 to 140; minor | a drum machine or a pulsing saw: "too much like some 80s retro cyber music" (2026-10-15); "I don't like the lyre for fighting" (2026-10-15) |
| Quick, western | guitars left and right that never rest, whistle and trumpet, claps in the holes, one drop to boots and hands, one step up; 100 to 120, minor | "I want them to be more catchy and snappy" (2026-12-27) of the slow ones |
| Funny and wrong | a circus organ on a sly tune in minor: "Clown is funny and creepy." (2026-12-27) | |

Notes that belong to the key, not to the chord of the moment, or "after 15 sec the tunes get weird" (2026-10-15). A climax is louder and fuller, not busier.

**A kind he likes, measured** (four songs of a western game from 1997 he named): minor, 104 to 116, 5 to 8 strokes a second under a slow broad tune, 4 to 9 dB between its quiet and its loud, something new each 20 to 40 s, under a fifth of its strength
below 120 Hz. When he names a song, measure it like this and write to the numbers, never to the notes.

## 5. The songs of a game

| When | Song | How it behaves |
| --- | --- | --- |
| first evening | **title** (the game's hook, 45 to 90 s) and **the place he plays in** | loops; comes and goes |
| second | night of that place; the town | the town's begins at its gate, crossfade 5 s |
| third | danger or battle; a find's short tune, a level gained (2 to 4 s) | in quickly, out slowly |
| then | each new land its own key, voice and rhythm; cave; boss (a ramp once, then a loop); victory; the end | |

- **Out in the world music comes and goes:** "do music a bit like in breath of the wild, where it comes and goes now and then. And we have it be more ambient." (Robin, 2026-12-28). Quiet pieces of 40 to 60 s, played once, then
  silence with wind and birds: 80 to 200 s by day, 110 to 260 by night, 45 to 110 in a village, 60 to 160 in a cave. Never the same twice running. This is `library/sounds/music/calm/` with each piece's `rest`.
- **An old-school online world** (Priston Tale's kind) is the other way: each field and town has a song that loops and is remembered; let it rest a minute after three rounds (mine, not tried).
- **Fights:** in Skargard "Skip combat music during combat" (Robin, 2026-12-28): what plays goes on, and nothing new begins until 10 to 25 s after. Ask him for each game.
- **One mix.** No layers that react to the game: "the music will just be what it is" (Robin, 2026-10-14).
- Crossfade 5 s from place to place, 1 s into a fight (Skargard).
- Level -18 LUFS, at least 12 dB under the main blow, and a slider of its own that starts at about a third.

## 6. How to work

1. Ask for the mood, the place, how long he stays there, and one song he likes.
2. **Any song asked for comes as three** (Robin, 2026-11-04): "Use different instruments. Around 1 min each" (2026-11-03). Different in lead, rhythm and key, not only in notes. A sketch may come out of soundbox; the one he picks is written for the band.
3. Measure: each bar's loudness, level, how much lies under 125 Hz, the join (`studios/Sound Director/tools/loop-joins.js`). Say in one line what to listen for.
4. Put them where he hears them in one press, with the names A, B, C. Write down his words.
5. When a tune fails in two dresses, the tune is the problem: drop it (2026-10-14).

**Files:** OGG, two channels, quality 6 for a loop (at 5 the join of a test song had a small step), about 1 MB a minute. On the web each song is fetched when its place nears; in Godot `.ogg` with loop on. The source, not the WAV, lies in git.
