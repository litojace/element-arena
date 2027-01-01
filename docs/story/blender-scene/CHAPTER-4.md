# Chapter 4's backdrops in Blender

Dozy Heights: a small port, an airship, a Nest and a field on stones that float
over a sea of cloud (`backdrops/heights.ts`, `dozy-heights-ground.ts`). Made the same way as
[chapter 1](CHAPTER-1.md) to [chapter 3](CHAPTER-3.md). Each picture keeps its
name, size, box and foot lines, so it drops in as it is. The owner approved
the whole chapter on 31 Dec, and the game shows it.

Percent (foot) is up from the panel's bottom; across and rows are the
picture's units, 3600 by 900. The eye line is row 504 unless said.

| Place                | Folder in `scripts/comic-blender/`                 | What stands where                                                                                                                | State |
| -------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | ----- |
| The sky, by the hour | `heights_sky/`, `heights_dawn/`                    | The sea of cloud's far edge at the eye line.                                                                                     | ready |
| The dock, the roof   | `heights_port/`                                    | Deck's far edge 26, planks 12 to 26, cast on 18.6; barrel 860–960/24, wheel 1160–1250/20, coil 1555–1960/14, crate 2555–2755/23. | ready |
| The town, from afar  | `heights_town/`                                    | Stones with a flat top, across, row, half wide, high: port 1260/640, terrace 1152/566, field 2020/668, hill 2599/604.            | ready |
| The airship's deck   | `heights_airship/`                                 | The hull and sails of the 2.0 trail map's airship.                                                                               | ready |
| The bridge           | `heights_bridge/`                                  | Cast on 20.4 and 21; the perch's post at 1800, row 720, 176 tall.                                                                | ready |
| The port's edge      | `heights_edge/`                                    | The edge at (943, 402), 960 wide.                                                                                                | ready |
| The balcony          | `heights_balcony/`                                 | Marble 0 to 20; nobody left of 36 across the panel; the ship's deck on 16.                                                       | ready |
| The Nest, the field  | `heights_nest/`, `heights_field/`                  | One Nest from near and from far.                                                                                                 | ready |
| The Observatory      | `heights_observatory/`, `heights_moon/` (eyepiece) | The sky shows only in the slit.                                                                                                  | ready |

`heights-far` belongs to chapter 1's set. The nests' names, the whirl's live
parts, the lamps' glow and what flies stay as the game draws them.

## What was looked at

- 35 moments beside today's at 844x390, the same 35 in Spanish at 667x375, 16
  of them at 852x393 and 1280x720. The whole chapter's sheet, 24 views:
  `ch4-toan-chuong.jpg`.
- Mended on the way: the far Nest's bed (it read as an empty dish), the morning
  moon, the dusky sheep, the whirl's dark, and an upright break in every
  floating stone: its sides now end in one point (`floating_stones/stone.py`).
- After the first sheet: halos round the lamps and the moon (`halos.py`), more
  stars, the whirl's cloud thinning into its dark (`thinning.py`), and the
  Observatory's telescope turned so that its length shows. Looked at in the
  panels at 844x390 only.
- The clouds are fog (`fog.py`, how to use it at its top; `fog_sea.py`), no
  longer balls: the owner's choice of 31 Dec. A sky takes 4 to 6 minutes at
  2880 wide. The night's sea and the one seen from above are `fine`, or their
  grid shows close up. No cotton lies at a stone's or the ship's foot
  (`floating_stones/things.py`). All 35 moments looked at in English at 844x390
  and Spanish at 667x375, then Vietnamese at 852x393, and the whirl turning.
  The night and the sea from above were painted once more after that and looked
  at in English at 844x390 only.
- **A cloud at night is dark** (owner, 31 Dec): the night's and the first
  light's sea (`heights_hours.py`) has its body close to the sky's color; only
  its tops, and what lies under the moon, take light.
- Not looked at yet: Low, Reduce motion, a slowed device, a real phone and the
  other languages. That comes when the chapter goes into the game.
