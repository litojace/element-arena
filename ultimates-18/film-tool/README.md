# Filming the 18 ultimates

What made the 18 square films (1080 × 1080, 60 fps, High, no HUD, the new skill sounds, no music) from `claude/game-2-0` at 0aaad77ed. The films themselves are not in the repo.

- `zz-kit-dump.ts` (in `scripts/skill-sfx/`) plays each ultimate in the real simulation, with the court's own hazards held still.
- `zz-close.spec.ts` (in `scripts/pvp-video/`) films that match. `WARM` plays the seconds before the move unfilmed: without them the first 0.3 s of a wind-up is missing from the film (never from the game).
- The film's camera follows each plan's `path` (`[seconds after the press, x, y, width]`), easing between its points; the off-screen arrow is hidden, and the words on screen are checked for a font fallback while filming (`tests/visual/font-fallback.ts`).
- `plan.json`: court, place, frame, seconds after the move (`after`), and where each film ends (`end`, in seconds of film). `ult3.sh` films (`LOOK=1`: three stills instead, to settle the frame first), `ultcut.sh` cuts again, `NAMEAT=.25 ult3.sh` measures the room round each name bar (`ultname.py`: whole on all four sides or CUT), `ultstrip.sh` lays out a frame every 0.2 s, `ulttiming.sh` and `ultsync.py` compare each hit's sound with its picture.
- Choosing a court: the move's colours against the floor (white on dark stone, green and violet on snow), with no pond, rail or belt under it.

The scripts name one session's scratch folder (`S=`): change it first.
