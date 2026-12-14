# TikTok covers

Cover pictures for the game's TikTok videos (owner, 14 Dec 2026: "M làm cho
t hình cover cho tiktok luôn nha"). Three to pick from, in `docs/tiktok/`,
1080 × 1920 JPEG. Nothing here is posted: posting on TikTok, or anywhere,
waits for the owner.

| File                                | Shows                                                                                  | Words                                   |
| ----------------------------------- | -------------------------------------------------------------------------------------- | --------------------------------------- |
| `docs/tiktok/1-game-intro.jpg`      | the wordmark with its ribbon, a real free-for-all (Pyranda, Lumoth, Shadopus, Halcyra) | Cute creatures. / Zero chill.           |
| `docs/tiktok/2-ultimate-moment.jpg` | Pyranda's Chestnut Storm landing in a real duel, Pyranda's selection art in front      | Wait for the ult. / Chef's kiss.        |
| `docs/tiktok/3-mythical-skin.jpg`   | the Mythical Storm Revenant (Voltkit) casting its Ultimate in the fitting room         | Storm Revenant / Main character energy. |

## Where things go

TikTok draws its own UI over a video's edges, and the profile grid shows
only the middle 3:4. So the wordmark, the words and the key art sit in one
column inside the safe zone (`scripts/tiktok/safe-zone.ts`): below y 240
(the top bar, and the grid's crop), above y 1500 (the caption and buttons,
the bottom 420 px), left of x 940 (the action column, the right 140 px),
60 px from the left edge. The background runs to every edge.

## Look and words

Poster, as the Instagram pictures ([instagram.md](instagram.md)): the
colour of what the cover shows under the Lobby's halftone, Anton capitals,
Archivo for the small words, the picture as a cream clipping with a hard
shadow, the wordmark from `scripts/wordmark/build.py`. Each cover's colour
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

The pictures are the game's own, recorded by `scripts/site-clips` and
`scripts/ult-video` into folders that are not committed:

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
# 1: the free-for-all scene, court only (site-clips/scenes/ffa/)
SCENES=ffa npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/scenes.spec.ts --trace off
# 2: Pyranda's ultimate in a duel (site-clips/ult/pyranda-frames/)
CHAMPIONS=pyranda FRAMES=66 SHOTS=1 OUT=site-clips/ult npx playwright test --config scripts/ult-video/playwright.config.ts --trace off
# 3: Storm Revenant's Ultimate in the fitting room (site-clips/skins/voltkit-stormcrown/)
CLIPS=voltkit-stormcrown npx playwright test --config scripts/site-clips/playwright.config.ts scripts/site-clips/skins.spec.ts --trace off
# The covers, and the views to look over
VIEWS=tiktok-views npx tsx scripts/tiktok/make-covers.ts
```

Each cover's frame and crop is in `scripts/tiktok/covers.ts`, picked by eye
(a big move going off, the face clear); after a re-recording, look at the
frames again, as the timing can move. `COVERS=2-ultimate-moment` remakes
one. Before writing a cover the script stops if anything marked
`data-keep` leaves the safe zone, or if a letter falls back to a font the
page didn't load (`tests/visual/font-fallback.ts`). `VIEWS=<folder>` also
writes each cover as the profile grid crops it (270 × 360), at phone-feed
size (360 px wide), and with TikTok's UI shaded over it.

Before a cover goes out, check its words against main again
(CLAUDE.md, "What goes out uses the latest information"), and remake it if
the champion, the skin, the court or the HUD has changed.
