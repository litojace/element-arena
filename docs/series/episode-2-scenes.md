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
| 1     | 1–7    | locked | 5     | 7      | 1 Jan  |
| 2     | 8–14   | locked | 7.5   | 6      | 1 Jan  |
| 3     | 15–20  | locked | 4.4   | 6      | 1 Jan  |
| 4     | 21–26  | locked | 10.3  | 12     | 31 Dec |
| 5     | 27–31  | locked | 6     | 6      | 1 Jan  |
| 6     | 32–39  | locked | 12.2  | 13     | 1 Jan  |
| 7     | 40–43b | locked | 5.3   | 7      | 1 Jan  |
| 8     | 44–47  | locked | 11.3  | 12     | 1 Jan  |
| 9     | 48–52  | locked | 6.8   | 7      | 1 Jan  |
| 10    | 53–57  | locked | 6.3   | 9      | 1 Jan  |
| 11    | 58–62  | locked | 6.3   | 7      | 1 Jan  |
| 12    | 63–64  | locked | 6     | 9      | 1 Jan  |

What comes next (31 December, 10 AM PT): **the shadow mends.** The owner asked
about Cindrake's shadow in 4 to 6, and the lead had the whole film swept by the
same rules. All 12 scenes but 7 and 8 have shots filmed anew; which, is told by
`opened` in `locked-scenes.json`. The new takes go to the vault's `again/`; the
approved videos stay in use until the owner's yes to an old-beside-new picture.

The owner sent 4 and 6 back the same day: a shadow over the box, toes cut off by
it, and the bench's end that trembled in 36. The lead's order of filming since:

1. 4 and 6: locked anew on 31 December (the owner's yes, 5:38 PM PT): the run,
   the leap and the throw as approved before, shadows and the far foot mended.
   7: opened for one thing, Pyranda's far foot in 40 and 41; locked anew the
   same day (the owner's yes, 8:07 PM PT).
2. Locked anew (the owner's yes, 31 December, 8:53 PM PT): 12, 11, 10, 9. The box's last place, all its foot on the marble (`BOX_LAST` in
   `kitchen-map.ts`; the owner's yes to it, 31 December). 12 carries the lamps' sound the owner chose: A2
   (`plan/lamps-back.ts`).
3. 8: 45, 46 and 47, shadows; 44 and 47, the legs' inner line. Locked anew on
   1 January (the owner's yes, 12:42 AM PT), with the tail's new shadow (below).
4. 5: 27, 30, 31 and Voltkit's lids in 29. 3: 15, 16, 20, and 17 for the legs.
   2: 14, and 13 for the legs. 1: 5, and 4 and 6 for the legs and the trembling
   lines. Looked at by the owner's measure below and left as approved: 10, 12,
   18, 29b.

5. The box's track on the table (the owner, 1 January, 1:55 AM PT: it was gone
   from the oven's blast on; its look approved 2:40 AM PT): 36, 37, 39 to 41,
   42b, 43, 44, 47, 49 to 51, 53, 55, 58 to 61, 63 and 64 filmed anew, all else
   the same to the picture (`episode-2-traces.md`). Shown whole; 6 to 12 are locked anew on the owner's yes to the film, picture
   and sound (1 January). It is the vault's `film/do-not-open-ep02-the-wrong-door.mp4`. About
   2.5 hours, two rounds of the look (A, B). In 42b, 43 and 49 the approved
   pictures stay, with only the track's place from the new take: they had been
   filmed by older code than their scenes' locks name.

6. Voltkit's goggles of 2.0, the oven's inside, and who faces whom in 17 to 19
   (the owner's yes to the pictures, 1 January). 38 shots had Voltkit or the
   oven by the film's code and were filmed in 2 hours 25 minutes, one round.
   Held against the approved film picture by picture, 30 of them changed:
   1, 3 to 6, 8 to 11, 15, 17 to 19, 25, 27 to 29, 31, 33, 36, 37, 39, 42b, 43,
   47, 49, 55 to 57 and 63. In 7, 12, 51, 52, 54, 58, 59 and 64 nothing of it
   shows: they keep their approved takes. Besides what was asked, the
   feet's shadows reach a little toward the tail, by the rule of 1 January for
   every shot filmed anew. Locked (the owner's yes to the whole film, 1 January,
   7:05 PM PT). The film and scenes before are kept in the vault:
   `film/do-not-open-ep02-the-wrong-door-before-goggles.mp4`, `before-goggles/`.
   Next time, draw one picture of each such shot first and compare: a name in
   the code is not yet somebody in the picture.

7. Shot 16's line (the owner, 1 January, 8:50 PM PT): Cindrake points to its own
   right, so "Last one on the left!" became "Last one, that way! Gimme!". One
   call, three takes, 162 credits; the chosen one is fitted to the old line's
   length, so nothing else moves. Only 16 is filmed again, about 15 minutes, one
   round. The other 5,300 pictures are the locked film's to the bit: 16 begins
   and ends on a key picture of the film's video, so its stretch was swapped and
   the rest copied, and so were the 144 sound packets round the line. Film such a
   shot with `draw-cut.mts --fps 30`: without it every second picture is drawn.
   Locked (the owner's yes after hearing it, 1 January, about 9:10 PM PT). The
   film and scene 3 before it are kept in the vault:
   `film/do-not-open-ep02-the-wrong-door-before-that-way.mp4`, `before-that-way/`.

Scene 1's 4, 5 and 6 take today's ears for Pyranda (each folds about its own
root, `engine/side-ears.ts`), as scenes 3 to 6 and 11 have them: in 5 the near
ear stands a little lower than in the approved take, in 6 the corner at the
forehead goes. The owner sees old beside new with the scene
(`again/shot-05-ears.jpg` in the vault) and has the last word.

The legs' inner line (a dark line beside the near arm, or one that ends blunt
and swings with each step; the owner found it in episode 1, 31 December) is
mended once, by episode 1's session, in the shared leg drawing. 47, 44, 31, 30,
27, 17, 13, 4 and 6 wait for that commit; so do 24, 25 and 25b, which are filmed
beside scene 4's locked take for the owner to choose. The owner chose the new
ones (31 December); scene 4 is locked with them.

Before a scene is filmed: `check-over.mts` with `--every 1` and
`check-room-lines.mts` over its shots with the code of the day.

In 50 and 51 the box covers the paws that bear it from below. The mend of the
scrap below (`aaf839581`) had brought them over its front; `30ae3f0d5` puts that
right, so whoever takes the first commit needs the second.

On 31 December a scrap of a tiny box was found in the corner of whoever holds the
box at the paws (`cast/held-box.ts`, a held box drawn as a mask). It is mended.
Filmed before that, the drawings of 27 and 30 have it too, and are filmed anew;
in 21 and 22 it fell outside the picture.

Left as it is, by name: 7 (a sliver of shadow in 42b and 43, too small to see);
the landing in 39; the order changes in `film/swaps-that-are-meant.ts`.

**A mend of a shadow or an edge never changes how anybody moves or stands in an
approved scene** (owner and lead, 31 December: scene 4's shadows had been mended
by shortening Cindrake's run). Mend the shadow, never the pose, the step, the
place or the camera. If it can't be done without, ask the lead first, with a
strip of before and after. Proof before filming: everything each picture stages
(places, legs, arms, leans, props, camera), as numbers, against the code of the
owner's yes; for scenes 1 to 12 that is `af8dd0f3c`. Cindrake's foot passing
before the box's side as it runs (24, 25, 25b, 27) is as the owner approved it.

**The measure for shadows** (owner, 31 December: "nói chung shadow thì cũng ko
cần quá khắc khe là giống ngoài đời, t chỉ cần nó được đặt đúng vị trí tiếp xúc,
đúng size và ko đè lên đồ vật mà nó ko nên đè là được"). A shadow needn't be
strict like real life. It is at fault only when:

- it isn't where the thing touches the surface;
- it has the wrong size;
- it lies over a thing it shouldn't cover;
- or it blinks or jumps while it is seen.

How soft or dark it is, or a few pixels of reach, is no fault: nothing is filmed
anew for it. What is filmed anew gets one pass of `check-footing.mts` and
`check-over.mts`, every second picture; pictures that haven't changed are not
scanned again. By this measure Cindrake stands in 13, 14, 16 and 20 where the
approved take has it (its 12 cm further back were for a shadow's reach).

**A tail has no shadow of its own** (owner, 31 December: a round dark spot under
it is wrong; the shadow at the feet only spreads softly toward the tail; on the
stills: "Bóng đuôi đúng ý rồi"). Since `53f983add`; scenes 8, 3, 5, 2 and 1 are
filmed with it, those locked before keep what they have.

The rules, and where the engine keeps them (paths under
`scripts/series/episodes/ep2/`, but `continuity/` and `engine/`):

| Rule                                                  | Where                                                         |
| ----------------------------------------------------- | ------------------------------------------------------------- |
| A shadow shows under and before every standing sole   | `kitchen/under-the-soles.ts`                                  |
| Only what covers it, or the bench's edge, cuts it     | `kitchen/shadow-edges.ts`                                     |
| A held box's shadow lies under the box, as it hops    | `cast/box-shadow.ts`, `continuity/shadow-pops.ts` (`up`)      |
| A tail has no shadow of its own, the feet's reaches   | `cast/shadow-reach.ts`, `cast/tail-shadow.ts`                 |
| It goes over the edge and with height by steps        | `kitchen/ground-under.ts`, `kitchen/air-shadow.ts`            |
| A box's foot is on the marble from any camera         | `cast/box-on-marble.ts`, `plan/check-map.mts`                 |
| All of that on every picture                          | `film/check-footing.mts`                                      |
| It is painted under all that stands on the surface    | `kitchen/room.ts` (`shadowsFirst`)                            |
| Who is in front changes only while the two are clear  | `kitchen/over-each-other.ts`, `film/check-over.mts`           |
| A long surface is cut to the picture, its lines hold  | `kitchen/cut-to-picture.ts`, `film/check-room-lines.mts`      |
| A blink never opens shut eyes, and no eye flashes     | `engine/held-lids.ts`, `film/check-eyes.mts`                  |
| A box in the air has the shadow it has when it stands | `cast/box-alone.ts`, `cast/box-foot.ts`                       |
| On a floor seen from above the far foot is the higher | `engine/feet-apart.ts`, `film/check-feet.mts` (not by itself) |

All twelve scenes are locked (1 January 2027; all but 11 anew in the evening,
with the goggles and the oven). The film is joined from them: `film/do-not-open-ep02-the-wrong-door.mp4` in the vault.
Its sound comes from `sound/with-library.mts`, which has the approved music;
`render-sound.mts` alone makes the old draft's.
`check-vault.mts <vault> <vault>/again` tells whether each video has as many
pictures as its shots add up to; making, locking and joining refuse one that has
not. (On 31 December a scene 1 without its last two shots got as far as the lead:
the frames of one shot were saved in another JPEG packing. On 1 January a scene 1
was joined from the old frames of 4, 5 and 6; making one now stops when a shot
filmed again has no changed picture.)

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
