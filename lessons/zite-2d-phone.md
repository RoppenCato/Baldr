# What Zite taught (Miles, GD, 2026-11-04)

Zite is Robin's co-op board world game on the phone, at `C:\dev\Zite`: a 2D board of spaces and paths from a raised
camera, fights as their own side-view screen, four classes, lands by level, a shared world on a server on Robin's PC.
Phaser 4 and TypeScript, built with Vite as an installable PWA; the rules a pure function tested in Node; a Node server
with SQLite behind a Cloudflare Tunnel; three studio sessions (Miles, GD; Mitch, AD, who took over from Perry, AD on
2026-11-01; Nigel, SD). It began on 2026-10-31 and was playable to its ending on 2026-11-02.

Numbered lessons, one paragraph each, with the why. "(Robin, date)" marks his decisions; "mine" marks the Game
Developer's own choices. The long record is the game's `docs\state\` and its commits.

## What worked

1. **The game is a pure function.** `rules\` has no rendering and no network: `apply(state, action, rng, now) →
   { state, events }` over a seeded random stream, with every action carrying an id and a player. The client sends
   intents ("roll", "move to 1234", "cast Fireball"), never results; whatever holds the state rolls the dice. Solo play
   is the same code with the state held locally; the shared world is the same code with the state held by the server
   (one region actor per land, applying actions one at a time; a fight room per live fight). Co-op needed no rewrite,
   and every rule is testable in a millisecond: 500 tests run in under four seconds.

2. **Bots that play the whole game.** `tools\sim-full.ts` plays a class from level 1 to 30 with a sensible fighter
   (heals when low, keeps buffs up, guards as its class wants), many seeds, and prints walls (where a class dies),
   gold, gear worn, set bonuses on. A balance pass is "run the bots, read the walls, edit numbers in `rules\data\`".
   The same seed with the same build replays a fall (`BUILD=`, `FROM=`, `DEATHLOG=1`, `FIGHTLOG=a-b`).

3. **Rules as data.** Classes, abilities, enemies, gear, sets, uniques, dungeons, the world and its roads are JSON in
   `rules\data\`, with `_about` notes beside numbers that need a why. Balancing is editing numbers; a test says what the
   data must hold (every enemy has a role and a move; every set has five pieces; every creature has a voice).

4. **Saves versioned from day one.** `STATE_VERSION` with a migration each step (45 steps in five days); a save that
   cannot be read gives null and the character screen, never a crash. The account is the save on the server; the phone
   only caches.

5. **Three named sessions that message each other.** Names with tags (Robin, 2026-10-31), the studios deliver into
   their `out\<name>\` with a NOTES.md and a picture into the chat, the GD copies the folder whole and commits. "Ask
   Mitch and Nigel directly; they have my permission to make decisions" (Robin, 2026-11-01) made the studios fast. A
   peer's message is never Robin's approval; his word comes in his own chat.

6. **Docs split by system from the start.** `CLAUDE.md` holds the direction and the rules of working; `docs\state\`
   one file per system (rules, client, server, world, protocol, art, sound, pages), read before a change and updated
   after (the skill `system-state`). The Survival game's single CLAUDE.md had reached 253,000 characters.

7. **Chapters as level ranges, each ending in an alpha** (Robin, 2026-11-01): a chapter is an area's levels finished
   in game and art, done when every line of its "done when" is true on a phone. Art may run one chapter ahead. The
   plan per chapter (`docs\plan-chapter-1.md`) lists each step with what it needs from the studios and when.

8. **Phone first, judged at 412 by 915.** The browser pane's mobile preset (show the pane first: a hidden pane does not
   render), screenshots cropped at full size, and Robin's own phone as the final judge through the LAN link
   (`http://192.168.0.43:5173/`) and the public site (Cloudflare Pages). "Tell Robin exactly how to test a thing."

9. **The world as a graph from a seed.** Coarse cells → regions by distance → spaces and paths, the pretty detail laid
   on top last; every client lays the same world from the seed; only what changes (town HP, who is where, traces) comes
   from the server. Paths and forests must feel natural: never a perfect circle (Robin, 2026-11-02).

