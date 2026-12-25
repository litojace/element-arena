# Filming the 18 ultimates

What made the 18 square films (1080 × 1080, 60 fps, High, no HUD, the new skill sounds, no music) from `claude/game-2-0` at 0aaad77ed. The films themselves are not in the repo.

- `zz-kit-dump.ts` (in `scripts/skill-sfx/`) plays each ultimate in the real simulation, with the court's own hazards held still.
- `zz-close.spec.ts` (in `scripts/pvp-video/`) films that match. `WARM` plays the seconds before the move unfilmed: without them the first 0.3 s of a wind-up is missing from the film (never from the game).
- `plan.json`: court, place, frame, and where each film ends. `ult2.sh` films, `ultcut.sh` cuts again, `ultstrip.sh` lays out a frame every 0.2 s, `ulttiming.sh` and `ultsync.py` compare each hit's sound with its picture.

The scripts name one session's scratch folder (`S=`): change it first.
