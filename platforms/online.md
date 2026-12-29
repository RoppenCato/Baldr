# Playing online, away from home

Why Robin wants it: to play his own games himself, at work or on a train, and to let a few friends in ("They are public to make it easy for me to publish for me to play online myself", Robin, 2026-12-29). So the first thing is **one link that always works on his phone and on another computer**. Shops and strangers come last (`platforms/stores.md`).
Prices, limits and pages were read on 2026-12-29.

## Which way

| The game | The way | Address | Tried |
| --- | --- | --- | --- |
| **A browser game** (three.js, Phaser, canvas) | **1. Cloudflare Pages** | `https://the-name.pages.dev` | yes: Zite, MrDriver, Drok |
| The same, and every push shall put it online by itself | **2. GitHub Pages** | `https://<owner>.github.io/<repo>/` | yes: the Survival game |
| **A big Godot game on his own phone or laptop** | **3. Streaming from the home computer** | none: an app | not tried |
| A Godot game on another computer, or for a friend | **4. A zip** | a GitHub Release, or handed over | the zip yes, the Release no |
| A small Godot game as a page | GitHub Pages (2); its engine is too large for Cloudflare | | not tried |
| Friends only, behind a password | 1 with `--password`, or an itch.io page (5) | | the door in Node only |
| A look for an hour, from a game still being made | 6. A tunnel | changes each time | yes: Zite |

The tool for all of them says what it would do, and does nothing before it is told: `node C:\dev\Baldr\tools\publish.mjs --to cloudflare --project the-name --folder "C:\dev\The Name"`; `--build` builds and checks here; `--yes` sends.
**Before anything goes out, the finished page is opened once in a hidden browser**, from a folder of its own as on the host; a file it asks for and does not get, or an error it throws, stops the publish. A game without a build step names what goes out in `package.json`, `"site": ["index.html", "src", "data", ...]`: a new folder the game reads from is added there.

## What only Robin can do

- Make an account, sign in, accept terms, type a password. The AI never does, in any window.
- **Say yes to each publish, in his own words, in the chat.** One ask, one publish; never on another chat's word, never because a commit landed. (With GitHub Pages he says it once, by switching it on: from then on each push is a publish. Tell him so.)
- When the app refuses the command, he is told plainly and gets it to run himself, one line with full paths. No way round it is looked for. It went through when he named the thing ("update the game online", "Publish"), and was refused when the AI began by itself (Zite, MrDriver).
- A permission rule for that one command in the project's `.claude/settings.json` makes it firmer. It is his to ask for by name.

To let a chat publish while he is away: the computer on and awake, the Claude app open, wrangler signed in. Try it once before a journey.

## 1. Cloudflare Pages: the first choice

Free, static, no server; 25 MB a file, 20,000 files, visits not counted. Once a game:

1. Robin: `npx wrangler@4 login`; a page opens, he says yes. `npx wrangler@4 whoami` shows whether it still holds. (Needs Node 22.19.)
2. Robin picks the name and runs `npx wrangler@4 pages project create the-name --production-branch main`.
3. The AI, when asked: the publish line above with `--yes`: tests, build, limits, deploy, and the check.
4. He opens the link on the phone and installs it (`platforms/phone.md`). The address goes into the game's `CLAUDE.md`.

**The check is part of the publish.** For about ten seconds the host gives out the old page, or answers for the new script with the page itself. The tool waits, a minute at most, until the page names the new script, it comes as JavaScript, and it is the same to the letter as in `dist/`. By hand: `--check https://the-name.pages.dev`.
Then open it twice, play a minute with `?mute=1`, and **write a line in the playtest book: the build's name, how fast it ran, what was not tried** (MrDriver).

- **A second address for what is not finished**: `--branch house` gives `https://house.the-name.pages.dev` (Drok). It is open to whoever has the link.
- **What a host does is asked of the live host once, before anything is built on it.** Cloudflare sends the whole file whatever part is asked for: a song started in its middle worked at home and began anew online (MrDriver). Long sounds are fetched whole (`engines/three.md`).
- A missing file is answered with the page, not with "not found". A loader must look at what it got.
- Cloudflare now points new sites to its Workers with static assets (same limits, an address on workers.dev). Pages works on and is what we know (mine).

**A password** (`--password`): a small door before every file (`tools/publish/password.js`), free up to 100,000 requests a day. Robin sets the word once: `npx wrangler@4 pages secret put PASSWORD --project-name the-name`; whoever types it is let in for a year on that device; with none set nobody is. Tried in Node, not yet on Cloudflare. The other way, with a code by e-mail, is Cloudflare Access: the project's Settings, Access policy; the main address is added by hand under Zero Trust.

## 2. GitHub Pages: online by itself at every push

Free for a public repository; 1 GB in all, 100 GB a month. The game's repo is public already, and `git push` is all it takes: no command that can be refused, and nothing needs to be signed in at home.

