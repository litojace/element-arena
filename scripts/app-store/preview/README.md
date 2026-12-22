# App Store app previews

The game's App Store app previews, one for iPhone and one for iPad, in
landscape, English: about 29 seconds of the real client, filmed frame by
frame, with Poster words over it and the game's own match song under it.
The owner approves them before anything goes to App Store Connect; this
folder only makes the files.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
CONFIG="--config scripts/app-store/preview/playwright.config.ts --trace off"
# 0. Cast the fights (about 20 s): cast-picks.json and app-preview/dumps/.
npx tsx scripts/app-store/preview/cast.ts 60
# 1. Draw the words and the end card (seconds; fails on a fallback font).
npx playwright test $CONFIG overlays.spec.ts
# 2. Measure the fights (about 13 min): where each ultimate's name stands.
SHOTS=ffa,duel,teams,raid,spire MEASURE=only npx playwright test $CONFIG record.spec.ts
# 3. Film every shot on both devices (about 15 min a device).
npx playwright test $CONFIG record.spec.ts
# 4. Cut, lay the words and the song, encode to Apple's specification.
python3 scripts/app-store/preview/edit.py
```

`DEVICES=iphone`, `SHOTS=duel,raid` and `FRAMES=<n>` (a quick look) narrow
the filming. Everything goes to `app-preview/` (not committed).

## Apple's specification

From developer.apple.com, "App preview specifications"
(`/help/app-store-connect/reference/app-information/app-preview-specifications`),
read from the page's own HTML on 18 Dec 2026; check it again before an
upload, the table moves:

- 15 to 30 seconds, at most 500 MB.
- H.264 up to High profile, level 4.0, progressive, 10–12 Mbps, at most
  30 fps; `.mov`, `.m4v` or `.mp4`.
- Stereo AAC, 256 kbps, 44.1 or 48 kHz, every track enabled.
- Landscape, the accepted size (not the device's): iPhone with Dynamic
  Island 1920 × 886; iPad 13" 1600 × 1200.
- Only footage from the app, no hands or devices; words over it are fine.
  No prices, no dates or seasons. The game has an In-App Purchase (the
  Founder Pack), so the end card says "In-App Purchases".

## How it is filmed

- `devices.ts`: the iPhone is filmed at 960 × 443 points at 2×, exactly
  1920 × 886 with no scaling: an iPhone Pro Max held sideways (956 × 440
  points, the same shape within 0.3 %) with its insets. The iPad is an
  iPad Pro 13" (1376 × 1032 points, iPadOS's web view, the game's own iPad
  layout) at the pixel ratio that lands on 1600 × 1200, so it is framed
  for 4:3 and never letterboxed.
- `film.ts`: the page runs on Playwright's clock; each frame steps it by
  1/30 s (the game loop, the arena's tick and the CSS animations) and the
  screenshot goes to ffmpeg, so the footage is smooth however slow this
  machine draws (as `scripts/ult-video` and `scripts/pvp-video`).
- `battle-sim.ts`: a fight is the server's simulation, every fighter the
  game's own bot at Hard, one tick a frame; health is held over a floor so
  no round ends mid-shot, and an ultimate is cued where the cut wants one
  (that seat's bot steps aside for one tick).
- `fights.ts`: who fights where, for how long, and the ultimate cues.
- `cast.ts`: each fight played in Node with many seeds (60, in about
  20 s), scored on the seconds the edit uses (`cuts.json`): damage on
  screen a second, the cued ultimates landing, and fighters near the one
  the camera follows. The best is played once more and every tick's
  snapshot dumped to `app-preview/dumps/<fight>.json`; its seed and score
  go to `cast-picks.json`.
- `director.ts`: the camera. From where every fighter stands each frame
  (the cast saves it), how far the game's own camera zooms in and where
  it centres: the fighters that matter (round the one it follows in a
  duel or a free-for-all; the whole party with the boss or the Echoes in
  a raid or the Spire), a third of a second ahead, with room for their
  names and health bars, eased both ways and kept over the court. At
  most 1.3x (raid) to 1.6x (duel) the game's zoom. `battles.ts` patches the
  served client so the arena scene takes it (`PATCHES`: the served code's
  anchor must be there once, or the film stops); the game is unchanged,
  the HUD stays sharp and whole, and the game's own ultimate punch still
  plays on top.
- `steady-brain.ts`: the film's bots turn as people do. The Hard bot
  re-aims every tick and can turn back several times a second, which reads
  as jitter on film; this wrapper (film only, `apps/server/src/bot.ts` is
  unchanged) holds a turn back for 9 ticks and eases smaller turns in.
  Skills and dashes pass through. `cast.ts` also scores each cast's turns
  back outside hits (a turn within 0.3 s of a hit is knockback) and keeps
  the casts at 2.5 a second or fewer.
- `battles.ts`: the recorder replays a dump, one snapshot a frame, as the
  server would send them; it never simulates again. A fight simulated
  twice is not always the same fight: Node's and Chromium's floating point
  differ in the last bits and drift apart after a hundred ticks or so (an
  FFA did), and a raid rolls some of its choices with
  `crypto.getRandomValues` (`raid.ts`). A replay films exactly what was
  cast.
- `shots.ts`: what each shot stages. The touch controls, the settings
  button and the ping are hidden in the film only (as `scripts/pvp-video`'s
  phone view), and so is a PvP match's score badge (names, scores, the clock: owner, 18 Dec); the names and health over the fighters and a raid's or the Spire's boss bar stay. The Fitting
  Room is its Wardrobe, which shows only skins the player owns: no price
  is on screen.
- `measure.ts`, "Measuring motion": with `MEASURE=1` (or `only`, no
  film), where each fighter is drawn each frame goes to
  `app-preview/motion/<device>-<shot>.json`, with its jerk (the change of
  its step from frame to frame) and turns back a second.
- `clearance.ts` and `callout-room.ts`, "Callouts clear the HUD": an
  ultimate's name shows over its caster's spot for about 1.2 s, and the
  director's push can put that spot near the HUD (a raid's clock) or a
  caption. Every run checks each frame: every name's box against every
  HUD element (words, bars, timers, the party list; not the fighters'
  plates, which the name is drawn over on purpose) and the captions and
  wordmark laid over that shot (`overlays.spec.ts` writes their boxes),
  6 px apart, and prints each clash. It also saves where each name stood
  in the world (`app-preview/callouts/`). The next run's director reads
  that and, while a name is up, moves the camera up or down (or draws it
  back where the court's edge stops it), eased in before the name shows
  and out after it goes. A dump replays the same names at the same spots,
  so a measuring run (step 2) and the film agree; the film's own check
  must print 0 clashes.
- `overlays.ts`: the words in Anton capitals, ink on a cream plate whose
  left edge is the mode's own colour (`--mode-*`, one thing one colour),
  the TUSSLETAILS wordmark (small in the top-left corner of the opening,
  so the fight is what opens), and the end card on rays in Pyranda's element.
  A caption moves (`at`) where its usual spot would cover game text: on the
  iPad's Wardrobe, into the empty band between the champion and the skin's
  name.
- `edit.py`: 0.25 s crossfades between the cuts of `cuts.json` (xfade
  `fade`; its `dissolve` is a pixel dither), the words faded in and out (0.3 s),
  the match song (`apps/client/src/music/pvp.m4a`) from its top, faded out
  over the last 2 s, levelled to about −16 LUFS. Two-pass x264 at 11 Mbps,
  High profile level 4.0. Courts have no ambience (CLAUDE.md), and the
  game's synthesized effects are not in this cut: only the song. The
  owner cleared the music for promotion (18 Dec 2026: "Nhạc dùng được").

## The script

| Preview | Shot                                                  | Words                                |
| ------- | ----------------------------------------------------- | ------------------------------------ |
| 0–3 s   | free-for-all, the wordmark over it                    | Cute creatures. Zero chill.          |
| 3–9 s   | duel, Pyranda's Chestnut Storm                        | Wait for the ult.                    |
| 9–14 s  | 2v2, then free-for-all                                | Duo up or free-for-all               |
| 14–19 s | raid on Cragmuff with a party of four                 | Raid bosses with friends             |
| 19–23 s | the Spire's floor 35 (an elite floor), then the Plaza | Climb the Spire. Chill in the Plaza. |
| 23–26 s | Wardrobe: Rare, Epic, Legendary, Mythical             | Fits for days                        |
| 26–29 s | end card                                              | Free to play · In-App Purchases      |

`edit.py` prints each cut's start (`timeline.json`); the exact seconds are
there.