10. **Sound budgets confirmed by the GD** (Robin, 2026-11-01): OGG sprites per wave, the title loop under 1 MB, a land's
    music under 6 MB, the first load under 3 MB. The Survival game's sound library first for every effect; only what it
    lacks is made new. Test with `?mute=1`.

11. **Self-contained code pieces in the cloud** (Robin's credits), one per branch with tests; the pane, pictures and the
    phone need the local session. At 90% of the weekly limit every session switches to Opus (Robin, 2026-11-01).

## What went wrong, and the rule each left

12. **The art direction was scrapped after a week** (Robin, 2026-11-01: "scrap the whole art direction, besides the
    shell"). Words and written review lists never converged; every round moved proportions and style to answer the
    last note. Rule: one still first, agreed on a picture at phone size, before anything moves; concepts as two or
    three real, different stills; when Robin loves one thing, measure why and copy that.

13. **Code-painted characters hit a ceiling; AI-made sheets flicker.** Shapes drawn in canvas read as dolls; sheets
    from a picture model had no two frames agreeing. Rule: a paper doll from one approved painting (cut into parts,
    animated from pose data), or the hybrid hero: one skeleton with slots, inked parts plus raster parts on pivots, so
    worn equipment shows (Robin, 2026-11-01).

14. **"More, not new."** Asked for more of a thing Robin liked, a redesign came back and he did not want it. Rule: keep
    the screen he likes; name any redesign as a choice before making it (2026-11-02).

15. **The shops overwhelmed him** (Robin, 2026-11-03): every piece by kind on one phone screen. Rule: a phone screen
    shows a few things; a rotating stall of a few pieces, new ones every ten rolls, beat the full list.

16. **The sims blamed the game for the bots' faults.** A Wizard fell 55 times with 24 mana potions in its bag, because
    the bot never drank one and its rule order matched the fire rotation before the heal. Rule: when the sims show a
    wall, check the bot before the game; log the deaths with the bag and the mana.

17. **A guard that paid only on luck.** Brace gave mana only when a blow landed, so a Rogue who made blows miss got
    nothing (Robin, 2026-11-04: "It should give mana even if there's no hit"). Rule: a choice's reward is for choosing
    it; tell the player what each choice gives, in the guide, with the real numbers.

18. **The land's gate boss reused as its world boss** (Robin, 2026-11-04: weird, "since he is also the boss at the
    end"). Rule: a creature met as one thing is not reused as another; each land its own.

19. **Sound packs keyed two ways.** A land's voices were looked up by its id, the pack was named by the land's name, so
    a whole land was silent for days. Rule: one key, and a test that every creature has a voice in a loaded pack.

20. **Restarting the server while Robin played** ("Cant start the game"). Rule: back up the database, restart when he
    is not mid-session or say so, and let the client reconnect on `visibilitychange` and `pageshow`.

21. **The service worker served the old build** after a deploy; the deploy itself is refused to the AI (Robin's
    Cloudflare login). Rule: Robin runs the deploy command; the AI checks the live bundle's hash against `dist`, and in
    the pane calls `registration.update()` then reloads.

22. **Shell quoting broke edits and one command tripped a safety check.** Rule: edits as small node scripts with a
    CRLF-aware replace that throws when the old text is missing or doubled; tests run from the project root (a run from
    `rules\` gave ENOENT on fixtures).

23. **Text overflowed a phone's message box** (three lines in a two-line box). Rule: a character budget per box, checked
    at phone size, with the real font.

24. **"Cant start the game" had no picture.** Rule: when Robin reports a fault, ask which link and what he sees, and
    test both the dev link and the live site before changing anything.

## What I would do from day one

25. The pure rules, the seeded rng, the versioned save, the purity test and the bots before the second screen.
26. The three studios named and messaging from the first week, with the protocol in the root `CLAUDE.md`.
27. One still of the hero on the first ground at phone size, agreed, before any set of anything.
28. Chapters with checklists from the first commit, and an `autonomous.md` list for the nights.
29. The public site and the LAN link from the first playable build, with "how to test" in every message.
