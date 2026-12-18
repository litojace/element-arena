# App Store app previews: first cut, for the owner's approval

Not uploaded anywhere. Made by `scripts/app-store/preview/` (branch
`claude/app-preview-videos`, from main b356405), filmed in the real client
frame by frame, with the game's Hard bots playing every fighter.

| File | Size | Length | Video | Audio |
| --- | --- | --- | --- | --- |
| `iphone/tussletails-preview-iphone.mp4` | 1920 x 886 | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.57 Mbps | AAC LC stereo 48 kHz, ~256 kbps |
| `ipad/tussletails-preview-ipad.mp4` | 1600 x 1200 | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.43 Mbps | AAC LC stereo 48 kHz, ~256 kbps |

- Poster frame: **1.00 s** (`poster-1.00s.png`: the wordmark and "Cute
  creatures. Zero chill." over a live free-for-all). Alternative 7.60 s
  (Chestnut Storm raining, `alt-poster-7.60s.png`).
- `contact-sheet.png`: one frame each second (its time stamps are a QA
  label, not part of the video).
- `timeline.json`: each cut's start and end in the preview.
- `zoom/`: the 3x nearest-neighbour crops of the captions' ends, the
  wordmark (both stars, the CREATURE BATTLES tag) and the end card.

The script: free-for-all + wordmark (0–3 s), duel ending on Pyranda's
Chestnut Storm (3–8 s), 2v2 then free-for-all (8–13 s), raid on Cragmuff
(13–17 s), the Spire's floor 50 then the Plaza (17–22 s), the Wardrobe
through Rare, Epic, Legendary and Mythical (22–26 s), end card "Free to
play" and "In-App Purchases" (26–29 s). Music: the game's match song
(`pvp.m4a`) only, faded out at the end; no effects, no ambience.
