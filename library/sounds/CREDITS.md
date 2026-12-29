# Where the library's sounds come from, and what one may do with them

Everything here may lie in a public repository, be changed and be used in a game that is sold. A game copies the lines of what it
uses into its own CREDITS.md: **the seven recordings by name at the top of `driving/CREDITS.md` must be named** (Creative Commons
Attribution), the rest only deserve it. Two sources have a condition: **W** may not be sold again unaltered (here every piece is
cut, filtered and layered; in a game that is no matter), and the Park Service (**G**) asks to be named.

A sound's `from` in its `set.json` lists the letters below. "reckoned" means made by arithmetic in one of our own scripts.

| Mark | Who and what | Licence |
| --- | --- | --- |
| **B** | Joseph Sardin, BigSoundBank (bigsoundbank.com): rain, thunder, wind, steps, rowing, stones, fire, water, slaps, glass, horses, a steam train | CC0 |
| **W** | Mo'ad, Wood Chopping Sound Pack (yuralria.itch.io/wood-gathering-sound-pack): axes, felling, branches | the author's words (page read 2026-12-29): any project, store and share as you like, no credit needed; "The only thing you can not do with it is re upload it for sale unaltered." |
| **R** | rubberduck, 100 CC0 metal and wood SFX, 80 CC0 creature SFX 1 and 2 (opengameart.org) | CC0 |
| **K** | Kenney (kenney.nl), Impact Sounds and RPG Audio | CC0 |
| **I** | Independent.nu, sent in by qubodup (opengameart.org): 35 wooden cracks and hits, 8 wet impacts | CC0 |
| **P** | qubodup, Punch (opengameart.org) | CC0 |
| **H** | HaelDB, male grunts and yells (opengameart.org) | CC0 (also offered as OGA-BY 3.0; taken as CC0) |
| **A** | AntumDeluge and Department64, Tree Creaking (opengameart.org) | CC0 |
| **J** | jasinski, Beach Ocean Waves, cut by qubodup (opengameart.org) | CC0 |
| **N** | Still North Media (Ben Jaszczak, Brian Nelson), Medieval Sound Effects: Weapon Textures (opengameart.org) | CC0 |
| **U** | USC Cinema, SSE Library: Weapons (archive.org) | CC0 |
| **Q** | remaxim and qubodup, 3 melee sounds (opengameart.org) | free for any use (public domain, CC0 or WTFPL) |
| **G** | US National Park Service, sound gallery (nps.gov): a cannon, small under `western/guns/heavy_shot` | public domain; asks to be named "NPS" |
| **O** | drum samples that ship with Sonic Pi 5 (freesound.org contributors, listed in its samples' README) | CC0 |
| **S** | Versilian Studios (Sam Gossner, Simon Dalzell), VSCO 2 Community Edition and Versilian Community Sample Library (github.com/sgossner): every instrument in the music | CC0 |
| **M** | made on Robin's computer by the model MiDashengLM-Gen (`tools/soundbox.py`) | ours; the model is Apache 2.0, and its makers forbid military use |
| **E** | made by the model ACE-Step 1.5 Turbo from our own recording of our own notes | ours; the model is MIT |

## The packs

| Folder | Made for | From |
| --- | --- | --- |
| `world/` | Skargard (2026-12-28 and 29), taken over by `library/tools/collect-sounds.mjs` | each sound's `from` in its set's `set.json`; most are cut and layered from several |
| `western/` | Shooter (2026-12-23 to 29) | **B, K, R, I, P, H, N, O**, the swings **Q**, a knife in wood **W**, `heavy_shot` also **G**; shaped noise of our own in the shots |
| `music/calm/`, `music/songs/` | Skargard; our own tunes, played by scripts | **S**; in `title` the strings, the choir and the keyed fiddle are **E**; the singers in `rite` are reckoned |
| `music/western/` | Shooter; our own tunes, played by scripts | **S** |
| `driving/` | MrDriver (2026-12-22), cut anew by `library/tools/collect-driving.mjs` | sixty recordings from Freesound, CC0 and CC BY, each by name in `driving/CREDITS.md` |
| `survival/` | the 2D Survival game | `survival/free/CREDITS.md` and each set's `NOTES.md` |
| `zite/` | Zite | the same recordings (each set's `NOTES.md`), and Sonic Pi |

**Not taken, and why:** Stable Audio 3.0 (a licence with conditions, for the owner to accept), ControlFoley (not for sale),
HTDemucs (its weights are for research only).
