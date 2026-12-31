# Chapter 2's backdrops in Blender: the plan

Pearlwater Shallows, the same way as [chapter 1](CHAPTER-1.md). Each picture
keeps its name, size, box and foot lines from
`apps/client/src/story/comic/backdrops/shallows.ts` and `shallows-ground.ts`,
so it drops in as it is. Drafts go to `scripts/comic-blender/painted/`; the
game's own pictures stay until the owner has seen the whole chapter and said
yes.

"Panels" counts the panels that name the backdrop in `story/comic/chapters/`
(one that takes its page's backdrop over is not counted).

| Order | Place             | Pictures                                                              | Backdrops that use them                                              | Panels | State |
| ----- | ----------------- | --------------------------------------------------------------------- | -------------------------------------------------------------------- | ------ | ----- |
| 1     | The Wreck         | shallows-wreck, -far-wreck, -clouds                                   | wreck (-clouds: every daytime place)                                 | 10     | ready |
| 2     | Marsh, seedlings  | shallows-marsh, -pot, -dusk                                           | marsh, seedlings                                                     | 10     | ready |
| 3     | Driftdock, close  | shallows-dock, -far, -ebb, -flood, -surge, -sill, -roof-boat          | low-tide, stowaways, surging, bakery, flooded (+1 in the finale)     | 12     | todo  |
| 4     | The dock's end    | shallows-dock-end                                                     | dock-end, flats (-ebb alone)                                         | 5      | todo  |
| 5     | Driftdock, wide   | shallows-wide, -ladder, -evening, -nightfall, -bell-arm, -bell, -glow | wide, evening                                                        | 2      | todo  |
| 6     | The idol's foot   | shallows-throne, -dusk-open                                           | throne                                                               | 4      | todo  |
| 7     | Lagoon Court      | shallows-court, -island, -return, -dusk-court                         | court, island, island-rising, island-tide                            | 7      | todo  |
| 8     | The frozen pool   | shallows-pool, -reed                                                  | pool                                                                 | 2      | todo  |
| 9     | The road, the rim | shallows-road, -road-ice, -below, -rim, -rim-front                    | road, below, below-close, rim                                        | 4      | todo  |
| 10    | The idol by night | shallows-idol-steps, -idol-top, -night, -lantern                      | idol-steps, -note, -top, -top-lit, -top-moonless (ch. 3), night-boat | 7      | todo  |
| 11    | Soft copies       | shallows-far-soft, -flood-soft, -dock-soft, -dusk-soft, -court-soft   | flooded-close, court-close, rim                                      | 3      | todo  |

Things the panels lay over a backdrop (`shallows-wave`, `-slide`, `-spray`,
`-column`, `-boat`, `-afloat`, `-pearls` and so on) stay as the game draws them
until the places are approved; each place's check says how they sit on it.

## What every place shares

- **Eye line** 44 % up from the panel's bottom (row 504 of 900). A point's
  distance follows from its row: `away = 2900 × 0.65 / (row − 504)`.
- **The sun by day** (`scripts/comic-blender/shallows_light.py`): from the
  upper left, shade to the right, as the cast's (`DAY_SUN`). In the picture a
  shade also goes a little away from us, so that the sides we see stay lit;
  the cast's goes a little toward us.
- **The land** is the 2.0 trail map's (`scripts/trail-blender/shallows/`): its
  sand and sea colors, its idol, palms, lighthouse and sails.

## The Wreck

Read before placing anything (percent up from the bottom; across, 0 to 3600):

| What                  | Across       | Foot, today's and the new        |
| --------------------- | ------------ | -------------------------------- |
| The sand's far edge   | all          | 35                               |
| The Wreck             | 400 to 1060  | 31                               |
| The anchor            | 1300 to 1482 | 24.5                             |
| The nearest post      | 2810 to 2870 | 25                               |
| Where the cast stands | all          | 15 (firm and dry: about 9 to 25) |
| The water's edge      | all          | 7                                |
| The idol, out at sea  | 1926, middle | 39 (468 wide)                    |

Made by `shallows_sky/` (sea, idol, islets, clouds), `shallows_wreck/` (hull,
anchor, posts) and the shared `tidal_flats.py`, `sea.py`, `shallows_light.py`.

Checked in the real panels (new pictures, English) at 667x375, 844x390, 852x393
and 1280x800 through ch2.wreck, ch2.slide, ch2.rules and ch2.ice. Beside
today's, behind the cast (across 1100 to 3300): lightness 0.75 against 0.72 at
body height and 0.76 against 0.74 at the feet; fine detail 0.068 against 0.055
and 0.039 against 0.036. The picture for approval:
`ch2-wreck-truoc-sau.jpg`, made by `scripts/comic-blender/look/beside.mjs`.

## The Marsh

| What                    | Across                     | Foot       |
| ----------------------- | -------------------------- | ---------- |
| The sand's far edge     | all                        | 35         |
| Reeds, west: two clumps | 400 to 560, 725 to 900     | 17, 25     |
| Reeds, east: two clumps | 2760 to 2910, 3060 to 3200 | 27, 17     |
| Seedling pots, near     | 2168 to 2240, 2480 to 2560 | 14.2, 13.3 |
| Seedling pots, far      | 2279 to 2336, 2590 to 2652 | 22.8, 23   |
| Where the cast stands   | all                        | 13         |

Made by `shallows_marsh/` (sand, pool, reeds, pots, the big pot in front) under
the evening bay of `shallows_evening/`, in the light of `shallows_dusk.py`. The
water is rose and gold: a violet pool swallowed the violet Echoes.

Checked in the real panels (new pictures, English) at 667x375, 844x390, 852x393
and 1280x800 through ch2.reeds, ch2.came, ch2.stuck and ch2.marsh: feet on
sand or in the shallow pool's edge as today, the pots in the water, both
Echoes clear of the reeds. Measured with `look/measure.py 500,3100
shallows-dusk,shallows-marsh`: lightness 0.59 against today's 0.54 at body
height and 0.62 against 0.51 at the feet; fine detail 0.052 against 0.033 and
0.020 against 0.018 (the reeds are darker than today's). The picture for
approval: `ch2-marsh-truoc-sau.jpg`.
