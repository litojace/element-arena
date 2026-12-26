# The wordmark

The TUSSLETAILS logo (owner's pick, 8 Dec 2026): TUSSLE over TAILS in
Anton, turned 6° anticlockwise, each line in a gradient (TUSSLE cream to
gold, TAILS gold to red) with a thick ink outline and a stacked ink
extrude, a white shine on TUSSLE and two yellow stars.

## One picture, built from the fonts

`scripts/wordmark/build.py` draws it from the owner's spec and the game's
own font files, with the letters turned into outlines, so the pictures need
no font: the logo never shows a fallback face or flashes while a font
loads, and an `<img>` can show it. To change the logo, change the script
and run it again (`pip install fonttools brotli uharfbuzz`, then
`python3 scripts/wordmark/build.py`). Never edit the SVGs by hand.

| File                                           | For                                                                                                                                |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `apps/client/public/assets/wordmark.svg`       | The game: the title and sign-in screens                                                                                            |
| `apps/client/public/assets/wordmark-small.svg` | The game at small sizes (under about 160 px wide): a 14-unit outline, a shallower extrude. The boot screen and the loading curtain |
| `apps/site/img/wordmark-ribbon.svg`            | Marketing art: with the white "CREATURE BATTLES" ribbon. The website's hero and the README                                         |

A fourth file, `scripts/app-store/wordmark.svg` (owner, 8 Dec), is not built
by the script: its words are text in Anton and Barlow, so it is only drawn
inline on a page that has those fonts (the App Store pictures, the app
preview and Reels). Its turned tagline reaches below its 640 × 380 box, so
the file sets `overflow="visible"`; without it the tagline's low corner is
cut flat, as it was until 22 Dec (`tests/unit/marketing-wordmark.test.ts`).

The game's two files have a thin cream (#fff3d6) edge just outside the ink outline, round both lines and the extrude (4 units a side; 2.5 in the small one), so the sticker keeps its shape on dark screens (owner, 8 Dec, option B). The website's ribbon version, for light grounds, has none. The game's logo never has the ribbon. The ribbon says "Creature Battles",
never "Brawls" (owner, 8 Dec).

## Where it shows

- The title screen and the sign-in screen (`title-screen.ts`,
  `home-screen.ts`), through `wordmark()` in `apps/client/src/wordmark.ts`,
  sized by the heading's font size (`themes/poster/onboarding.css`) and
  kept inside the ink slab's slanted edge.
- The boot screen in `apps/client/index.html` (and its copy in
  `tests/visual/harness/index.html`) and the loading curtain
  (`server-connection.ts`): the small file, the same box on both, so the
  hand-over doesn't jump (`startup-curtain.spec.ts`). `index.html`
  preloads both game files.
- The website's hero, where its eyebrow was, and the top of the README.

The website's top bar and footer keep the name as words beside the app
icon: at their height the logo's letters would be too small to read.
