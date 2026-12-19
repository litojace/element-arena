# Reel 28: the iPad App Store preview as an Instagram Reel

**Not approved, not posted, not scheduled.** Built for the owner to review
(owner, 19 Dec, about 1:20 AM PT: "Dựng bản Reel"). Nothing was sent to
Instagram or the Graph API; `plan.json` is untouched. Once approved, the two
files go into `apps/site/social/` with their entry in
`scripts/instagram/plan.json`.

| File | What | Checked with ffprobe |
| --- | --- | --- |
| `28-ipad-reel.mp4` | the Reel | 1080 × 1920, H.264 High L4.1, yuv420p, 30 fps, 29.000 s, ~5.8 Mbps; AAC LC stereo 48 kHz ~263 kbps; 22.1 MB (md5 3fc1ef30…); `+faststart` |
| `28-ipad-reel-cover.jpg` | its cover, also its story | 1080 × 1920 JPEG |
| `frames/` | 10 frames of the Reel (1.5, 5.0, 9.5, 12.0, 15.0, 19.0, 21.0, 24.0, 26.15 (a crossfade), 28.0 s) and `contact-sheet.png` | |
| `opening/` | the Reel every 0.25 s from 0 to 4 s, `opening-0-4s-contact-sheet.png`, and the preview's corner wordmark at frames 68–77 | |
| `zoom/` | the 3–4× nearest-neighbour crops listed below, and `cover-safe-zones.png` | |

Source: `.coordinator-shots/app-preview/ipad/tussletails-preview-ipad.mp4`
and `timeline.json` on `claude/app-preview-outputs` (commit b77ebbc;
1600 × 1200, 30 fps, 29.000 s, md5 770a9098…), the cut the owner approved
on 18 Dec ("Duyệt video preview"). Music: the preview's own sound (the match
song `pvp.m4a`, cleared for promotion 18 Dec: "Nhạc dùng được"), copied
without re-encoding: its decoded audio is bit-identical to the source's
(md5 of the decoded PCM, both cf003cfd…). Picture timing: each Reel frame
matches the source frame at the same time (PSNR against the source frames
0, ±1, ±2 frames away: best at 0 at 3.0, 14.5 and 27.0 s).

Made by `scripts/instagram/ipad-reel.ts` (PR branch
`claude/instagram-ipad-reel-script`, commit 03e46a9):

```bash
SRC=…/tussletails-preview-ipad.mp4 TIMELINE=…/timeline.json OUT=<folder> \
  PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome \
  npx tsx scripts/instagram/ipad-reel.ts
```

## Layout and why

- **The approved cut, set in bands; not filmed again in 9:16.** The game
  only runs held sideways (a portrait window shows the turn-your-phone
  gate), so a 9:16 film of the game would not be the game; and the cut is
  the one the owner approved. The 4:3 picture sits whole, full width,
  1080 × 810, at y 555 to 1365, with an ink rule above and below. No word
  or band touches it.
