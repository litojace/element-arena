# Does one shot begin where the last one ended?

The story council writes where everybody is at the start and the end of each
shot (`docs/series/story-room/continuity/<episode>.tsv`; its `check.py` holds
that table to itself). Here is the other half: what the film really **draws**.

| File                                    | Its job                                                                                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| `jumps.ts`                              | Everybody and everything when last seen, against where they are when seen again                 |
| `holes.ts`                              | Who was there and isn't, though the next picture shows that spot; how wide it takes to show all |
| `council-table.ts`, `against-table.ts`  | Reads the council's table; tells where the film has another place, order, ground, side or paw   |
| `drawn-table.ts`                        | Writes what is drawn as such a table (`ep2-drawn.tsv`)                                          |
| `report.ts`                             | Prints all of these for one film                                                                |
| `on-map.ts`, `lens-view.ts`, `sizes.ts` | A figure seen by a lens, back on the map; where a lens shows a spot; how big each one is        |
| `marks-of.ts`, `told-maker.ts`          | Read what is staged without painting it                                                         |
| `maps/`                                 | The same as maps from above, to scale; under each a line a shot with what its picture shows     |
| `paint-ends.ts`                         | The first and last frame of each shot as pictures, to look at every cut                         |

Each episode has its own reader and its check. It needs that episode's film
code, so it runs on that episode's branch, and only adds files there:

Each also has its `draw-ways.mts <out.svg> <first-last>…` beside its check
(episode 2's is in `plan/`; episode 1's, on flat backdrops, is lines only and
takes no names). The maps drawn so far: `docs/series/story-room/continuity/`,
`ep<n>-drawn-map.svg`.

| Episode | Check                                | What it reads                                                                                     |
| ------- | ------------------------------------ | ------------------------------------------------------------------------------------------------- |
| 1       | `episodes/ep1/cuts/check-cuts.mts`   | Draws both ends of each shot (minutes); `--pictures <folder>`                                     |
| 2       | `episodes/ep2/film/check-jumps.mts`  | Asks the film's code; `[from] [to] --table --drawn`; `picture-ends.mts <folder>` paints both ends |
| 3       | `episodes/ep3/film/check-jumps.mts`  | The same, `--table --drawn`; `picture-ends.mts <folder>` paints both ends                         |
| 4       | `episodes/ep4/cuts/check-stills.mts` | One still a shot, `--table --drawn`: names what a shot will move too                              |

```bash
npx tsx scripts/series/episodes/ep2/film/check-jumps.mts 21 47 \
  --table docs/series/story-room/continuity/ep2.tsv --drawn ep2-drawn.tsv
npx tsx scripts/series/episodes/ep2/plan/draw-ways.mts ways.svg 21-26 27-34
```

`tests/unit/series-{jumps,holes,maps,told-maker}.test.ts` run anywhere.

- **JUMP**: at a cut, or farther than anybody runs (1.2 heights a second) in the
  time it was out of the shots. **untold**: possible, but nobody saw it.
- **HOLE**: the spot is in the next picture and nobody stands there. The mend, by
  the council's order: don't cut nearer; go nearer inside the shot; a camera that
  has the other one really outside; or one sees it leave.
- Under a jump, `the plan:` is how the council's table has it seen.
- The checks read the first and last frame only. Who is staged outside the
  picture counts as seen, and what hides behind flour or another figure too. A
  jump that is there on purpose (a throw, a match on action) is named as well:
  look at it before mending.
- **Look at the picture before you mend.** A mirrored camera, a named jump in
  time or someone far off reads as a fault here and may be none.
- Places are in each episode's own map: 1 is a champion's height.

## One scene

Episode 2 takes `from-to`, the film's seconds (`48-65` or `0:48-1:05`), in every
check. Those of the cuts take the shot on either side too, for the scene's two
borders. `check-middles.mts` takes it in episodes 1 and 3 too, and so do
`check-faces.mts` (episode 1) and `picture-ends.mts` (episode 3).

```bash
ep2=scripts/series/episodes/ep2/film
npx tsx $ep2/check-jumps.mts 48-65   # the cuts, and the two borders
npx tsx $ep2/check-leaps.mts 48-65   # who is elsewhere from one frame to the next
npx tsx $ep2/check-faces.mts 48-65   # whose face is covered
npx tsx $ep2/check-middles.mts frames 48-65 --film scene.mp4 --starts 48
```

`--film` reads a finished file and draws nothing. `--starts` is the film's
second that file starts at; leave it out for the whole film's own file. The file
must be of the same cut as the code: another cut's shots are read at the wrong
frames, and only a file that is too short is told of.

| File                              | Its job                                                                        |
| --------------------------------- | ------------------------------------------------------------------------------ |
| `span.ts`, `asked-shots.ts`       | Reads `from-to`; which shots a command names                                   |
| `look-asked.ts`                   | What every episode's `check-middles.mts` does with its arguments               |
| `from-file.ts`, `video-frames.ts` | A shot's frames out of a finished file (`video-frames.ts` is one folder up)    |
| `bare.ts`                         | Which frames have an edge without a picture                                    |
| `behind.ts`                       | Who may be covered, by where they stand: `check-faces.mts` looks at those only |

## And inside a shot?

| File                                             | Its job                                                                                              |
| ------------------------------------------------ | ---------------------------------------------------------------------------------------------------- |
| `by-frame.ts`                                    | Asks the film's code: who is elsewhere, in other paws or gone from one frame to the next             |
| `pops.ts`, `judge-frames.ts`                     | Looks at the pictures: a patch that changes at once, still before and after; where the picture stops |
| `look-through.ts`, `judge.mts`                   | Draws every frame small into a folder and judges it; judges such a folder again, in seconds          |
| `each-shot.ts`, `film-shot.ts`, `glance-page.ts` | Open any film's shot in a page; an episode only names its shots (`film-shots.ts`)                    |
| `covered-faces.ts`                               | Whose face stays behind something for longer than a moment                                           |

```bash
npx tsx scripts/series/episodes/ep2/film/check-leaps.mts 21 47          # a minute
npx tsx scripts/series/episodes/ep2/film/check-middles.mts frames 26 27 # 1 to 3 s a frame
npx tsx scripts/series/episodes/ep2/film/check-middles.mts frames --film ep2.mp4 # a film a minute
npx tsx scripts/series/continuity/judge.mts frames
npx tsx scripts/series/episodes/ep1/cuts/check-faces.mts 113-118 # seconds; 15 minutes for all
```

- **POP** and **LEAP** are places to look at, not faults: a startle, a flash and
  an eye that opens change at once too. Look at the frame, the one before and the
  one after (`frames/26/0030.jpg`).
- **again**: the same place, over and over: a mouth that speaks, or a blink.
- **EDGE** finds a flat dark strip or black in the picture. Where another
  painting shows past the end of one, no check sees it: look at the frames. A
  dark gap between two floorboards right on the edge is named too, and is fine.
- **COVERED** counts whatever is drawn over a face: the dark of a blackout and a
  table somebody hides under are named too. Look at each.
- What moves fast can hide a jump of its own from `pops.ts`; `check-leaps.mts`
  still names it, for everybody and everything it is told of.
