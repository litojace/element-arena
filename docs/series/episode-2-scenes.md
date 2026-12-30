# Episode 2, scene by scene

The way of working from 30 December 2026: first a small draft of the whole
film (story, places, pace, faces), then one scene at a time. A scene is
finished, checked, seen by the council, the lead and the owner, and locked. A
locked scene is a finished video: nothing films it again.

The scenes are in `scripts/series/episodes/ep2/plan/scenes.ts`. All tools are
in `scripts/series/episodes/ep2/film/`:

| Step                        | Tool                                                     |
| --------------------------- | -------------------------------------------------------- |
| The small draft             | `draft-cut.mts <out.mp4> <sound.wav> <folder>[@fps]…`    |
| Film one scene              | `draw-cut.mts <folder> --fps 30 --scene 3`               |
| Its cuts, from shot to shot | `check-jumps.mts 14 21` (one shot more at each border)   |
| Nobody flips, eyes open     | `check-turns.mts 14 21`                                  |
| Its video, to be shown      | `show-scene.mts 3 <folder> <vault>`                      |
| Lock it, after the yes      | `lock-scene.mts 3 <vault> 2026-12-30`                    |
| Join the film               | `join-scenes.mts <out.mp4> <sound.wav> <vault> <folder>` |

What is locked is the very file that was shown, however far the code has gone
on by then. The vault is a checkout of the branch
`claude/series-ep2-locked-scenes`, which holds nothing but these videos.

The locks are in `locked-scenes.json`: scene, commit, video, its SHA-256, what
was planned in it, the day of the yes. The join stops when a locked video was
swapped, or when a shot's length, a line or a sound in it was changed. Music
and room tone go on over the borders, so a lock does not hold them.

The film has 30 pictures a second, so a scene to be locked is filmed at 30.
Tests may be slower.

A frame is old only when a file it is drawn from has changed
(`scripts/series/drawing-code.ts`): mending a check or a tool films nothing
again.

## The log

Hours before 30 December were not kept for each scene; since then they are
estimates, since scenes are filmed side by side. A round is one time a
scene is shown for a yes.

| Scene | Shots  | State       | Hours | Rounds | Yes |
| ----- | ------ | ----------- | ----- | ------ | --- |
| 1     | 1–7    | shown       | 1.8   | 3      |     |
| 2     | 8–14   | shown       | 3.7   | 3      |     |
| 3     | 15–20  | shown       | 1.5   | 2      |     |
| 4     | 21–26  | shown       | 2.3   | 2      |     |
| 5     | 27–31  | shown       | 2.7   | 2      |     |
| 6     | 32–39  | in work     | 0.7   | 0      |     |
| 7     | 40–43b | small mends | 0     | 0      |     |
| 8     | 44–47  | small mends | 0     | 0      |     |
| 9     | 48–52  | small mends | 0     | 0      |     |
| 10    | 53–57  | small mends | 0     | 0      |     |
| 11    | 58–62  | small mends | 0     | 0      |     |
| 12    | 63–64  | small mends | 0     | 0      |     |

## Faults known, by scene

Seen while the first draft was made; not mended yet.

- **6:** 37, Cindrake sits in one frame; 39, the box's last frame before the
  arms.
- **7:** 43, Cindrake stands in one frame; the spoon has to keep its speed over
  the cut from 42 to 43 until the bubble holds it.
- **8:** 44 at 3.13 s, arm, spoon and face change in one frame; 47 at 1.03 s,
  the spoon is in the paw and nobody reached for it.
- **9:** 50, the paws are up to 1.6 cm off the box; 51, Pyranda is cut by the
  picture's right edge, and has the bag at once.
- **10:** 56 and 57, Pyranda and Voltkit are hidden behind Cindrake.

## Actions there are

None has the owner's own yes yet: that comes with the first scene that shows
it, and is written down here then. No new one is built unless a scene needs
it. Paths are under `scripts/series/episodes/ep2/`.

| Action                                   | Where                                                     | Seen in          | Yes |
| ---------------------------------------- | --------------------------------------------------------- | ---------------- | --- |
| Walk, at any pace, from place to place   | `film/moves.ts` `walks`                                   | 6, 8, 13, 43, 47 |     |
| Step aside while facing us, or be pulled | `film/side-steps.ts` `sideSteps`                          | 10               |     |
| Run in, hop by hop, and lunge            | `film/motions/chase.ts`, `cast/strides.ts` `LUNGING`      | 25               |     |
| Push the box along the bench             | `cast/push-poses.ts` `pushes`, `film/motions/pushing.ts`  | 24, 30, 31, 33   |     |
| Hold against the box, heels planted      | `cast/push-poses.ts` `holds`, `cast/strides.ts` `PLANTED` | 31, 33, 36       |     |
| Head down behind the box, eyes shut      | `cast/push-poses.ts` `headDownOn`                         | 27, 36           |     |
| Carry the box on its head                | `film/motions/arriving.ts`, `cast/on-the-head-check.ts`   | 3–12             |     |
| Carry the box in both arms, set it down  | `cast/box-on-paws.ts`, `film/motions/butter.ts` (51)      | 50, 51           |     |
| Bag under one arm                        | `cast/with-bag.ts` `withBag`                              | 4–10, 51, 61     |     |
| Lean, bow, tilt the head, ears back      | `cast/leaning.ts`                                         | most             |     |
| Arms from one pose into the next         | `film/moves.ts` `armsThrough`                             | most             |     |
| Blink, breathe, speak                    | `film/life.ts` `lives`                                    | all              |     |

Leaning on the lid is not there: no shot of episode 2 has it.
