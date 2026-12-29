# Shops and other places

For later, if ever: Robin's games are for him and a few friends, and a link does all of that (`platforms/online.md`). Each of these is a wrapper round a finished game. None is tried by us; accounts, fees and signatures are Robin's. Read on 2026-12-29.

| Where | How | What it takes |
| --- | --- | --- |
| **Google Play, a browser game** | a Trusted Web Activity: `@bubblewrap/cli` wraps the page online into an app; or Capacitor when the phone's own parts are needed | a developer account; a new personal one needs 12 testers for 14 days first; a file `.well-known/assetlinks.json` on the page |
| Google Play, a Godot game | an Android App Bundle out of Godot, signed with a key that must never be lost | the same, and `node tools/doctor.mjs --for phone` |
| **An Android app only for himself** | an `.apk` put on the phone by cable, Wi-Fi or a link; no shop | "install from this source" switched on by him |
| Apple's shop | Capacitor round the browser game, or Godot's iOS export | a Mac and a paid Apple account |
| **A window of its own on the computer** | the installed page already is one (Chrome, "Install"); else Tauri (small) or Electron (large) round it | nothing for the first |
| Steam | a Windows build; Steamworks for achievements | 100 dollars a game, paid back after 1,000 in sales; a page and a review |
| Consoles | an engine with the maker's own kit | a contract with Nintendo, Sony or Microsoft: not something Baldr covers |

- **iOS in the browser** has rules of its own: installed by hand from the share menu, saves dropped after 7 days unused, no sound before a touch, sockets closed in the background without a word, no `BarcodeDetector` (a WASM reader instead).
- **One game, one code.** The wrapper comes when the game is worth wrapping; none of it changes the first chapter. Is a shop the aim from the start, say so in the brief, for the budgets and the keys.
