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
