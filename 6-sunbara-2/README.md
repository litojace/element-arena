# Reel 6: Sunbara, remade

`6-sunbara.mp4`, 1080x1920, 30 frames a second, 15.1 s: 12.9 s of moves, then
the end card (2.2 s). Song `pvp`; every cut and every move's blow falls on a
beat. For review only. It replaces `../6-sunbara/`.

- **30s-1..5.jpg**: every frame, 10 in a row, 3 s a sheet.
- **moves-270px-each.png**: stills of each move at the size a phone shows.
- **cover.jpg**: a frame of the first shot with its line.
- **caption.txt**: the written one, now "Meet Sunbara". Yuzu Toss is left out,
  since the Reel doesn't show it.

## What happens

| Seconds      | Court          | Line                    | Story                                                                                                                                                                                            |
| ------------ | -------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 0.0 to 4.3   | Frostbite Lake | Meet Sunbara. Spa time! | It dozes alone in the snow. Hurt Astrabun runs in, Cindrake behind it. A spring opens round Astrabun (1.7 s). Two fire snaps don't stop it: it turns and knocks Cindrake out (3.1 s). Both smile |
| 4.3 to 8.6   | Crystal Hollow | Rise and shine.         | It dozes. Three walk up and each gets one hit in. A held breath. Daybreak (7.1 s) blasts all three away; Wombolder is out                                                                        |
| 8.6 to 12.9  | Ember Forge    | Plugged into the sun.   | Wombolder is pinned by two. Sunlink (9.9 s): it glows, walks through the shots and knocks Tidefin out (11.5 s). Mossloth leaves                                                                  |
| 12.9 to 15.1 |                |                         | Play free                                                                                                                                                                                        |

## Checked

- Every frame read at 30 a second.
- Turns: at most 0.42 a second (limit 1.5); no facing under 0.25 s.
- Each shot ends on a knockout by the move it is about, still in the picture and
  held for at least 1 s (`tests/unit/reels-2-0-sunbara.test.ts`).
- Sound: -14.1 LUFS, peak -1.9 dB, every hit has its sound (levels measured round
  each). **Nobody has listened to it yet.**

## Not perfect

- You asked that the friend "comes out full". It doesn't: in the game's rules the
  spring gives back about as much as the two fire snaps take (55 health before,
  52 after). The picture shows the healing marks, no number, and the caption only
  says that it heals.
- Daybreak hits all three in the same instant, so they flash white together for
  two frames.
- Tidefin's needles are heard mostly as they are thrown, softly as they land.
- Those knocked out come into the fight with little health, so one hit is enough.

Game: claude/game-2-0 at 191009819 (with the burn marks), High graphics, default
looks. Staged: where each stands, runs and casts; the hits, throws, healing and
effects are the game's own. Hidden: names, health bars, numbers, rings round the
feet.