1. `node tools/publish.mjs --to github --folder "..."` shows, and with `--build` writes, `.github/workflows/pages.yml` **at the root of the repository** (one inside `Game Developer/` never runs).
2. Robin, once, on github.com: the repository's Settings, Pages, Source: "GitHub Actions".
3. Commit and push. The run stands under "Actions"; some minutes later the page is new. Then `--check`.

- The game lies under `/<repo>/`: every path relative, `start_url: './'` and `scope: './'` in the Vite config. The tool looks for both.
- **A calm version beside the daily one**: the Survival game put `main` at `/dev/` and a branch `alpha` at `/alpha/`, moved only when a chapter was approved, with a start page linking both.
- A Godot game: the workflow fetches the engine and the export templates on GitHub's computer, so nothing of 1.4 GB is needed at home. Not tried: read its first log.

## 3. Streaming the home computer: for a big Godot game

The game runs at home, picture and sound are sent, thumbs and keys come back. The full picture of a strong card on a phone or a thin laptop, all saves in one place. It needs the computer on and awake, and a good line both ways. **None of it tried by us**; the facts are from the makers' pages.

| | What it is | For |
| --- | --- | --- |
| **Moonlight** on the phone or laptop, **Sunshine** at home | free, open source, made for NVIDIA and other cards. Pair the two at home on the same Wi-Fi first. From outside: Tailscale on both devices (simplest and closed to others), or opened ports in the router | the best picture; the first to try (mine) |
| Steam Link | free; add the game to Steam as "a non-Steam game", pair at home, play from outside too | if Steam is running anyway |
| Parsec | free for one's own use; an account; also on phones | a laptop at work; a friend who joins in |

- Robin installs them, signs in, and allows them through the firewall. A company's network often shuts them out: try from the phone's own line.
- **The game must be playable by thumbs or a gamepad then.** Mouse and keys on a phone's glass are poor; a small gamepad for the phone, or a laptop, is what makes it good. Letters must be read at phone size: an "interface size" in the settings.
- Windows' sleep off while away (Settings, Power), or the computer woken by Moonlight.

## 4. A zip

`--to zip`. For a Godot game it holds Godot's own program beside the game's data: unpack, double click, Windows warns once of an unknown maker ("More info", "Run anyway"). To reach it from anywhere: Robin adds it to a **GitHub Release** of the game's repo (2 GB a file, no limit on fetching). Saves lie on each computer by itself.

## 5. itch.io: a page for friends, with a password

A page of the kind HTML plays in the browser (a zip with `index.html`, 1,000 files, 500 MB, 200 MB a file); of the kind Downloadable it holds the Windows zip. **Restricted** with "Also allow a password to view page" is a real door; Draft has a secret link; Unlisted is only not listed. `--to itch --page robin/the-name` packs it; Robin drags it onto the page, or signs in once with itch.io's `butler` and the tool sends it. Its frame is another address with its own saves, and the full-screen button must be on. Not tried.

## 6. A tunnel, for an hour

`cloudflared tunnel --url http://localhost:5173` (56 MB, no account) prints an address that shows the game running here until the window closes. New address each time; for a look, not for keeping. On the same Wi-Fi no tunnel is needed: Vite prints `http://192.168.x.x:5173/`. That link lives only while the server does: ask it before giving it to him.

## Updating, and the old page that stays

An installed game answers from its own store and fetches the new one behind his back: **by itself the first opening after a publish shows the old build, the second the new**, and in between it may ask for files that are gone (empty pictures, Zite). `starters/phone-pwa` has the cure, proved by `npm run installed`: take its `client/src/boot.ts`, `update.ts` and the service worker's part of `vite.config.ts`. In a game without it tell him: close it fully, open it again. What the cure does:

- Before the game starts, ask `registration.update()` and wait 4 s at most; when there is a newer one, show "Getting the new version", wait until it is in (45 s at most), reload once, never twice within two minutes.
- Show the build's time in the settings, so that "which one do you see?" has an answer.
- `globPatterns` in the Vite config names every kind of file the game needs (`json,jpg,webp,ogg,mp3,glb`), or it breaks without the net and asks for files of the old build.
- A service worker does not run in the browser pane on localhost: try it on the live page.

## Saves

- **A save belongs to its address.** At home, on the page, on the phone, in the itch.io frame: each has its own. Tell him before he plays for hours on the wrong one.
- **Build "Take my save along" before he asks where his hero went:** in the settings, a button that copies the save as text, and one that reads it. Zite packs it into the link itself (`#move=...`, squeezed; read before the game starts, then the address is cleaned).
- Every save has a version, and the page online can always read an older one. A save that a newer build has written is not opened by an older page: say so instead of breaking it.
- One hero on all devices needs a small server; or stream (3), where there is only one save.

## Friends in the same world

Zite: a small Node server with SQLite on Robin's computer, reached through a tunnel; the page online is given its address (`?server=wss://...`). It works while his computer is on, and the address changes when the tunnel starts anew, so a file online tells the new one. What makes it possible later is done from the first day: rules with no screen, the client sends intents, every action has an id.
The rest is a chapter of its own: `platforms/both.md`, "Playing together".
