# App Store app previews

The game's App Store app previews, one for iPhone and one for iPad, in
landscape, English: about 29 seconds of the real client, filmed frame by
frame, with Poster words over it and the game's own match song under it.
The owner approves them before anything goes to App Store Connect; this
folder only makes the files.

```bash
export PW_CHROMIUM=/opt/pw-browsers/chromium-1243/chrome-linux64/chrome
# 1. Film every shot on both devices (about 15 min a device).
npx playwright test --config scripts/app-store/preview/playwright.config.ts record.spec.ts --trace off
# 2. Draw the words and the end card (seconds; fails on a fallback font).
npx playwright test --config scripts/app-store/preview/playwright.config.ts overlays.spec.ts
# 3. Cut, lay the words and the song, encode to Apple's specification.
python3 scripts/app-store/preview/edit.py
```

`DEVICES=iphone`, `SHOTS=duel,raid` and `FRAMES=<n>` (a quick look) narrow
the filming. Everything goes to `app-preview/` (not committed).

## Apple's specification

From developer.apple.com, "App preview specifications" (read 18 Dec 2026;
check it again before an upload, the table moves):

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

- `devices.ts`: the iPhone is filmed as an iPhone Pro Max held sideways
  (956 × 440 points, its insets) at 2×, 1912 × 880, scaled in the edit to
  1920 × 886 (0.4 % wider, 0.7 % taller). The iPad is an iPad Pro 13"
  (1376 × 1032 points, iPadOS's web view, the game's own iPad layout) at the
  pixel ratio that lands on 1600 × 1200, so it is framed for 4:3 and never
  letterboxed.
- `film.ts`: the page runs on Playwright's clock; each frame steps it by
  1/30 s (the game loop, the arena's tick and the CSS animations) and the
  screenshot goes to ffmpeg, so the footage is smooth however slow this
  machine draws (as `scripts/ult-video` and `scripts/pvp-video`).
- `battles.ts`: the fights are the server's simulation in the page, every
  fighter the game's own bot at Hard, one tick a frame; health is held over
  a floor so no round ends mid-shot, and an ultimate is cued where the cut
  wants one (that seat's bot steps aside for one tick).
- `shots.ts`: what each shot stages. The touch controls, the settings
  button and the ping are hidden in the film only (as `scripts/pvp-video`'s
  phone view); names, health, the score and the clock stay. The Fitting
  Room is its Wardrobe, which shows only skins the player owns: no price
  is on screen.
- `overlays.ts`: the words in Anton capitals, ink on a cream plate whose
  left edge is the mode's own colour (`--mode-*`, one thing one colour),
  the TUSSLETAILS wordmark, and the end card on rays in Pyranda's element.
- `edit.py`: dissolves between the cuts, the words faded in and out
  (0.3 s), the match song (`apps/client/src/music/pvp.m4a`) from its top,
  faded out over the last 2 s, levelled to about −16 LUFS. Two-pass x264 at
  11 Mbps, High profile level 4.0. Courts have no ambience (CLAUDE.md), and
  the game's synthesized effects are not in this cut: only the song.

## The script

| Preview | Shot                                      | Words                                |
| ------- | ----------------------------------------- | ------------------------------------ |
| 0–3 s   | free-for-all, the wordmark over it        | Cute creatures. Zero chill.          |
| 3–9 s   | duel, Pyranda's Chestnut Storm            | Wait for the ult.                    |
| 9–14 s  | 2v2, then free-for-all                    | Duo up or free-for-all               |
| 14–19 s | raid on Cragmuff with a party of four     | Raid bosses with friends             |
| 19–23 s | the Spire's floor 50, then the Plaza      | Climb the Spire. Chill in the Plaza. |
| 23–26 s | Wardrobe: Rare, Epic, Legendary, Mythical | Fits for days                        |
| 26–29 s | end card                                  | Free to play · In-App Purchases      |

`edit.py` prints each cut's start (`timeline.json`); the exact seconds are
there.