- **Top band:** the TUSSLETAILS wordmark the preview itself uses
  (`scripts/app-store/wordmark.svg`), centred, y 297 to 529. **It waits for
  the preview's own small wordmark** (top-left of the picture, over the
  first cut) to be gone: edit.py fades that one out to end at the first
  cut's end less 0.35 s, 2.55 s, and on the approved file it is last
  visible at frame 75 and gone at frame 76, 2.533 s
  (`opening/preview-corner-mark-frames-68-77.png`). The band's wordmark
  fades in from 2.55 s over 0.4 s; until then the top band is bare
  backdrop (LEAD's review, 19 Dec: no two logos in the opening seconds).
  `opening/` has every 0.25 s from 0 to 4 s and its contact sheet. During the end
  card, which has its own big wordmark, it fades out over 0.25 s (26.00 to
  26.25 s, the preview's own crossfade), so two logos never stack.
- **Bottom band: the mode on screen**, named as PLAY and the game name it
  (read from the English i18n: `hub.modes.ffa` Free-for-all,
  `hub.modes.duel` 1v1 Duel, `hub.modes.teams` 2v2 Teams, `hub.modes.raid`
  Raids, `spire.name` The Spire, `hub.world.plaza` Plaza,
  `fighters.wardrobe` Wardrobe), bare cream Anton with the ink edge (a word
  only read, so no ink box), after a skewed block in that mode's colour. It
  changes with the picture's cuts, crossfading over the same 0.25 s, and is
  empty during the end card.
- **The preview's lines are not repeated.** "Cute creatures. Zero chill.",
  "Wait for the ult." … are burned into the picture on cream plates, their
  capitals about 40 px tall at 1080 wide: they read on a phone. Saying them twice would
  stack two of the same line; the mode name adds what they don't say.
- **Backdrop:** the end card's fire (Pyranda's `--el-fire`, deepened with
  ink, as the end card's edges) under Poster's halftone dots, so the end
  card opens out of the frame. Not plain black.
- **Safe zone:** every word stays in x 60–940, y 270–1590 (the grid's 3:4,
  clear of the Reel's buttons and caption and of the story's bars), and the
  bottom band's words in y 1381–1590, under the picture. The script stops if
  one leaves it. The right 140 px of the Reel UI can sit over the
  picture's right edge from about y 1100 (the like/comment column); the
  preview's caption plates are on the left, so none is covered.
- **Cover (also the story):** the preview's alternative poster frame,
  7.60 s (Chestnut Storm raining on Frost, "Wait for the ult."), in the same
  layout, with the end card's FREE TO PLAY plate and its In-App Purchases
  line below. `zoom/cover-safe-zones.png` shows the story's bars and the
  Reel UI in red and the grid's 3:4 dashed.

## Design check (CLAUDE.md rules 2 and 3)

- One thing, one colour: each mode's block is the colour the game gives it
  (`--mode-ffa`, `--mode-duel`, `--mode-teams`, `--mode-raids`,
  `--mode-spire`), the same edges the preview's caption plates carry. The
  Plaza has no mode colour: it takes `--st-plaza`, the game's own Plaza
  colour (the "in the Plaza" presence). The Wardrobe has no colour in the
  game: it takes `--r-legendary`, the edge the preview gives its "Fits for
  days" plate. No new hex: every colour is read from the token sheets.
- Words are cream (bare, ink edge) or ink (on the cream plate). Cream plate
  for FREE TO PLAY as the end card draws it. No gold, no red: nothing to
  press, nothing leaving.
- Ink boxes: none behind the mode names (bare words).

## Checks

- **Font fallback** (`tests/visual/font-fallback.ts`,
  `assertNoFontFallback`) on every page with words before a file is
  written: the wordmark, the seven mode names and the cover. It caught one
  on the first run: the wordmark's "CREATURE BATTLES" tagline is Barlow
  Condensed, which the Poster set doesn't load; the script now loads the
  preview's own faces (`scripts/app-store/fonts.ts`, Barlow included), and
  every page passes. The picture's own words (captions, HUD, end card) were
  checked by the preview's run and are not re-drawn here.
- **Zoomed crops looked at** (3–4×, nearest-neighbour, in `zoom/`): the
  wordmark whole (`wordmark-whole`), its top-right star
  (`wordmark-top-star`), its left star (`wordmark-left-star`), the tagline's
  two ends (`wordmark-tagline`); both ends of every mode name with its
  colour block (`label-ffa`, `label-duel`, `label-teams`, `label-ffa2`,
  `label-raids`, `label-spire`, `label-plaza`, `label-wardrobe`, each
  `-left` and `-right`); the picture's top and bottom edges against the ink
  rule (`picture-top-edge`, `picture-bottom-edge`); the cover's FREE TO PLAY
  plate's two ends (`cover-plate-ends`) and the plate with the In-App
  Purchases line (`cover-bottom-band`). All whole: no cut or flat tops, no
  letter touching its edge, stroke and drop whole on every letter. One fix
  from them: In-App Purchases sat about 8 px under the plate's shadow; it
  now has about 20 px.
- Frames looked at whole: `frames/` (each shot, the 26.15 s crossfade into
  the end card, the end card).

## The video's scenes against main now

The preview was filmed on 18 Dec from main at d774f6f (the merge base of
`claude/app-preview-videos`). Since then, main (bca3551 when checked) has
five commits under `apps/client/src` and a few under `packages/shared`: the
Story mode (off on production), the Founder pack's purchase messages, and
server-language strings. **None changes the HUD, the courts, the Plaza, the
Wardrobe or the end card** that the Reel shows (checked by the commit list
and `git diff --stat d774f6f origin/main -- apps/client/src`). Nothing was
re-filmed. Not checked: open PRs that will change those screens later.

## Caption (draft, English, for the owner)

Facts checked on main: the modes and "Free-for-all (3–4 players)"
(`welcome.help` in the English i18n), Emberkiln is Pyranda's Goldmend, a
Mythical, "an angel in glazed porcelain trimmed in gold"
(`packages/shared/src/shop.ts`, `GOLDMEND_NAMES`; the video's card says
Mythical), "Free in your browser" (README.md, and the last Reels'
captions).

```
Cute creatures. Zero chill. 🐾

Go 1v1, duo up in 2v2 Teams, or jump into a free-for-all. Raid bosses with your crew, climb the Spire, chill in the Plaza, then hit the Wardrobe for a lowkey glow-up. ✨

That's Pyranda in Emberkiln, a Mythical porcelain-angel skin. Iconic. 🔥

Free in your browser, link in bio.

#TussleTails #pvp #indiegame #mobilegame #gamedev
```

The App Store app itself is not mentioned: whether it is live on the store
was not checked.
