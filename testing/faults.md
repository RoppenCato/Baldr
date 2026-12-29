# A fault, from found to closed

## Writing it down

One table for each round, worst first. Written for one who was not there.

| What a player meets | How to get it | Where | Tried |
| --- | --- | --- | --- |
| **He sees out through the wall**: the eye stood inside thick walls | the command that puts him there; or the steps | the file, once it is known | yes (seen wrong, then seen right) / read (only found in the code) |

- **In the player's words, not the code's.** "The door on the hill cannot be opened from inside", not "collider mismatch".
- **Worst first**: 1. the game stops, or something is lost; 2. he cannot go on; 3. he does not know how to go on; 4. it looks or feels broken; 5. small things.
- The round's page has five parts: **Mended**; **Left**, each with what you would do and whose it is; **Tried, no faults** (what, how much of it); **Not looked at** (honest: this is the most useful part); **Rules made on the way** (to `lessons/`).

## Closing it

1. See it yourself first. Cannot? Say so, with what you tried; do not mend a guess.
2. Claim it in the list ("Ross, GD"), so that nobody else mends it too.
3. Find where it comes from, not where it shows. When the same fault may lie in others of its kind, look at all of them.
4. A test that shows it; then mend; then the test is green, and the picture is right in the same place.
5. Run what lies beside it. Commit with what the player met and why it was so.
6. **States**: to fix, built, checked. Only Robin says checked. A change to a checked thing makes it built again.

Twice mended and back again: stop, write what is known, and let a helper who has not seen your two tries read for the cause.

## Robin's notes

His words go in word for word, with the date, into `docs/playtests.md`:

| Note | Found | Done | Rule |
| --- | --- | --- | --- |
| "Enemies are too many and attack you too fast." (Robin, 2026-12-24) | one shot woke the whole street | who hears, who sees, who is called: three limits | at most two strike at once |

- Answer each, also those you did not do. Unsure what he meant: say what you took it to mean, or ask one question, with a picture.
- He wrote that something is slow, wrong or gone: find out **where he was and which link or version** before anything else.
- End the round with a short numbered list of what to look at next time, in the order he will meet it. He answers with the numbers that fail.
- He asks for something the game already has: something hides it. That is the fault.

## His spoken reports

The game records what he says (N, talk, N), with pictures, the place and the save; Whisper writes it out on his own computer. The part and how to put it into a game: `modules/report/README.md`. When he says **"read my reports"**:

1. `python tools/reports.py`: the new ones, with the words the machine was unsure of. Look at each one's pictures (`sheet <id> <file.jpg>`): he often says "that thing there".
2. Tell him what you understood: a list by topic, few words each, and what you are unsure you heard right. Small and clear things need no yes; go on.
3. Write them into `docs/` as a table: number, what (with his words where they matter), who, state. The recordings do not last, his words do.
4. Load the save it carries (a copy) or stand where he stood, and see the fault.
5. Mend, test, then `python tools/reports.py mark <id> mended "the answer he sees in the game"`.
6. When the mending is in the version he plays: `python tools/reports.py clear` takes the mended ones away. "Good" and "again" are his alone.

**`reports/` is private**: his voice, his saves. Never committed, never quoted beyond his words about the game, never sent anywhere.

Many reports at once are split by system, not by number: one owner for the menus, one for the sound (`communication/agents.md`).
