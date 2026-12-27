# Reel 4, the Plaza: fifth version, with the pond

The fourth version with one new beat between the orbs and the dance. Everything
else is the approved film, frame for frame. 19.6 s: 17.4 s of the Plaza, then the
end card. For review only, nothing posted before 2.0.

- **4-plaza.mp4**: the film, with its sound. **pond.jpg**: the new beat's last picture.
- **cover.jpg**, **caption.txt**: unchanged. **costumes-3x.jpg**: the dancers.
- **30s-1..5.jpg**: every frame, 15 in a row, 4 s a sheet.

| from | to     | what happens                                                                                    | words                           |
| ---- | ------ | ----------------------------------------------------------------------------------------------- | ------------------------------- |
| 9.6  | 11.3 s | Pyranda, who has just lost the last orb, sits on the dock; the float bobs, a nibble (10.3 s)    | "Or just fish."                 |
| 11.3 | 11.9 s | The float goes under, "!"                                                                       |                                 |
| 11.9 | 12.6 s | Out comes a teapot with a crab living in it (the game's Teapot Hermit)                          |                                 |
| 12.6 | 14.2 s | The camera comes in on Pyranda's face, the teapot in its paws; then the dance, on the bar       | "Is that a teapot?"             |

Pyranda and not Mossloth, as first planned: Mossloth's long arm hides the catch,
and Pyranda is the one who has just lost the orb.

## Changed for the film

- The reeling in is left out (a screen of its own in the game): the tap brings the
  catch straight out of the water, so we never see how a fish is fought.
- The catch is held up for 1.6 s; the game holds it 0.4 s, then opens its card.
- The fish is chosen. It is one that bites by day, an uncommon one.
- The gold ring round whoever plays is not drawn: nobody else in the film has one.
- The camera is nearer than a player may zoom (2, then 3; the game stops at 1.5).

## Sound

Song `lobby`, as before; the bite falls on its beat, the catch leaves the water on
the next. The nibble, bite, leap and catch are the game's approved fishing sounds
(#1908), played by the game's own code. They are on main but not on 2.0 yet, so that
one commit is on this branch as well. The bite, the leap and the catch start within
0.03 s of their picture; the nibble, a soft one, 0.07 s into its dip. The jingle that comes with a catch's card is
not heard, as the card isn't shown. -14.0 LUFS, peak -2.0 dB.
**Nobody has listened to it yet.**

## Seen and left

- "Is that a teapot?" lies over the edge of a flower bush; it reads.
- The signs "PLAZA CUP" and "DASH" are cut by the top and the side of the picture until the camera comes in.
- The rest as listed for the fourth version (`4-plaza-4/README.md`).

Code: 78c7e99f9. Game: `claude/game-2-0` at 294ce8074 for the pond, earlier heads for
the rest (`4-plaza-4/README.md`).
