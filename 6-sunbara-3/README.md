# Reel 6: Sunbara, third take

`6-sunbara.mp4`, 1080x1920, 30 frames a second, 15.5 s: 13.3 s of moves, then
the end card (2.2 s). Song `pvp`; every cut and every move's blow falls on a
beat. For review only. It replaces `../6-sunbara-2/`.

- **30s-1..5.jpg**: every frame, 10 in a row, 3 s a sheet.
- **moves-270px-each.png**: stills of each move at the size a phone shows.
- **cover.jpg**: a frame of the first shot with its line.
- **caption.txt**: unchanged.

## What changed since the second take

1. **Words on clear floor.** Shot 1 stands further left, away from the blue
   crystals. Shot 3 is on the open right side of Sweet Kitchen, without the mixing
   bowl, and lower in the picture, so the Sunlink's arch stays under the words. In
   shot 2 the words no longer sit against the gold crystal.
2. **Other foes in shot 2:** Coilemur, Duskveil and Halcyra. Wombolder is only the
   friend now. None of the three is a foe elsewhere in this Reel. Duskveil also
   shows in Pyranda, and Halcyra in one shot of Terradon.
3. **Daybreak's throw is not seen as a flight yet.** The game throws each foe about
   80 units, but draws it in one frame of this film (two at 60 frames a second), so
   they jump instead of fly. An earlier version of this note said they visibly fly
   outwards; that was wrong. It is the game's own drawing of every push on another
   fighter, not the film's. The end is held 0.4 s longer. To be filmed again once
   it is decided.

## What happens

| Seconds      | Court          | Line                    | Story                                                                                                                                                                            |
| ------------ | -------------- | ----------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0.0 to 4.3   | Frostbite Lake | Meet Sunbara. Spa time! | It dozes alone in the snow. Hurt Astrabun runs in, Cindrake behind it. A spring opens round Astrabun. Two fire snaps don't stop it: it turns and knocks Cindrake out. Both smile |
| 4.3 to 9.0   | Crystal Hollow | Rise and shine.         | It dozes. Three walk up and each gets one hit in. A held breath. Daybreak (7.1 s) blasts all three away; Duskveil is out, the other two are thrown to the sides                  |
| 9.0 to 13.3  | Sweet Kitchen  | Plugged into the sun.   | Wombolder is pinned by two. Sunlink (10.3 s): it glows, walks through the shots and knocks Tidefin out (11.9 s). Mossloth leaves                                                 |
| 13.3 to 15.5 |                |                         | Play free                                                                                                                                                                        |

## Checked

- Every frame read at 30 a second.
- Turns: at most 0.42 a second (limit 1.5); no facing under 0.25 s.
- Each shot ends on a knockout by the move it is about, still in the picture and
  held for at least 1 s (`tests/unit/reels-2-0-sunbara.test.ts`).
- Sound: -14.1 LUFS, peak -1.9 dB. **Nobody has listened to it yet.**

## Not perfect

- You asked for the stunned faces to be held. The game draws none on a champion:
  they wince for about 0.1 s, then look as usual while the stun (0.5 s) runs. So
  the throw and the light are the payoff.
- Astrabun isn't full at the end (you said that is fine).
- Daybreak hits all three in the same instant, so they flash white together for
  two frames.
- Halcyra and Coilemur land near the picture's sides, whole but close to the edge.
- Tidefin's needles are heard mostly as they are thrown, softly as they land.
- Those knocked out come into the fight with little health, so one hit is enough.

Game: claude/game-2-0 at 1950c3cf4 (with the dizzy face), High graphics, default
looks. Staged: where each stands, runs and casts; the hits, throws, healing and
effects are the game's own. Hidden: names, health bars, numbers, rings round the
feet.
