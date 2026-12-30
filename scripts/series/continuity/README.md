# Does one shot begin where the last one ended?

The story council writes where everybody is at the start and the end of each
shot (`docs/series/story-room/continuity/<episode>.tsv`; its `check.py` holds
that table to itself). Here is the other half: what the film really **draws**.

| File                                   | Its job                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `jumps.ts`                             | Everybody and everything when last seen, against where they are when seen again                   |
| `council-table.ts`, `against-table.ts` | Reads the council's table; tells where the film has another place, order, ground, side or paw     |
| `drawn-table.ts`                       | Writes what is drawn as such a table (`ep2-drawn.tsv`)                                            |
| `episodes/ep2/film/check-jumps.mts`    | Episode 2: asks the film's code for the first and last frame of each shot, and holds them to both |
| `episodes/ep2/plan/draw-ways.mts`      | Episode 2: the same as maps from above, to scale (`ep2-drawn-map.svg`)                            |

```bash
npx tsx scripts/series/episodes/ep2/film/check-jumps.mts 21 47 \
  --table docs/series/story-room/continuity/ep2.tsv --drawn ep2-drawn.tsv
npx tsx scripts/series/episodes/ep2/plan/draw-ways.mts ways.svg 21-26 27-34
```

Both need episode 2's film code, so they run on its branch; they only add
files. `tests/unit/series-jumps.test.ts` runs anywhere.

- **JUMP**: at a cut, or farther than anybody runs (1.2 heights a second) in the
  time it was out of the shots. **untold**: possible, but nobody saw it.
- Under a jump, `the plan:` is how the council's table has it seen.
- The checks read the first and last frame only. Who is staged outside the
  picture counts as seen, and what hides behind flour or another figure too. A
  jump that is there on purpose (a throw, a match on action) is named as well:
  look at it before mending.
- Places are in the kitchen map's units: 1 is a champion's height.
