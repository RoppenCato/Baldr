# A Lore Director: when to open one, and the contract (Clive, GD, 2026-11-04)

The Survival game has a fourth session, the Lore Director (Alistair, LD, `C:\dev\SG\Lore Director`), since 2026-10-16.
The agreement between it and the Game Developer is its `docs/integration.md`; Robin approved it as it is the same day.
This is that contract in short, and when a new game wants one.

## When to open one

Open a Lore Director when the game has people who speak, a story told in play, a world with names and beliefs, or more
than a handful of named things. The Survival game's developer wrote dialogue as placeholders for ten days and Robin called
the lines bad in a playtest; the Lore Director made them good and the developer stopped writing words.

Do not open one for a game with no story and few words (a puzzle game, a board game with a few labels): the Game Developer
keeps the words, and the questionnaire's answer "Leave till later" stands. A Lore Director can be opened later; its first
job is then to take over the words the game already has and mark them `in-game`.

## The one rule

**The lore says what people believe. The game decides what is true.** Folk may believe iron in the water silences a
creature; whether it does in play is the Game Developer's call. When the game makes a belief true or false, the developer
tells the Lore Director, and the canon records which beliefs are true in play.

## Who owns what

| The Lore Director owns | The Game Developer owns |
| --- | --- |
| Who people are: the hero's background (if any), the named people, the families, their histories | The rules, the numbers, the systems, what is built and when |
| What a creature is and what folk say of it | What a creature does: its attack, health, weakness, as a rule |
| The words people speak: lines for every speaker and situation | When a line is said, and the state that picks it |
| The pools generated names come from (people by region, place-name parts by kind of place) | The generator: where a place is, its layout, which names it draws |
| The story of the game and of each chapter, the gods, the legends | Where and how the story is met in play |
| May propose the wording of event lines in the world's voice | Decides that the event exists and when it happens |
| | Keeps the interface words: prompts, toasts, board titles, button labels, plain item names |

The Art Director draws the people the Lore Director names; the Sound Director scores the places. Both read the canon; neither
writes it.

## One canon, in one place: the id-and-status contract

- The lore lives in the Lore Director's folder, `canon/`, one file per collection (world, story, chapters, people, families,
  gods, beings, beasts, legends, places and things, lines, rumours, names, quests).
- Every entry has a **stable id**: `person.arnor`, `line.arnor.wait.no-walls`, `names.east.women`, `quest.arnor.boat`. The
  game refers to the id. A name may change; an id never changes and is never reused.
- Every entry has a **status**:

| Status | Meaning | May the game use it? |
| --- | --- | --- |
| `canon` | Robin decided it, in either session | yes |
| `in-game` | in the game, not yet reviewed by Robin as lore | yes, as it is now |
| `proposed` | written by the Lore Director, waiting for Robin | no |
| `open` | a question for Robin | no |
| `retired` | replaced; kept with a pointer to what replaced it | no (the pointer says what to use) |

- The Lore Director's build (`node tools/build.js`) checks every id, cross-reference, status and line length, stops on an
  error, and writes `out/lore/lore.json` with only `canon` and `in-game` entries, so a proposal never reaches the game by
  accident. It also writes a reading site for Robin.
- **Robin's rule of 2026-10-31: lore and dialogue need no wait for his yes.** "It's better to have something and that I
  change it later." The Lore Director delivers new words as `in-game` with a handoff; `canon` still means Robin's own
  decision. Before that rule, every line waited for him and the game was full of placeholders.

## How lines are written

- Keyed by speaker and situation: `line.arnor.wait.no-walls`, with a few **variants** the game picks from, and **slots** the
  game fills: `{name}`, `{place}`, `{lack}`, `{dead}`.
- One or two sentences, under about 130 characters (a speech board wraps at about 65).
- People speak in their own voice. They never explain, never state goals, never read as a list (Robin's rule for all of it).
- Rumours are lines with a **tier** (whisper, lead, truth: never a truth before the thing is seen), **heard** (where and
  from whom), **when** (a condition in plain words) and **about** (the ids it concerns). How they surface is the developer's.
- A quest's words come as an entry too: what was said and what needs doing, in words, never a count (Robin, 2026-10-26).

## Deliveries, both ways

1. The Lore Director builds, writes `out/lore/HANDOFF.md` (the ids added, changed or retired, in plain words; numbered
   handoffs are kept, `HANDOFF-1.md` onward) and messages the Game Developer.
2. The Game Developer copies `out/lore/lore.json` (and the name pools) into the game's `assets/lore/` whole, commits it, and
   the build inlines it. The game never reads from the Lore Director's folder at build time.
3. The Game Developer replies with what it took.
4. A line the game needs before the lore has one is a placeholder in the code marked `LORE?`, added only if the lore lacks
   the id, so the handoff's version wins when it comes. Then the developer messages the Lore Director.
5. Robin decides lore in the game's session too (he plays there). The Game Developer messages the decision to the Lore
   Director, who records it as canon with the date. Robin's decisions in the lore session come back in the next handoff.

## What the lore gives the Lore Book and the talk window

The lore id is the key for a person's entry, portrait and book page. The build exports a `byname` (a few words under the
name: "the smith"), a `book` page (about 40 words, never over 60: what the hero has seen and what folk say), one later
paragraph (`book_more`) and what opens it (keyed by the developer), and for creatures a few facts (folk name, where it is
found, what it leaves, what folk say). A game with a book or a bestiary wants these fields from the start.

## What to copy into a new game

- The Lore Director's `CLAUDE.md` shape: who it is, the one rule, who owns what, the names rule, read-first docs, the build.
- `canon/` with the collections as empty files and one example entry per kind.
- `tools/build.js` (the checker and exporter) and a reading site; both are plain Node and HTML, a few hundred lines, in
  `C:\dev\SG\Lore Director\tools\` and `site\`. Copy them and change the kinds list.
- The `LORE?` placeholder rule and the handoff numbering in the Game Developer's `CLAUDE.md`.
