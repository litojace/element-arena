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

| Scene | Shots  | State        | Hours | Rounds | Yes    |
| ----- | ------ | ------------ | ----- | ------ | ------ |
| 1     | 1–7    | locked       | 1.8   | 3      | 30 Dec |
| 2     | 8–14   | locked       | 3.7   | 3      | 30 Dec |
| 3     | 15–20  | locked       | 1.5   | 2      | 30 Dec |
| 4     | 21–26  | locked       | 3.7   | 4      | 30 Dec |
| 5     | 27–31  | locked       | 3.2   | 3      | 30 Dec |
| 6     | 32–39  | locked       | 2.5   | 4      | 30 Dec |
| 7     | 40–43b | locked       | 4.5   | 5      | 30 Dec |
| 8     | 44–47  | locked       | 7.5   | 8      | 30 Dec |
| 9     | 48–52  | locked       | 4.3   | 4      | 30 Dec |
| 10    | 53–57  | being filmed | 3.8   | 4      |        |
| 11    | 58–62  | being filmed | 3     | 2      |        |
| 12    | 63–64  | being filmed | 2     | 3      |        |

What comes next (30 December, 9 PM): the ink arm in one piece (56 and 57 are
filmed with it; 62 and 63 to film), short clips of 56, 62, 63 to the council,
then scenes 10, 11, 12 to the lead. Then scenes 2 to 6 for the new spoon, the
chestnut's one size and the shadows in the air: film 26, 33, 35, 36, 37, 39, 10
to 14, 16, 20, 25, 27, 29b, 30, 31 (21 to 24, 25b and 38 are filmed); in 10 and
26 the bag keeps its place before or behind the paws and its size. A strip of
the spoon in motion to the lead first, compare with the locked files, one
before-and-after clip a scene, lock again.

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
