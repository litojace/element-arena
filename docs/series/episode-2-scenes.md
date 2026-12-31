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
| Passed, waits for the owner | `lock-scene.mts 3 <vault>`                               |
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
scene is shown for a yes. "Waits": the lead and the council passed it, the
owner has not answered yet; it has no "yes" in `locked-scenes.json`. "Again":
it is filmed once more before it is shown.

| Scene | Shots  | State  | Hours | Rounds | Yes    |
| ----- | ------ | ------ | ----- | ------ | ------ |
| 1     | 1–7    | locked | 2.3   | 4      | 30 Dec |
| 2     | 8–14   | waits  | 6     | 5      |        |
| 3     | 15–20  | waits  | 2.4   | 4      |        |
| 4     | 21–26  | waits  | 5.2   | 6      |        |
| 5     | 27–31  | waits  | 4.3   | 5      |        |
| 6     | 32–39  | waits  | 4.4   | 6      |        |
| 7     | 40–43b | locked | 4.5   | 5      | 30 Dec |
| 8     | 44–47  | locked | 7.5   | 8      | 30 Dec |
| 9     | 48–52  | locked | 5.3   | 5      | 30 Dec |
| 10    | 53–57  | again  | 5.5   | 7      |        |
| 11    | 58–62  | waits  | 5     | 5      |        |
| 12    | 63–64  | waits  | 2.7   | 5      |        |

What comes next (31 December, 7:45 AM): scenes 2 to 6 and 11 of the one take are
in the vault, passed, and shown to the owner; so are 12 and the older 10. Mended
since then, in the vault's folder `again/`: scene 1 (shot 6, Pyranda's ears),
scene 9 (shot 52, Cindrake's tail) and scene 10 (54 and 55, Cindrake's tail on
the floor; 56 and 57, the light of Voltkit's tail off Pyranda's head). In shot 6
the frames are the locked ones with nothing but the box round the ears from the
new take, so that nothing else moved. To look at:
`scripts/series/renders/ep2-ends/`. The council has 1 and 10, then the lead, then
the owner. The files in the vault itself stay the scenes until the owner's yes to
the new ones. With each yes, and the lead's word with its day:
`lock-scene.mts <scene> <vault> <day>`, for a mended scene after its two files
have moved from `again/` into the vault.

The files of scenes 1 to 6 were encoded once more on 30 December from the same
frames, in the frames' own levels (scripts/series/video-levels.ts); before that
they were 1 to 2 of 255 darker. The older files are at the vault's c4f38cff4.

## Faults known, by scene

Seen while the first draft was made; not mended yet.

None open: what 37 and 39 had was mended before scene 6 was locked.

## Actions there are

The owner's yes to one comes with the first scene that shows it, and is
written down here then. No new one is built unless a scene needs it. Paths are under `scripts/series/episodes/ep2/`.

| Action                                   | Where                                                     | Seen in          | Yes    |
| ---------------------------------------- | --------------------------------------------------------- | ---------------- | ------ |
| Walk, at any pace, from place to place   | `film/moves.ts` `walks`                                   | 6, 8, 13, 43, 47 | 30 Dec |
| Step aside while facing us, or be pulled | `film/side-steps.ts` `sideSteps`                          | 10               | 30 Dec |
| Run in, hop by hop, and lunge            | `film/motions/chase.ts`, `cast/strides.ts` `LUNGING`      | 25               | 30 Dec |
| Push the box along the bench             | `cast/push-poses.ts` `pushes`, `film/motions/pushing.ts`  | 24, 30, 31, 33   | 30 Dec |
| Hold against the box, heels planted      | `cast/push-poses.ts` `holds`, `cast/strides.ts` `PLANTED` | 31, 33, 36       | 30 Dec |
| Head down behind the box, eyes shut      | `cast/push-poses.ts` `headDownOn`                         | 27, 36           | 30 Dec |
| Carry the box on its head                | `film/motions/arriving.ts`, `cast/on-the-head-check.ts`   | 3–12             | 30 Dec |
| Carry the box in both arms, set it down  | `cast/box-on-paws.ts`, `film/motions/butter.ts` (51)      | 50, 51           | 30 Dec |
| Bag under one arm                        | `cast/with-bag.ts` `withBag`                              | 4–10, 51, 61     | 30 Dec |
| Lean, bow, tilt the head, ears back      | `cast/leaning.ts`                                         | most             | 30 Dec |
| Arms from one pose into the next         | `film/moves.ts` `armsThrough`                             | most             | 30 Dec |
| Blink, breathe, speak                    | `film/life.ts` `lives`                                    | all              | 30 Dec |
| Eat from the spoon: open, in, rest, out  | `cast/spoon-to-mouth.ts`                                  | 52, 54           | 30 Dec |

Leaning on the lid is not there: no shot of episode 2 has it.
