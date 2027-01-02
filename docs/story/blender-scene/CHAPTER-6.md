# Chapter 6's backdrops in Blender: the plan

Candlewax Peaks: a town of hearths under volcanoes, a red canyon, a wall of wishes. Made the same way as
[chapter 1](CHAPTER-1.md) to [chapter 3](CHAPTER-3.md). Each picture keeps its
name, size, box and foot lines, so it drops in as it is. Nothing goes into the
game until the owner has seen the whole chapter and said yes.

Percent (foot) is up from the panel's bottom; across and rows are the
picture's units, 3600 by 900. The eye line is row 504 unless said.

| Place                   | Folder in `scripts/comic-blender/`            | What stands where                                                                                                                                                                                                                                                                                                                                                                               | State |
| ----------------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- |
| Hearthhollow, square    | `hearthhollow/`                               | Floor 44, wall 26, street's far edge row 652; candles 170–300/13, 2300–2360/21, 3300–3440/13; woodpile 750–930/23.                                                                                                                                                                                                                                                                              | built |
| Sky Terrace             | `sky_terrace/`                                | Wall 28; candles 650–735/25, 2870–2965/24.5; braziers 1145–1245/14.5, 1765–1840/22.5, 2360–2465/14.5. At the edge: wall 16, piers at 230 and 3370.                                                                                                                                                                                                                                              | built |
| Sandstorm Canyon        | `sandstorm/`                                  | Wall 27; cactus 620–660/21, 2990–3030/20; standing rocks 1035–1145/24.5, 1120–1260/25, 2360–2510/25, 2520–2620/23.                                                                                                                                                                                                                                                                              | built |
| The Wish Wall           | `wish_wall/`                                  | Wall 22 (row 694); crystals 390–470/12, 3190–3310/13; candles 620–785/15, 2430–2510/19.5, 2870–3060/14.5; the oldest lantern at 1524. The kiosk and Granny Maple's chair are pictures of their own; the chair's near side is one more, over whoever sits.                                                                                                                                       | built |
| Kitchen                 | `hearth_kitchen/`                             | Wall 29 (row 639); crates 230–600/24, hearth 965–1575/25, counter 1590–2305/21, crates 2870–3240/24. The soup in the pot is above our eye: unseen.                                                                                                                                                                                                                                              | built |
| Woodpile                | `hearthhollow/woodpile.py`                    | Wall 24 (row 684), its corner at 1500; pile 1545–2450/17, block 2590–2740/14.                                                                                                                                                                                                                                                                                                                   | built |
| The Chestnut Grove      | `hearthhollow/grove.py`                       | Wall 31; chestnuts 180–480/20, 890–1130/22, 2560–2810/21, 3220–3480/22. Its roof of leaves casts no shade, or the trunks stand in the dark.                                                                                                                                                                                                                                                     | built |
| Chimneys                | `hearthhollow/roofs.py`, `hearth_skies/up.py` | hearthhollow-sky-up (the sky we look up into), -sky-roofs (the chimneys round it). No floor.                                                                                                                                                                                                                                                                                                    | built |
| The High Steps          | `high_steps/`                                 | Ring: eye 72, wall 43. Stair: eye 44, wall 26, nine steps; its treads show because we stand higher than the eye line says (horizon 240). Climb: eye 44, wall 25, eight steps. The wax over the ring's hearth and over the climb, shut and running, are pictures of their own. On the stair's fourth step a friend is drawn 34 tall where true perspective gives 29: kept, the story's own size. | built |
| Storm and dusk skies    | `hearth_skies/`                               | hearthhollow-dusk, hearthhollow-storm-back and -front (its banks only: the forks are the moving pictures').                                                                                                                                                                                                                                                                                     | built |
| The mount from the road | `peaks_wide/`                                 | Floor eye 44, wall 10; crystals 560–700/6, 2740–2830/7; candles 1030–1090/4.5, 2560–2660/5, 3000–3100/3. The urn is a picture of its own at the left edge, seen through a long lens from above so the web in its mouth shows.                                                                                                                                                                   | built |
| The clouds              | `hearth_skies/cumulus.py`                     | peaks-clouds-dusk, -night, -dawn: soft fog on one level foot, drifting over every sky of the chapter (`backdrops/peaks-clouds.ts`). By night they are dark, only their tops take moonlight.                                                                                                                                                                                                     | built |

**Flames move** (owner, 1 Jan: "Duyệt sóng thật"): none is painted into a
backdrop. The braziers and the hearths are painted unlit, and their fire and its
light are pictures of their own over them.

## What every place shares

- **The hours** (`peaks_hours.py`): dusk, night, dawn, each its sky, its air
  and its one light from the upper left. Low light of the hour's own color, or
  the violet basalt swallows a violet champion.
- **The land**: `volcanoes.py` (the cones and the lava plain, met by its own
  far edge), `red_rock.py` (beds that run on from block to block),
  `hearth_town/` (houses, hearths, wax, basalt, the festival's things).
- **A house is built once at one size and stood smaller or larger**: a house
  built small has stones too large for its door.
- **A lit lantern keeps its own paper's color**: as a lamp it burns white.
- **A fire lights more than itself**: gold on the walls and the ground
  (`GOLDEN` in pictures.py, or violet stone turns it pink) and a soft glow in
  the air round it (`HALOS` in air.py, `spots` for flames). The flames' picture
  lies over their light, or it washes them out.
- **The open hearth has only its coals** (`hearthhollow/coals.py`,
  `festival_coals.py`): its flames are the comic's own and move
  (`HEARTH_FIRE` in backdrops/hearthhollow.ts).
