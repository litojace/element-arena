# App Store app previews: sixth cut, approved by the owner

**Approved:** the owner approved this cut (commit a92f39f of this branch) on
18 Dec 2026 at about 10:25 AM PT ("Duyệt video preview"), relayed by the lead
session. The owner uploads the files to App Store Connect themselves.

Nothing is uploaded. Made by `scripts/app-store/preview/` (PR #1438,
branch `claude/app-preview-videos`), in the real client, frame by frame.

| File | Size | Length | Video | Audio |
| --- | --- | --- | --- | --- |
| `iphone/tussletails-preview-iphone.mp4` | 1920 x 886, filmed at that size | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.47 Mbps | AAC LC stereo 48 kHz, ~256 kbps |
| `ipad/tussletails-preview-ipad.mp4` | 1600 x 1200, the game's iPad layout | 29.000 s | H.264 High L4.0, progressive, 30 fps, 10.37 Mbps | AAC LC stereo 48 kHz, ~256 kbps |

Apple's specification, read from the page's own HTML on 18 Dec 2026: 1920 x 886
landscape (2868 x 1320 iPhones), 1600 x 1200 (2752 x 2064 iPads), High Profile
Level 4.0, 30 fps max, 10–12 Mbps, 256 kbps AAC at 44.1 or 48 kHz, 15–30 s, 500 MB.

Since the fifth cut:
- **Ultimates' names keep clear of the HUD and the captions.** In the iPhone raid, Hoot's RADIANT FLARE ran under the raid clock ("RADIANT FLA0:08", ~16.8–17.3 s). Every filmed frame is now checked in the page: each name's box against every HUD element (words, bars, timers, the party list) and the caption and wordmark over that shot, 6 px apart. Two more turned up and are fixed the same way: on the iPhone duel, CHESTNUT STORM on the "Wait for the ult." plate, and on the iPhone 2v2, SKYLINE LANCE on the "Duo up or free-for-all" plate. All 10 fight shots now read 0 clashes (`checks/callouts.txt`; `checks/iphone-raid-clock-16.4-17.8s.png` is the crop the lead used, every 0.1 s; `zoom/iphone-*-caption-*.png`, `zoom/iphone-raid-radiant-flare-17.0s.png`).
- **How:** while a name is up, the camera draws back a little, and moves up or down where the court's edge stops it, eased in before the name shows and out after. The iPhone raid holds 1.28–1.29x to 15.3 s, then draws back to about 1.10x at 16.5 s, just before RADIANT FLARE shows at 16.7 s, and is at 1.15x by the cut's end (the plain framing was 1.20x there). The iPhone duel's move is about 1 %. Nothing else moves.
- **Names over their casters:** the film's camera patch steered the camera but not the scene's own view, which places the names, so a name drifted off its caster as the camera pushed in. Now it sits over its caster, as in the game.
- Same casts (seeds) and the same cuts as the fifth cut; the fight shots were filmed again. The motion is unchanged (same fighters' paths; jerk within run-to-run variation), so the motion table below stands. The Plaza, Wardrobe and end card are unchanged. `checks/*-topedge.png`: the PvP shots' top edge every 0.5 s, no score badge.

Since the fourth cut:
- **No scoreboard:** the PvP score badge is hidden from the first frame of every duel, 2v2 and free-for-all shot (`checks/*-topedge.png`: the top edge of each PvP shot). The raid and Spire boss bars stay.
- **Smoother movement**, fixed at the causes, with no frame blending:
  1. "YOU" was drawn by the client's own prediction while everyone else was drawn from the server's snapshots; now it is drawn like the others.
  2. The browser clock moved 34 ms a frame (it only takes whole milliseconds), which made a 30 fps film drift; it now steps 33/33/34 ms.
  3. The bots turned back several times a second. A film-only wrapper (`steady-brain.ts`; `apps/server/src/bot.ts` untouched) holds a turn-back for 9 ticks, and casting now costs turns.
- **Turns are split into hits and turning:** a turn back within 0.3 s of a hit is a knockback. No fighter turns back more than 2.0 times a second outside hits.
- `motion/duel-strip-before.png` and `-after.png`: the duel, the worst shot, 0.1 s apart (4.0–4.9 s of each video). Round 4 and round 5 are different casts, so the moments differ.
- `motion/before-round4/`, `after-round5/`: per-frame drawn positions (iPhone).

Measured on the iPhone films (drawn jerk = change of a fighter's on-screen step from frame to frame, p95):

| Shot | Fighter | Drawn jerk p95, px (round 4 → round 5) | Turns back /s, round 4 (all) | Round 5: from hits / turning |
|---|---|---|---|---|
| duel | Blaze | 22 → 9 | 4.0 | 0.0 / 0.0 |
| duel | Frost | 118 → 50 | 9.5 | 2.4 / 1.2 |
| ffa | Blaze | 54 → 13 | 3.3 | 1.2 / 0.5 |
| ffa | Zap | 16 → 8 | 1.2 | 0.0 / 0.9 |
| ffa | Frost | 30 → 14 | 2.8 | 0.3 / 1.7 |
| ffa | Ink | 91 → 34 | 5.5 | 5.0 / 0.3 |
| teams | Blaze | 20 → 10 | 4.4 | 4.1 / 0.4 |
| teams | Zap | 41 → 13 | 10.0 | 2.2 / 1.9 |
| teams | Moss | 41 → 9 | 9.3 | 0.0 / 1.9 |
| teams | Hoot | 47 → 25 | 6.7 | 1.1 / 1.5 |
| raid | Blaze | 10 → 5 | 1.6 | 0.0 / 2.0 |
| raid | Frost | 28 → 8 | 0.0 | 0.0 / 0.0 |
| raid | Moss | 25 → 24 | 3.2 | 0.5 / 1.6 |
| raid | Hoot | 28 → 7 | 0.5 | 0.0 / 0.7 |
| spire | Blaze | 10 → 5 | 3.9 | 0.0 / 1.1 |
| spire | Frost | 11 → 11 | 1.4 | 2.1 / 0.0 |
| spire | Moss | 25 → 14 | 4.3 | 0.0 / 0.0 |

What's left is knockback, dashes and hit shake: the raid's ±9 px wobble is a hit reaction, and Moss's steps of −15/−19 px are knockback, both drawn as the game draws them.

Since the third cut:
- **The PvP clock runs live:** it starts at 3:00 (the game's round length) and counts down. It was frozen at 01:24 by a stills trick in the fight code; a test now guards it. (Since the fifth cut, the PvP clock is hidden with the score badge.)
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
