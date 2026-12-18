# App Store app previews: second cut, for the owner's approval

Nothing is uploaded. Made by `scripts/app-store/preview/` (PR #1438,
branch `claude/app-preview-videos`), in the real client, frame by frame.

| File | Size | Length | Video | Audio |
| --- | --- | --- | --- | --- |
| `iphone/tussletails-preview-iphone.mp4` | 1920 x 886, filmed at that size (no scaling) | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.54 Mbps | AAC LC stereo 48 kHz, ~256 kbps |
| `ipad/tussletails-preview-ipad.mp4` | 1600 x 1200, the game's own iPad layout | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.46 Mbps | AAC LC stereo 48 kHz, ~256 kbps |

Apple's specification, read from the page's own HTML (18 Dec 2026,
developer.apple.com/help/app-store-connect/reference/app-information/app-preview-specifications):
1920 x 886 landscape for the 2868 x 1320 iPhones, 1600 x 1200 for the
2752 x 2064 iPads, "Progressive, up to High Profile Level 4.0", 30 fps
max, 10–12 Mbps, 256 kbps AAC at 44.1 or 48 kHz, 15–30 s, 500 MB.

- **Poster frame: 1.00 s** (`*-poster-1.00s.png`: the wordmark and "Cute
  creatures. Zero chill." over a live free-for-all). Alternative 7.60 s
  (Chestnut Storm raining on Frost).
- `*-contact-sheet.png`: one frame each second (the time stamps are a QA
  label, not in the video).
- `zoom/*-crops.png`: 3x nearest-neighbour crops of both ends of each
  caption plate, the wordmark's stars and tag, and the end card.
- `zoom/*-transitions-every-frame.png`: every frame from 2 before to 12
  into each crossfade.
- `cast-picks.json`: the bot seed of each fight, the best of 60 by
  casting, and its score.

The script: free-for-all + wordmark (0–2.6 s); duel ending on Pyranda's
Chestnut Storm (2.65–8.6); 2v2 then free-for-all with Skyline Lance,
Whiteout, Chestnut Storm and Kraken Grasp (8.3–13.6); raid on Cragmuff
(13.3–17.9); the Spire's floor 50 with Sunfire Pillar and Thunderstorm,
then a stroll in the Plaza (17.55–22.2); the Wardrobe through Rare, Epic,
Legendary and Mythical (21.85–26.15); end card "Free to play" and
"In-App Purchases" (25.8–29). Music: the game's match song (`pvp.m4a`)
only, faded out at the end.
