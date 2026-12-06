# The guide: setting up a new game from this template

**Who this is for.** The AI in a fresh chat whose folder is a new game. `START_HERE.md` (copied into that folder) or the
`/new-game` skill brought you here. Robin wants, after a short setup with questions: a working shell of a game, three
studios that talk to each other (a Game Developer, an Art Director, a Sound Director), the docs and checklists to work
through, the chats open, and a summary. You do the setup, then you become the game's **Game Developer**.

The template folder is `C:\dev\2D game template` (Robin, 2026-11-04). It was built on 2026-11-04 by Miles, GD (Zite, a
2D phone board game) and Clive, GD (the Survival game, a 2.5D computer browser game), from what those two games taught.
Robin's own words in it are marked "(Robin, date)"; the two developers' choices are marked "mine" or by their names.

## 0. Read first, all short

1. `principles.md`: what every game follows. Non-negotiable unless Robin says otherwise.
2. `communication\protocol.md`: how the three studios talk and deliver. It is copied into every game.
3. `questions_startup.md`: the questions, in order, with their suggestions.
4. `names.md`: the studio names to pick from and the ones already used.
5. `lessons\common-mistakes.md`: the mistakes both games made, each with its rule.
6. Once the platform is known: `platforms\phone-pwa.md`, `platforms\browser-desktop.md` or `platforms\phone-3d.md` (a camera in a 3D world; both
   of the first two if unsure), and the matching `lessons\zite-2d-phone.md`, `lessons\survival-2.5d-browser.md` or
   `lessons\mrdriver-3d-real-towns.md` (a 3D game, a game on map data).
7. `summary_template.md`: what you say at the end.

