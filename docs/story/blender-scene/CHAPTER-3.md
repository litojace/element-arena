# Chapter 3's backdrops in Blender

Inkwell Gardens, where it is always night, the same way as
[chapter 1](CHAPTER-1.md) and [chapter 2](CHAPTER-2.md). Each picture keeps its
name, size, box and foot lines from
`apps/client/src/story/comic/backdrops/gardens.ts` (`FLOORS`) and
`scenery/gardens-lights.ts`, so it drops in as it is. The owner approved
the whole chapter on 31 Dec, and the game shows it.

| Place                   | Pictures (`gardens-…`)                                                                                                       | Folder in `scripts/comic-blender/`   | State |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ | ----- |
| The garden, whole       | far, wide, wide-near, -middle, -last, soft pair                                                                              | `gardens_wide/`                      | ready |
| The Lantern Yard        | yard-far, yard, yard-posts, yard-hung                                                                                        | `gardens_yard_sky/`, `lantern_yard/` | ready |
| The Yard's gate         | gate                                                                                                                         | `lantern_yard/gate.py`               | ready |
| The workshop's wall     | workshop                                                                                                                     | `gardens_walls/`                     | ready |
| The open door           | doorway, doorway-lit                                                                                                         | `gardens_walls/`                     | ready |
| Teahouse Row            | row-far, row, row-strays, -lamp, -window, -lit                                                                               | `teahouse_row/`                      | ready |
| The teahouse            | teahouse, teahouse-soft                                                                                                      | `teahouse/`                          | ready |
| The maze's lane         | lane                                                                                                                         | `maze_lane/`                         | ready |
| Mystowl's cup           | cup, cup-spilt                                                                                                               | `tea_cup/`                           | ready |
| The props               | roof, rail, hedge and topiary (each with its lit light), lantern and its glow, table, table-plum, spout, boat-far, boat-near | `gardens_props/`                     | ready |
| The bank from the north | dusk                                                                                                                         | `gardens_north/`                     | ready |

Kept as the game draws them, laid over these: Inkpurr's copies, the squares
that go dark and the hands in them (`gate-dark`, `gate-hands`: they fit the new
flags line on line), the lanterns the cast carries or hangs (`row-lamp-own`,
`yard-hung-own`, `-warm`), the two rocks (one of them is Shadopus, and they must
match) and the small things the cast holds.

## What every place shares

- **The moon** (`gardens_moon.py`): a crescent ahead of us, so tops are lit and
  shades come toward us. Before a wall, in the row and in the Yard it is
  calmer than the trail map's, or the pale stones outshine the cast.
- **A light is a picture of its own**: the place is rendered lit and unlit and
  `lamplight.py` keeps what the lamps add, cut to the box the backdrop lays it
  in. The map's lamps burn white at that strength, so each place turns the
  lamp itself down (`amber`) and throws more light round it. On violet stone
  the added light turns pink: `GOLDEN` in a place's `pictures.py` keeps it gold.
- **A cloud at night is dark** (owner, 31 Dec): its body is close to the sky's
  color and only its top takes a little of the moon.
- **The land** is the 2.0 trail map's (`scripts/trail-blender/gardens/`).

## Eye lines and feet

Percent up from the bottom; across, 0 to 3600. `away = 2900 × 0.65 / (row −
the eye line's row)`.

| Place             | Eye line (row) | Wall's foot (row)  | What stands where                                                                                                                                                     |
| ----------------- | -------------- | ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The garden, whole | 89 (96)        | none               | The quay 21 to 31, the jetty's boards 0 to 21. Seen from high up. The path's close-up is the same picture, larger: paving to 13, then grass to 20.                    |
| Teahouse Row      | 48 (470)       | 25 (668, the kerb) | Houses 90–560, 700–1290, 1700–2180, 2330–2960, 3110–3640; stone lanterns 628, 2262, 3046; the stray hedge 1360–1610, foot 21; Duskveil's lantern set down at 1220, 8. |
| Workshop, doorway | 37 (566)       | 20 (716)           | The doorstep 1470–2130, foot 16.                                                                                                                                      |
| The teahouse      | 60 (360)       | 29 (640)           | The hearth 925–1180, foot 15; the lamp 1910–2020, 24; the door's sill 2410–2690, 27; idle tables at 420 and 3120, about 17.                                           |
| The gate          | 42 (520)       | 30 (628)           | The pillars 1310–1445 and 2155–2290, foot 27; the flags' rows end at 10, 21 and 28.                                                                                   |
| The Lantern Yard  | 42 (520)       | 30 (628)           | Front posts at 850 and 2750, foot 12; back ones at 1330 and 2270, foot 26.                                                                                            |
| The maze's lane   | 61 (350)       | none               | Between the hedges, 20 % of the panel to each side of the middle at 14. The eyes keep clear of Shadopus and its words, on the right.                                  |
| Mystowl's cup     | from above     | none               | The cup's middle at (1800, row 452), its mouth 600 wide. The table is built lying and stood up before the level camera.                                               |
