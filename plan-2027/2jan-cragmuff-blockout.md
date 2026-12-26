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

## Beats (about 13 s, the raid song; LEAD 26 Dec, round 2)

The friends are Halcyra, Glacelle, Astrabun and Wombolder, none of them in
the 2.0 shot (which has Voltkit, Tidefin, Auralynx and Sunbara). Songs take
turns: the pets Reel on 30 Dec plays the Lobby's song, so this one plays
`raid.m4a` (apps/client/src/music/ on main).

What the words rest on, checked in apps/server/src/raid.ts on origin/main:
- **"IT CAN'T TURN."** A charge watches its target until it locks (`lockAt`),
  then runs straight to its end point (`bossStep`: it moves toward
  `c.tx, c.ty` and never re-aims). Cragmuff is "it" in the game's own words
  (raid-roster.ts: "Lead its charges").
- **"SO USE THE PILLAR."** A charge into a pillar breaks the pillar, staggers
  it and opens its core ("ARMOR BROKEN! Hit the glowing core."). Each pillar
  breaks once, and the arena has four.
- **The twist:** Wombolder's rush can ram it into a pillar
  (`crackTricks`: "rams Cragmuff into a pillar!"; it adds stagger).

| Time     | Picture                                                                                       | Words (bare, top) |
| -------- | --------------------------------------------------------------------------------------------- | ----------------- |
| 0.0–1.2  | It marks its lane at Halcyra; she waits, then steps aside at the last moment; it can't turn and bonks pillar 1 on a beat | IT CAN'T TURN. |
| 1.2–2.4  | The armor breaks, the core glows                                                                | SO USE THE PILLAR. |
| 2.0–4.5  | One answer at a time on the core: Focus Shot (Halcyra), Frost Breath (Glacelle), Mochi Pound (Astrabun, "rattles Cragmuff"), Bush Boomerang (Wombolder) | |
| 4.5–7.5  | The twist: it charges Astrabun, who is slow off the mark and nearly caught; Wombolder's Burrow Rush rams it into pillar 2 | |
| 7.5–10.5 | Last answers; it drops; all four jump for joy round it                                          | |
| 10.5–12.8 | End card: TUSSLETAILS, PLAY FREE, In-App Purchases                                            | |

To prove in the recorder before the real take: that Wombolder's rush, timed
by the script, really slams a charging Cragmuff into the pillar. If the
engine won't do it, the fallback twist is that it skids past Astrabun and
the second bait (Glacelle) leads it into pillar 2.

Camera: wide enough for the lane and the pillars in play (about 800 world
units high, as in the trial), following the fight and easing in on the
stunned ram (about 690). Nobody's face is cut by the frame; the HUD is hidden.

## Open before filming

1. The owner's yes on the trial's shape (asked through LEAD).
2. Whether main's raid recorder (pvp-video cast-match) can script the bait
   runs, or whether the other session's scripted-fight tools
   (reels-2-0/script.ts) need porting to main (they also use
   launch-reel/open-fight.ts, which main lacks).
3. Every move's real art on main checked frame by frame, so no old drawing
   slips in.