Do not read the studio templates (`studios\`) or the starters (`starters\`) in full: you copy them. Read a studio's
`CLAUDE.md` once the folders exist, to know what each studio will do.

## 1. The repo

Robin starts a GitHub repo for every game. If his message gave a link, use it. If it gave none and he did not say he wants
no GitHub, ask for the link in the first questionnaire (one question, with "No GitHub for this game" as a choice). In the
game folder: `git init` if there is no `.git`, the remote, and the first commit after the shell runs (step 5). Commit
messages say what changed and why, in plain words, and end with the attribution line the session's instructions give.

## 2. The names

Pick three names from `names.md` that are not in its used list: classic British or American men's names, very typical
(Robin, 2026-11-04). Add them to the used list there with the game and the date. Each name carries its studio's tag
whenever it is written: "Arthur, GD", "Henry, AD", "Walter, SD". Robin may rename anyone at any time.

## 3. The folders

Run the setup script; it copies the template, fills the placeholders and prints what it did:

```
node "C:\dev\2D game template\tools\new-game.mjs" --game "The Name" --folder "C:\dev\The Name" --gd Arthur --ad Henry --sd Walter --platform phone-pwa --repo https://github.com/RoppenCato/the-name
```

`--platform` is `phone-pwa`, `driving-3d` (a driving game in towns from map data, 3D), `browser-2.5d` or `none` (no
starter yet; see step 5). For the two Vite starters (`phone-pwa`, `driving-3d`) add `--port` with a dev port no other
game holds on this PC (Zite 5173, MrDriver 5174, Drok 5178): the script sets it in the Vite config and both
`launch.json` files, and the preview port a thousand below it (Drok, 2026-11-20). It makes:

```
<game>\CLAUDE.md                 the root brief: the studios, the names, Robin's rules, the protocol (from root\CLAUDE.md)
<game>\<Game>-brief.md           the design: Robin's decisions with dates, the open questions (from root\brief.md)
<game>\.gitignore
<game>\.claude\launch.json       the dev server for the browser pane, started from the root (the chat's folder)
<game>\Game Developer\           studios\Game Developer + the starter: the code, the rules, docs\, .claude\skills\
<game>\Art Director\             studios\Art Director: CLAUDE.md, docs\, tools\, blender\, viewer\ (moving.html, pick.html), skills
<game>\Sound Director\           studios\Sound Director: CLAUDE.md, docs\, tools\, library\, music\, sfx\, viewer\ (listen.html), skills
<game>\Game Developer\docs\platform.md   the platform's rules (platforms\<platform>.md)
```

It replaces `{{GAME}}`, `{{GAME_FOLDER}}`, `{{GD_NAME}}`, `{{AD_NAME}}`, `{{SD_NAME}}`, `{{PLATFORM}}`, `{{REPO}}` and
`{{DATE}}` in every text file it copied, removes `START_HERE.md`, and adds the names to `names.md` and a line to
`CHANGELOG.md` in the template. If a placeholder is left anywhere, the script says so; fix it by hand. **A Lore Director
is not set up** (Robin, 2026-11-04: rarely needed; only when necessary). When a game has many people who speak, names and
a story that must hold together, propose one, with `communication\lore-director.md` as the contract.

## 4. The questions

Ask them from `questions_startup.md`, in its order and in its groups, **as a questionnaire: the choice boxes of
`AskUserQuestion`, up to four questions a page**, the choice you would pick first and marked "(Recommended)", "Leave
till later" where there is room, his own words always possible (Robin, 2026-11-20, Drok: "Questionaire please", after
nine lettered questions in one chat message on his phone; he then answered four pages of four in a few minutes). Fit
each page's choices to what he answered on the page before. **One question, or one that needs his own words** (a
name, a setting, a reference) **goes in plain words in the chat** (Robin, 2026-11-04, FapleGlory: "Stop asking me
with buttons like that... Its better you ask me a question and i just respond via chat"; the reading that the two
rules split this way is Victor, GD's, from Drok). When an answer and an earlier decision of his disagree (Drok: "Dark
fantasy" one day, "Maybe vibrant pirate is a better theme" the next), write neither as decided and ask it first on
the next page.
The first group is asked before anything is built, because the platform decides the starter. **When his first message
already answers most of group 1** (the platform, the kind of game, the setting), do not ask the rest first: build the
shell, show it, and ask what is left at the end, numbered, so he has something to look at while he answers (MrDriver,
2026-11-04; Robin's rule: don't ask about everything).

- Write each answer into `<Game>-brief.md` as "(Robin, date)". A "Leave till later" goes into the brief's open questions
  and `Game Developer\docs\idea-bank.md`. A suggestion he picked is still his decision, written in his words.
- Add questions the game needs that the list lacks; put them into the template's `questions_startup.md` too, under the
  group they belong to, so the next game has them (Robin, 2026-11-04).
- Don't ask about everything (Robin's rule). The questionnaire is the asking. What it does not cover, you decide, mark
  "mine", and show.

## 5. The shell

1. The starter is in place from step 3 (`starters\phone-pwa`, `starters\driving-3d` or `starters\browser-2.5d`,
   merged into `Game Developer\`). Platform `none`: write the smallest page that draws one screen and read
   `platforms\other.md`. **A driving game** (a car in a town, real or made up) starts from `starters\driving-3d`
   (MrDriver, 2026-12-06): read its `README.md`, get the game's own town with its `MAPS.md` (one line and one
   command; ask Robin for the town by name before the first fetch, and which addresses in it may not be shown), and
   add what he asks for with its `EXPAND.md`. Another 3D game on a phone (flying, exploring on foot) takes the same
   starter for its bones (the scene, the chunks, the camera, the map door) and replaces the car. The browser starter is
   top-down; a side-scroller keeps its bones and rewrites `world.js`, `hero.js` and `game.js` into footholds, gravity and
   a side camera (FapleGlory, 2026-11-04, about an hour; its `Game Developer\src\stage.js` is the model). The old file
   goes to `archive\` with a README.
2. Install and check: phone: `npm install`, `npm test`, `npm run typecheck`, `npm run build`; driving: `npm install`,
   `npm test`, `npm run build`; browser: `npm test`
   (parse and duplicate checks, the bones tests). Every command must pass before you go on.
3. Start the dev server in the background, open it in the browser pane with `?mute=1` at the judging size (phone 412 by
   915 with the pane's mobile preset; computer at Robin's size from the platform doc), take a screenshot, send it into
   the chat with SendUserFile. Robin follows from his phone: a picture, never only a path. The pane reads
   `.claude\launch.json` in the chat's folder, the game's root: the script writes one there for the browser platform
   (FapleGlory, 2026-11-04). Drive the page with `?drive=1` and `Loop.step(n)` inside one call, never with held keys
   over real time (the window blurs and the page drops the keys). Check the port first: another game's dev server may
   hold 5173 (MrDriver took 5174 in `vite.config.js` and both `launch.json`), and the pane can report a port other than
   the one Vite took: read the preview logs for the real one before opening the page (MrDriver, 2026-11-04).
4. Give Robin the link to play it himself (the LAN link for a phone, the local page for a computer) and say exactly what
   to tap.
5. First commit and push.

## 6. The docs and the plan

From the answers, fill the game's docs (the forms are in the copied files; keep their shape):

- `<Game>-brief.md`: the one line, where it is played, the kind of game, every decision dated, the open questions.
- `Game Developer\docs\chapters.md`: chapter 1 is the smallest playable loop (move and act, or whatever the game's core
  is); the later chapters as headlines only. Robin, 2026-11-04: chapters from the start, even when there is one, so the
  work is split into parts that each end in something playable.
- `Game Developer\docs\plan-chapter-1.md`: the checklist of chapter 1, each item with its sub-items, who does it (GD, AD,
  SD), what it needs from the studios, "Built" and "Checked by Robin" boxes.
- `Game Developer\docs\autonomous.md`: what the Game Developer may do alone in a long session (Robin away or asleep),
  drawn from the checklist: anything that needs no decision of his. He asks the studios for pieces as he goes.
- `Game Developer\docs\tests.md`: what tests exist and how a change is checked. `docs\idea-bank.md`: the ideas and the
  open questions. `docs\art-demands.md` and `docs\sound-demands.md`: the first waves with their budgets.
- `Game Developer\docs\state\`: one file per system that exists now (the rules, the client), in the form of its README.
- `Game Developer\docs\playtests.md`: the playtest book, empty but for its form; `docs\lessons.md` with its felt-numbers
  table. Robin's first round of play (the shell from disk) is its first entry (Robin, 2026-11-04).
- The studios' `docs\direction.md` stay as templates with "(decide with Robin)" marks; their first sessions fill them.

## 7. The skills

They came with the studios (`.claude\skills\` in each). Read their descriptions; change the words to the game's own
nouns and names; delete one that cannot apply to this game; write one that is missing. A new skill that would serve any
game goes back into the template under the same studio.

## 8. The three chats

Ask in the last questionnaire: "Start the three chats now?" On his yes:

1. This chat becomes the Game Developer's: `mcp__ccd_session_mgmt__set_session_title` to "<GD name>, Game Developer".
   It keeps the game's root folder as its working folder, so it can commit the studios' drops.
2. Start the two studios with `mcp__ccd_session__start_session`: `initiation` "user_asked" (his yes), `context`
   "fresh", `cwd` the studio's folder, `use_worktree` false, `title` "<AD name>, Art Director" and "<SD name>, Sound
   Director". The brief for each, in your words: who they are, that `CLAUDE.md` in their folder and `..\CLAUDE.md` say
   how to work, where the game's brief is, and that the first thing to do is their first session as their `CLAUDE.md`
   describes it, ending with a hello to Robin saying what they will do first.
3. Put the three in a sidebar group named "<Game> game" (`mcp__ccd_sidebar__create_group`, then `move_sessions`).
4. If a start is refused, tell Robin how to open the chats by hand: a new chat in the studio's folder, first message
   "You are <Name>, AD. Read CLAUDE.md."

## 9. The summary

End with `summary_template.md` filled in: what kind of game it is, the challenges ahead (game, art, sound), suggestions
to improve the idea, the first step, and how to ask "what's next" from now on.

## 10. Feed back into the template (every game, and every chapter, not only the setup)

The template gets better with every game (Robin, 2026-11-04). Before the summary, update in `C:\dev\2D game template`:

- `questions_startup.md`: questions added, reworded, or found pointless.
- `lessons\common-mistakes.md`: a mistake made during the setup, with its rule.
- `names.md`: the used list (the script did it; check).
- `CHANGELOG.md`: one line: the date, the game, what changed in the template.
- A tool or a skill improved during the setup: the improved copy, if it serves any game.

After the setup it goes on (Robin, 2026-11-04, FapleGlory: "so that the game guide easily can create 2D sidescrolling
games too in the future with all the knowledge we're gonna learn"): the Game Developer keeps `docs\playtests.md` (every
round of Robin's play, his words, what was found, done, and the rule) and the felt numbers in `docs\lessons.md`, and at
every chapter's close runs the skill `harvest`, which moves what the chapter taught into `lessons\<game>-<kind>.md`,
the common mistakes, the questions, the platforms and the tools here, and proposes a starter when the game's bones are
worth one (a side-scroller starter from FapleGlory at its chapter 1).

The template is a git repo (`https://github.com/RoppenCato/2D_Game_Template`): commit there with a one-line message.
Push only if Robin says so.

## 11. Playing online: the public link, and who publishes (Robin, 2026-11-20, from Zite)

Robin asked for this section: how a game gets a link he can play on his phone away from home, and how the AI comes to
publish an update while he is away. It is for a game built to a `dist` folder (the phone starters). A page played from
disk publishes through GitHub Pages instead: `platforms\browser-desktop.md`.

**What the link is.** Cloudflare Pages, free, static: `https://<project>.pages.dev`. It serves the built game and
nothing else. No server runs there, so it is solo play unless the game's world has a home of its own online. It never
updates by itself: a push to GitHub changes nothing there.

**Setting it up, once a game.** The Cloudflare account and the sign-in are Robin's. The AI never types a login and
never makes an account.

1. Robin signs in once on the PC: `npx wrangler@4 login`. A browser page opens; he says yes there. The PC stays
   signed in after that. `npx wrangler@4 whoami` shows whether it still is.
2. The project is made once: `npx wrangler@4 pages project create <project> --production-branch main`. The name
   becomes the address, so Robin picks it.
3. The first publish, from the Game Developer folder:
   `npm run build && npx wrangler@4 pages deploy dist --project-name <project> --branch main --commit-dirty=true`
4. Check it: the live page's `main-*.js` or `index-*.js` name must be the one in `dist\assets`. Then open the link
   in the pane and play a minute.
5. On the phone Robin opens the link in Chrome and installs it from Chrome's prompt. After every later publish he
   closes the app fully and opens it again; it fetches the new build on the second open.
6. Write the address, the project name and the command into the game's `CLAUDE.md` and its state docs.

**A save belongs to its address.** The home link (`http://192.168.x.x:5173`) and the public link are two places on
the same phone, each with its own saves. A game Robin has played at home needs a way to carry its saves over (Zite: a
"Move all to the online app" button that packs them into the public link's address). Build it before he asks where his
characters went.

**Who publishes.** Publishing puts the game in front of anyone with the link, so the app's safety check looks at every
publish command the AI runs. What Zite saw:

- When the AI ran it because the work was done, or because another studio said so, the app refused it (2026-11-02 and
  2026-11-13). Then the AI gives Robin the command in a block with a Run button, and checks the live site after.
- When Robin asked for it in his own words in the chat ("update the game online"), the same command went through
  (2026-11-20). His ask is what gives the access. Nothing was changed in any setting.
- MrDriver saw the same on 2026-11-10, and one thing more: Robin had asked for the game online ("Update MrDriver so
  i can play it online away from home"), and the app still refused both making the project and the publish. It let
  the publish through when he asked for the command itself ("Can you these types of commands moving forward?"). So
  the plainer the ask names the publish, the better; and making the project stayed his to run. The Run button's
  shell is cmd.exe: give him one command with full paths, no `cd` and no `;` to chain.

So, to let the AI publish, for example from his phone while he is away:

1. The PC is on and awake, the Claude app open, and the PC signed in to Cloudflare (step 1 above).
2. Robin writes to the Game Developer's chat that he wants the update online. One ask, one publish.
3. The AI builds, publishes, checks the live bundle against `dist`, and tells him to close and reopen the app.
4. The AI publishes only on Robin's own ask. Never on a peer session's word, never because a commit landed, never
   through another tool or another session when the app has refused it. A refusal is told to Robin plainly, with the
   command, and waits for him.
5. The check decides each time, so a yes today is not a promise for tomorrow. Before a weekend away, ask for one
   update as a test.

A firmer way, if Robin wants it: a permission rule for that one command in the project's `.claude\settings.json`, so
the app does not ask. It is Robin's to add or to ask for by name; the AI does not widen its own permissions. Use the
`update-config` skill for the exact wording, and keep the rule to the one deploy command of the one project.

## Rules while setting up

- Plain words, short sentences, no jargon. Robin's decisions "(Robin, date)"; yours "mine".
- Show, don't describe: every screen and picture goes into the chat with SendUserFile.
- Keep the repo light: no `node_modules`, no renders, no raw Mixamo files, no copies of other games' art or sound.
  Tools, scripts and lessons are free to take; a picture or a sound from another game is copied by the studio that
  needs it, re-levelled or re-finished, with its origin written down, never moved or renamed in the original.
- The studios never edit the Game Developer folder; the Game Developer copies a drop whole.
- Test with the sound off (`?mute=1`), judge at the game's size, and never reload a page Robin is playing on.
- When something in this guide does not fit the game, do what fits, say so in the summary, and change the guide.
- The public link is published on Robin's own ask only: section 11.
