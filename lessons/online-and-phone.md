# Mistakes: phones, browsers, links, servers, sites

The rule first, then what happened (the game). How to put a game online: `platforms/online.md`; phones: `platforms/`.

## The link he presses

- **A link is asked for an answer in the same turn it is given.** The app stops a chat's server when the chat has been quiet: "Also link doesnt work" (Robin, 2026-12-13, MrDriver), the same twice in a day (Drok). A home link lives only while the chat runs: say so, and give the public page when he is to play away.
- **The page he plays on never reloads by itself.** The dev server starts every open page anew when a file is saved: `hmr: false` for his (Drok).
- **"Cant start the game": which link, and what does he see?** Then try both yourself, before anything is changed (Zite).
- **One port for each game**, in the server's own file and in both `launch.json`. Another game held it, and the pane showed a blank page (MrDriver, Drok). The server's log tells the port it really took.
- **Before a thing waits for a login of his, look whether it is there already** (Drok waited all day for one).

## After a publish

- **It is out when the live page names the new script and that script, fetched, is the one in `dist`.** For a file it has not, the host answers with the start page and "200" (Cloudflare Pages: MrDriver, Zite). `tools/publish.mjs` waits for it (`platforms/online.md`).
- **Look at the second load.** The first one ran the old script with the new data (MrDriver). Data a new build reads must be readable by the build before it, and the page says its version.
- **An installed page keeps the old build** and asks for its old pictures, which are gone: art stayed empty (Zite). Ask for the newer build before the game starts (`platforms/online.md`, "Updating").
- **After a new kind of file, read the list of what the offline store keeps.** Pictures were kept, their data files not (Drok).
- **What the host must do is asked of the live host once, early.** The radio began in the middle of a song at home and at the start online: the host sends whole files whatever part is asked for (MrDriver). A long sound that begins anywhere is fetched whole.
- **Publishing needs his own words, each time.** Say who published only when you know (Zite).

## A phone

- **Upright it sees fifteen degrees to each side** (MrDriver): what matters is ahead, not beside.
- **Two thumbs, no more at once.** Gas and wheel at the same time could not be done; speed by taps and steering with the free thumbs could (Robin, 2026-11-04, MrDriver).
- **A finger covers what it presses.** Values stand above the hand.
- **It draws 90 or 120 pictures a second, or 30**: draw between the steps (`lessons/speed.md`).
- **Sound begins only after a first press**, and may be shut again when the page has been away: wake it on return.
- **The thumb and the keys are both there from the start**; whichever is used last leads.
- **Judge on his phone last.** The pane at 412 by 915 shows the layout, never the speed or the feel.

## A server with players on it

- **Back up, and restart when nobody plays**, or say so first (Zite). The client finds its way back by itself when the page is seen again (`visibilitychange`, `pageshow`).
- **The client asks, the server decides.** Send "roll", never "I rolled six". The same rules then run alone and together (`starters/phone-pwa`).
- **Kept in a private place**: keys and the database never in the repo.

- **A list of files is not a check of a page.** Two starters were packed "with nothing wrong found" without their data: the packer's list was older than the game. What goes out is opened as the visitor opens it, from the packed folder, and what it asks for in vain is counted (Baldr, 2026-12-29; `tools/publish/open.mjs`).

## Fetching from others' servers

- **A free shared server is busy**: wait and try again with growing pauses (15 s to 8 min), keep the raw answer beside the tool, never fetch while the game runs (MrDriver).
- **Say who asks with a general name**, nothing of Robin's in it.
- **Fetch once**: what is still missing is added by hand in the place's own line.
