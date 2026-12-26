# Sat 2 Jan: four friends vs Cragmuff (block-out, before filming)

Filmed on **main** (not 2.0). The shape follows the other session's trial
(`trials/raid-cragmuff` on claude/instagram-2-0-reels-pictures): a wide camera
that follows, one readable answer at a time, bare words at the top over plain
floor. The owner's word on that shape is still awaited, so this is a plan
only. Nothing is filmed yet.

## What changes for main

- **No ultimates.** On main, Riptide Wave (Tidefin) and Thunderstorm (Voltkit)
  are ultimates, and main's ultimates are the old drawings (why the ultimates
  Reel was dropped). Only basic skills and dashes are used:
  - Voltkit: Static Lance, Static Glide
  - Tidefin: Gill Siphon, River Dash
  - Auralynx: Prism Shot, Shatter Paw
  - Sunbara: Yuzu Toss
  (Names checked in packages/shared/src/characters.ts on origin/main.)
- **Cragmuff's mechanic is main's own.** Its signature is "Bait its charge
  into a pillar" and its blurb says "bonk it dizzy, then hit the crystal core
  on its chest" (packages/shared/src/raid-roster.ts on origin/main). The art
  is main's boss-cragmuff-rig.

## Beats (15 s Reel, Lobby song; ~2 s end card)

| Time      | Picture                                                                    | Words (bare, top) |
| --------- | -------------------------------------------------------------------------- | ----------------- |
| 0.0–1.1   | Cragmuff marks its charge lane; Tidefin (River Dash) and Auralynx sprint across it, one each way; Voltkit glides out last (Static Glide) | TINY TEAM. BIG PROBLEM. |
| 1.1       | It hits the pillar on a beat: dizzy stars                                  |                   |
| 1.6–4.5   | One answer at a time on the dizzy ram's core: Static Lance, Yuzu Toss, Prism Shot, Gill Siphon, Shatter Paw | (words fade at 1.6) |
| 4.5–7.5   | It wakes and stamps or charges again; they scatter, one bait run more into the second pillar | READ THE MARK. |
| 7.5–11    | Second dizzy, last answers, it drops; all four jump for joy round it       |                   |
| 11–13     | End card: TUSSLETAILS, PLAY FREE, In-App Purchases                         |                   |

Camera: wide enough for the lane and both pillars (about 800 world units
high, as in the trial), easing in on the dizzy ram (about 690). Nobody's face
is cut by the frame; the HUD is hidden.

## Open before filming

1. The owner's yes on the trial's shape (asked through LEAD).
2. Whether main's raid recorder (pvp-video cast-match) can script the bait
   runs, or whether the other session's scripted-fight tools
   (reels-2-0/script.ts) need porting to main (they also use
   launch-reel/open-fight.ts, which main lacks).
3. Every move's real art on main checked frame by frame, so no old drawing
   slips in.
