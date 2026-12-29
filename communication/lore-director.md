# A Lore Director: when, and the contract

Open one when people speak, a story is told in play, or a world has names and beliefs that must hold together (Robin, 2026-11-04: "rarely"). Skargard's developer wrote placeholder lines for ten days and Robin called them bad; a Lore Director made them good.
Without one the Game Developer keeps the words, by the rules under "Lines" below. One can be opened later; its first job is then to take over the words the game has.
It is a chat of its own (`<game>/Lore Director`), or for a few dozen lines one helper with this page as its brief.

## The one rule

**The lore says what people believe. The game decides what is true.** Folk may say that iron in the water silences a creature; whether it does is the Game Developer's call, who tells the Lore Director when a belief becomes true or false in play.

| The Lore Director owns | The Game Developer owns |
| --- | --- |
| who people are, families, histories, gods, legends | rules, numbers, systems, what is built and when |
| what a creature is and what folk say of it | what it does: attack, health, weakness |
| the words people say, for every speaker and situation | when a line is said, and what picks it |
| the pools names are drawn from, by region and kind of place | the generator that draws them |
| the story of the game and of each chapter | where and how it is met |
| proposals for the wording of events | interface words: prompts, boards, buttons, plain names of things |

The Art Director draws the people it names, the Sound Director scores the places; both read the canon, neither writes it.

## One canon: an id and a status

Files by kind (people, places, creatures, lines, rumours, quests, names), each entry with an **id that never changes** (`person.smith`, `line.smith.wait.no-walls`) and a **status**:

| Status | Meaning | In the game? |
| --- | --- | --- |
| `canon` | Robin decided it | yes |
| `in-game` | in the game, Robin has not judged it | yes |
| `proposed` | written, needs his word first | no |
| `open` | a question for him | no |
| `retired` | replaced; points to what replaced it | no |

A small build script checks ids, references, status and line length, stops on an error, and writes one file with only `canon` and `in-game`. **Words need no wait for his yes**: "Its better to have something and that i change it later" (Robin, 2026-10-31): they come as `in-game`.

## Lines

- Keyed by speaker and situation, two to four variants each, with slots the game fills: `{name}`, `{place}`, `{lack}`, `{dead}`. Tried with the longest word in each slot.
- One or two sentences, under 130 letters. Each has a voice of its own. Nobody explains, states goals or reads a list aloud.
- A place is named only when it can be seen from there or has a sign (`lessons/screen-and-input.md`).
- **Rumours** have a tier (`whisper`, `lead`, `truth`: never a truth before the thing is seen), `heard` (where, from whom), `when`, `about` (ids).
- **A quest**: what was said and what needs doing, few words. Whether progress is counted on the screen is the game's.
- For a book or a talk window from the start: `byname` (a few words under the name), `book` (about 40 words), `book_more` and what opens it.
- **A line the game needs before the lore has it** is a placeholder marked `LORE?`, used only while the id is missing, and a message to the Lore Director. Count the marks before a chapter closes.

## Handing over

1. The Lore Director builds, writes a numbered handoff (ids added, changed, retired, in plain words), commits, sends a message.
2. The Game Developer copies the built file whole into the game and commits it. The game never reads from the studio's folder.
3. He answers with what he took and which lines nobody can hear yet for want of a system.
4. What Robin decides about people or words in the game's chat is passed on with the date, and becomes canon.
