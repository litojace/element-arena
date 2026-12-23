# TikTok covers

Cover pictures for the game's TikTok videos (owner, 14 Dec 2026: "M làm cho
t hình cover cho tiktok luôn nha"). Three to pick from, in `docs/tiktok/`,
1080 × 1920 JPEG. Nothing here is posted: posting on TikTok, or anywhere,
waits for the owner.

**Chosen: cover 3, Storm Revenant** (`docs/tiktok/3-mythical-skin.jpg`;
the owner's pick, 14 Dec 2026, through LEAD, of the version at commit
2d4c71b). Covers 1 and 2 stay here, with the generator, for later videos.
It is not posted yet: that waits for the owner's go.

| File                                       | Shows                                                                                                                   | Words                                   |
| ------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| `docs/tiktok/1-game-intro.jpg`             | the wordmark with its ribbon; Pyranda, Lumoth, Shadopus and Halcyra big, in front of their real free-for-all (softened) | Cute creatures. / Zero chill.           |
| `docs/tiktok/2-ultimate-moment.jpg`        | Pyranda's Chestnut Storm landing on Lumoth in a real free-for-all, full bleed, Pyranda big in front                     | Wait for the ult. / Chef's kiss.        |
| `docs/tiktok/3-mythical-skin.jpg` (chosen) | the Mythical Storm Revenant (Voltkit) at Stage III, big, in a cream spotlight                                           | Storm Revenant / Main character energy. |

The second version (LEAD's review, 14 Dec): the first had small framed
screenshots and an empty bottom third, and cover 2 came from a training
duel ("Dummy", "Player 1"). Now the art is full bleed and big, and the
battles are the free-for-all scene's, with players' names.

## Where things go

TikTok draws its own UI over a video's edges, and the profile grid shows
only the middle 3:4. So the words and the wordmark sit in one column at the
top of the safe zone (`scripts/tiktok/safe-zone.ts`): below y 240 (the top
bar, and the grid's crop), above y 1500 (the caption and buttons, the
bottom 420 px), left of x 940 (the action column, the right 140 px), 60 px
from the left edge. The art runs under that UI to every edge: a battle
behind Poster's slanted ink edge, or a spotlight, from under the words to
the bottom, and the champions in front, with their faces inside the safe
zone.

## Look and words

Poster, as the Instagram pictures ([instagram.md](instagram.md)): the
colour of what the cover shows under the Lobby's halftone, Anton capitals,
Archivo for the small words, the champions as cut-outs with a hard shadow,
drawn by the game's own `creatureSvg` (`scripts/tiktok/figures.ts`; a skin
at Stage III, as `scripts/skins/contact-sheets.ts` draws them), the
wordmark from `scripts/wordmark/build.py`. Each cover's colour
is the one the game already gives it, read from the game's tokens
(`scripts/tiktok/tokens.ts`), never a new hex:

- 1: the free-for-all's `--mode-ffa` (the PLAY mode picker's tile);
- 2: Fire, `--el-fire`, Pyranda's element;
- 3: Electric, `--el-electric`, Voltkit's element, with the rarity chip in
  `--r-mythic`.

Words are ink on the colour with no box behind them, except the hook's
punchline on Poster's skewed ink plate in cream. English in the game's
voice ([localization.md](localization.md), "English (en)"): one slang word
at most ("main character", "chef's kiss"). Every name and count is read
from `packages/shared` (18 champions, 9 elements, Chestnut Storm, Storm
Revenant, Mythical). A Mythical is earned with its champion's Void Shards,
never bought ([mythic-shards.md](mythic-shards.md)), and cover 3 says so.

## Remaking them

The battles are the game's own, the free-for-all scene of
`scripts/site-clips` (the real client drawing the real server, court only),
recorded into a folder that is not committed; the champions are drawn
fresh each time:

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
# The free-for-all scene (site-clips/scenes/ffa/)
SCENES=ffa npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/scenes.spec.ts --trace off
# The covers, and the views to look over
VIEWS=tiktok-views npx tsx scripts/tiktok/make-covers.ts
```

Each cover's frame, crop and figures are in `scripts/tiktok/covers.ts`,
picked by eye (frame 6: Shadopus' Kraken Grasp, all four in sight; frame
16: the Chestnut Storm at its widest, with no cut-off name tag showing);
after a re-recording, look at the frames again, as the timing can move. `COVERS=2-ultimate-moment` remakes
one. Before writing a cover the script stops if anything marked
`data-keep` leaves the safe zone, or if a letter falls back to a font the
page didn't load (`tests/visual/font-fallback.ts`). `VIEWS=<folder>` also
writes each cover as the profile grid crops it (270 × 360), at phone-feed
size (360 px wide), and with TikTok's UI shaded over it.

Before a cover goes out, check its words against main again
(CLAUDE.md, "What goes out uses the latest information"), and remake it if
the champion, the skin, the court or the HUD has changed.
