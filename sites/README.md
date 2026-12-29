# The pages: the sound board, the moving-art page, the pick page

Robin follows every game from his phone, so what moves and what sounds must be on a page he can open there. Three page
templates, each self-contained (no CDN), each with a JSON block at its top to fill, each published as a claude.ai
artifact with its files alongside. `tools\new-game.mjs` copies them into a new game:

| Page | Goes to | Whose | What it shows |
| --- | --- | --- | --- |
| `listen.html` | `<game>\Sound Director\viewer\listen.html` | the SD | tabs and rows of tracks and sounds with notes, state, a bottom player |
| `moving.html` | `<game>\Art Director\viewer\moving.html` | the AD | one or two atlases moving at their real delays on a stage picture, a switch to compare, speed, size, boxes |
| `pick.html` | `<game>\Art Director\viewer\pick.html` | the AD | numbered pictures with a label and a line, for the three-concepts pick |

A 3D game has no atlases: its figures are shown as sheets of moments (`library/tools/sculpt/look.py`, a picture into the chat), or the game itself is put online
(`platforms/online.md`). `pick.html` serves both.

## Publishing (the Artifact tool)

1. Put the page beside the files it shows (the atlases' json and png, the MP3s), fill the JSON block at its top.
2. Publish with the Artifact tool: `file_path` the page, `files` a map of each published path to its source file (the
   paths the JSON block names, relative, no leading slash), `icon` once, a `title` that is a name.
3. The result is a URL. Write it into the studio's `CLAUDE.md` ("Robin's phone page: ...") and send it into the chat.
4. To update: publish again with the same `url`, the same file path and the new or changed files under `files`
   (files left out are kept; `null` removes one). The URL stays the same, so Robin's bookmark holds.
5. Limits: a page under 16 MB; up to 255 files and 64 MB a publish; more goes over several publishes to the same URL.
   Keep MP3s short and the atlases at delivery size.

## Looking at a page from the AI's side

Open it in the browser pane with the page shown (a hidden pane does not render), at the judging size, with `?mute=1`
where the page plays sound; a screenshot cropped at full size; a tool call into the page under about 45 seconds. GIFs
show as stills on Robin's phone: the moving page is how he sees motion, the sound board how he hears a mix.
