# App Store app previews: fourth cut, for the owner's approval

Nothing is uploaded. Made by `scripts/app-store/preview/` (PR #1438,
branch `claude/app-preview-videos`), in the real client, frame by frame.

| File | Size | Length | Video | Audio |
| --- | --- | --- | --- | --- |
| `iphone/tussletails-preview-iphone.mp4` | 1920 x 886, filmed at that size | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.54 Mbps | AAC LC stereo 48 kHz, ~256 kbps |
| `ipad/tussletails-preview-ipad.mp4` | 1600 x 1200, the game's iPad layout | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.37 Mbps | AAC LC stereo 48 kHz, ~256 kbps |

Apple's specification, read from the page's own HTML on 18 Dec 2026: 1920 x 886
landscape (2868 x 1320 iPhones), 1600 x 1200 (2752 x 2064 iPads), High Profile
Level 4.0, 30 fps max, 10–12 Mbps, 256 kbps AAC at 44.1 or 48 kHz, 15–30 s, 500 MB.

Since the third cut:
- **The PvP clock runs live:** it starts at 3:00 (the game's round length) and counts down in every duel, 2v2 and free-for-all clip (`checks/*-pvp-clock.png`). It was frozen at 01:24 by a stills trick in the fight code; a test now guards it.
- **One coin balance:** 2,340 on every screen (Plaza and Wardrobe).
- **No game text under a caption:** the Wardrobe's Hold to compare (a touch control) is hidden in the film like the joystick; on the iPad the plate sits in the stage's empty band (`zoom/ipad-fits-surround.png`).

Since the second cut:
- **Closer:** a director camera pushes the game's own camera in (up to 1.6x in
  the duel, 1.5x in the free-for-all, 1.3x in the raid) and centres it on the
  fight; the HUD stays sharp and whole.
- **The opening is the fight:** the wordmark sits small in the top-left corner.
- **The Spire is a real fight:** floor 35, Echo Captain Mystowl (an elite floor).
  The floor's "35" is on the court, with falling-star telegraphs and Whiteout
  and Chestnut Storm landing, and a party of three fighting.
- **Crossfades 0.25 s.**
- **Music:** the game's match song (`pvp.m4a`). The owner cleared it for
  promotion on 18 Dec ("Nhạc dùng được").

- **Poster frame: 1.00 s** (`*-poster-1.00s.png`: a live free-for-all, the
  wordmark small, "Cute creatures. Zero chill."). Alternative 7.60 s (Chestnut
  Storm raining on Frost).
- `every-0.1s/`: every third frame (every 0.1 s) of both videos, all cuts and
  caption changes included.
- `zoom/`: 3x nearest-neighbour crops of the caption plates' ends, the small
  wordmark and the end card.
- `*-contact-sheet.png`: one frame a second. `cast-picks.json`: each fight's bot
  seed (the best of 60) and score.

| Preview | Shot |
| --- | --- |
| 0.00–2.90 s | ffa |
| 2.65–8.45 s | duel |
| 8.20–10.90 s | teams |
| 10.65–13.55 s | ffa |
| 13.30–17.70 s | raid |
| 17.45–20.25 s | spire |
| 20.00–22.20 s | plaza |
| 21.95–26.25 s | fitting |
| 26.00–29.00 s | end |
