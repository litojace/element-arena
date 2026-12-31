# Chapter 4's backdrops in Blender: the plan

Dozy Heights: a small port, an airship, a Nest and a field on stones that float
over a sea of cloud (`backdrops/heights.ts`, `dozy-heights-ground.ts`). Made the same way as
[chapter 1](CHAPTER-1.md) to [chapter 3](CHAPTER-3.md). Each picture keeps its
name, size, box and foot lines, so it drops in as it is. Nothing goes into the
game until the owner has seen the whole chapter and said yes.

Percent (foot) is up from the panel's bottom; across and rows are the
picture's units, 3600 by 900. The eye line is row 504 unless said.

| Place                | Folder in `scripts/comic-blender/`                 | What stands where                                                                                                                | State |
| -------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----- |
| The sky, by the hour | `heights_sky/`, `heights_dawn/`                    | The sea of cloud's far edge at the eye line.                                                                                     | built |
| The dock, the roof   | `heights_port/`                                    | Deck's far edge 26, planks 12 to 26, cast on 18.6; barrel 860–960/24, wheel 1160–1250/20, coil 1555–1960/14, crate 2555–2755/23. | built |
| The town, from afar  | `heights_town/`                                    | Stones with a flat top, across, row, half wide, high: port 1260/640, terrace 1152/566, field 2020/668, hill 2599/604.            | built |
| The airship's deck   | `heights_airship/`                                 | The hull and sails of the 2.0 trail map's airship.                                                                               | built |
| The bridge           | `heights_bridge/`                                  | Cast on 20.4 and 21; the perch's post at 1800, row 720, 176 tall.                                                                | built |
| The port's edge      | `heights_edge/`                                    | The edge at (943, 402), 960 wide.                                                                                                | built |
| The balcony          | `heights_balcony/`                                 | Marble 0 to 20; nobody left of 36 across the panel; the ship's deck on 16.                                                       | built |
| The Nest, the field  | `heights_nest/`, `heights_field/`                  | One Nest from near and from far.                                                                                                 | built |
| The Observatory      | `heights_observatory/`, `heights_moon/` (eyepiece) | The sky shows only in the slit.                                                                                                  | built |

`heights-far` belongs to chapter 1's set. The nests' names, the whirl's live
parts, the lamps' glow and what flies stay as the game draws them.
