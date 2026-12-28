# soundbox (now called Mirli): sounds made from a sentence

**https://github.com/mirli-ai/soundbox** (its page: https://mirli.app). Robin found it (2026-12-28) and asked for it to be in the template. Tried the same day in
the 3D Survival game by Doug, SD; Robin on that game's new sound, where its animals are used among recordings: "The new music and sounds are great."

## What it is

A free program on one's own computer: write what should be heard, and an open model on the graphics card makes the clip. It also makes songs, speech and
cloned voices, and splits a song into its parts. MIT licence. **No account, no key, no payment, and no sound or text leaves the computer**; its only calls out
are a check for a new version and a count of stars. It has a window, a web address, a command line and a server for assistants (MCP). The project was renamed
Mirli; the repository keeps the old name. Version 0.11.0 is the one tried.

## When to reach for it

After the common library and free recordings, for what neither has. All of this was measured on about 190 clips and two songs, none of it judged by a session's ear:

| Ask it for | Do not ask it for |
| --- | --- |
| **Animals:** a wolf's howl and snarl, gull, geese, crow, raven, songbirds, boar, deer, bear, cow, sheep, goat, hen | **Blows and tools:** an axe in wood came as a dull rumble with no crack, and the hit fell anywhere in the clip |
| **Water** along a hull, waves, rain on leaves (a recording was better for the last two) | **Footsteps** (drowned in noise), a man's grunts, a campfire, a whale, ice |
| **A sketch of a song** in a key and a mood; it can also continue, cover or repaint a song (its cover of a song of ours is not tried yet) | **A song with a given tune:** it cannot be told one, and its songs do not loop (silence at both ends, clipped tops) |

About one clip in three was clean. Always: nothing over 8 kHz, a floor of noise, a length only roughly the one asked for. So every clip is cut, cleaned and
levelled like a recording before it goes in a set.

## The models

| Model | For | Size | Licence |
| --- | --- | --- | --- |
| `audiocpp-midashenglm-gen` | effects, places, animals; 16 kHz, one channel | 3.1 GB | Apache 2.0, with its makers' ban on military use |
| `audiocpp-ace-step` | songs, 48 kHz stereo | 5.8 GB | MIT |
| `audiocpp-stable-audio-3-sfx` | effects at 44.1 kHz, said to be sharper; **not tried** | | Stability AI Community License, free under a million dollars a year, with conditions: **Robin's to accept, never the AI's** |

Each model has its own licence, shown before it is fetched. Read it, and write it in the set's credits.

## Using it

**With a window:** the installer from https://mirli.app/download/ (Windows asks once, for it is not signed). Installing it or fetching a model is a download: name it and its size, and wait for Robin's yes.

**Without a window** (how the AI uses it), in a folder that is not in git; its own code is read before it is run:

```
git clone https://github.com/mirli-ai/soundbox && cd soundbox && npm install
export MIRLI_DATA_DIR=<a folder beside it> MIRLI_UPDATE_CHECK=0 HF_HUB_DISABLE_TELEMETRY=1
npx tsx server/src/cli.ts model install audiocpp          # the engine the models run in
npx tsx server/src/cli.ts pull audiocpp-midashenglm-gen
npx tsx server/src/cli.ts --port 17555 --no-ui
```

Then one clip is one request, and the answer is the WAV:

```
curl -s http://127.0.0.1:17555/api/render -H "Content-Type: application/json" -o howl_1.wav \
  -d '{"model":"audiocpp-midashenglm-gen","prompt":"A wolf howls long in the distance at night in a forest, clean recording","duration_s":7,"seed":1,"keep":false}'
```

(Answer 429: it is busy, ask again in some seconds.) 38 clips of 2 to 8 seconds took 71 seconds on Robin's card, a minute of song 20. It holds about 5 GB of
the card while a model is loaded: stop it when done, and never while Robin plays.

**On Robin's desktop it stands ready**, with the first two models, in `C:\dev\SG 3D\.claude\worktrees\sound\studios\sound\work\` (`sh mirli.sh --port 17555 --no-ui`): use it from there, change nothing in it.

## How to ask

- Say **what is heard**, not what it is for: "A single herring gull calls over a quiet beach, clean recording, no waves", not "beach ambience".
- Name the material, the action, how near, how dry. Ask for four (seeds 1 to 4), measure them, throw away three.
- **Never play them aloud while choosing.** Measure, then give Robin two or three to pick from, beside a plain recording if there is one.
