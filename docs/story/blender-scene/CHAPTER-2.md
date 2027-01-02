# Chapter 2's backdrops in Blender

Pearlwater Shallows, made as [HANDOVER.md](HANDOVER.md) says. Each picture
keeps its name, size, box and foot lines from
`apps/client/src/story/comic/backdrops/shallows.ts` and `shallows-ground.ts`,
so it drops in as it is. The owner approved the whole chapter on 31 Dec, and
the game shows it. "Today's" below is the hand-painted picture each one
replaced.

"Panels" counts the panels that name the backdrop in `story/comic/chapters/`
(one that takes its page's backdrop over is not counted).

| Order | Place             | Pictures                                                            | Backdrops that use them                                              | Panels | State |
| ----- | ----------------- | ------------------------------------------------------------------- | -------------------------------------------------------------------- | ------ | ----- |
| 1     | The Wreck         | shallows-wreck, -far-wreck, -clouds                                 | wreck (-clouds: every daytime place)                                 | 10     | ready |
| 2     | Marsh, seedlings  | shallows-marsh, -pot, -dusk                                         | marsh, seedlings                                                     | 10     | ready |
| 3     | Driftdock, close  | shallows-dock, -far, -ebb, -flood, -sill, -roof-boat                | low-tide, stowaways, surging, bakery, flooded (+1 in the finale)     | 12     | ready |
| 4     | The dock's end    | shallows-dock-end                                                   | dock-end, flats (-ebb alone)                                         | 5      | ready |
| 5     | Driftdock, wide   | shallows-wide, -ladder, -evening, -nightfall, -bell-arm, -bell      | wide, evening                                                        | 2      | ready |
| 6     | The idol's foot   | shallows-throne, -dusk-open                                         | throne                                                               | 4      | ready |
| 7     | Lagoon Court      | shallows-court, -island, -return, -dusk-court                       | court, island, island-rising, island-tide                            | 7      | ready |
| 8     | The frozen pool   | shallows-pool, -reed                                                | pool                                                                 | 2      | ready |
| 9     | The road, the rim | shallows-road, -road-ice, -below, -rim, -rim-front                  | road, below, below-close, rim                                        | 4      | ready |
| 10    | The idol by night | shallows-idol-steps, -idol-top, -night                              | idol-steps, -note, -top, -top-lit, -top-moonless (ch. 3), night-boat | 7      | ready |
| 11    | Soft copies       | shallows-far-soft, -flood-soft, -dock-soft, -dusk-soft, -court-soft | flooded-close, court-close, rim                                      | 3      | ready |

Things the panels lay over a backdrop (`shallows-column`, `-boat`, `-afloat`, `-pearls` and so on) are still the painters'
(`scenery/paint/shallows-*.ts`); each place's check says how they sit on it.

## What every place shares

- **Eye line** 44 % up from the panel's bottom (row 504 of 900). A point's
  distance follows from its row: `away = 2900 × 0.65 / (row − 504)`.
- **The sun by day** (`scripts/comic-blender/shallows_light.py`): from the
  upper left, shade to the right, and a little away from us, so that the sides
  we see stay lit. (The cast has one soft shadow at its feet, to no side:
  docs/story-comics.md, "Shadows".)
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

Made by `shallows_sky/` (sea, idol, islets, and the drifting clouds, which are fog: `cumulus.py`), `shallows_wreck/` (hull,
anchor, posts) and the shared `tidal_flats.py`, `sea.py`, `shallows_light.py`.

Checked in the real panels (new pictures, English) at 667x375, 844x390, 852x393
and 1280x800 through ch2.wreck, ch2.slide, ch2.rules and ch2.ice. Beside
today's, behind the cast (across 1100 to 3300): lightness 0.75 against 0.72 at
body height and 0.76 against 0.74 at the feet; fine detail 0.068 against 0.055
and 0.039 against 0.036. Pictures of today's beside the new
one are made by `scripts/comic-blender/look/beside.mjs`.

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
pool mirrors (`still_water.py`): the dusk sky at the height it is seen at, gold
at its far edge to rose nearest us, with pots, stems and reeds under their own
feet; the sand shows through its shallow edge. That sky is lighter and warmer
than the one overhead (`IN_WATER`): a violet pool swallowed the violet Echoes.
Every still water of the chapter is made so: the lagoon round the idol, the
tide back over the court, and the pools the tide left on the Flats.

Checked in the real panels (new pictures, English) at 667x375, 844x390, 852x393
and 1280x800 through ch2.reeds, ch2.came, ch2.stuck and ch2.marsh: feet on
sand or in the shallow pool's edge as today, the pots in the water, both
Echoes clear of the reeds. Measured with `look/measure.py 500,3100
shallows-dusk,shallows-marsh`: lightness 0.57 against today's 0.54 at body
height and 0.61 against 0.51 at the feet; fine detail 0.051 against 0.033 and
0.024 against 0.018 (the reeds are darker than today's).

## Glacelle's ice (`ice.py`)

It has to say ICE at the size of a phone, under a rose sky: a cold blue-white
body with a little light of its own (without it the dusk turns it to rose), a
frosted rim, straight forked cracks, bubbles, and a thick blue face where it
broke. No round lines in it: rings read as ripples, so as water. Never a pen
on it either, which would ring every bubble.

## The other places, as built

Every foot is where `shallows-ground.ts` says it is; what follows is how each is
made and what to know before changing it. (What was checked in the panels is
added below, place by place.)

| Place             | Folder in `scripts/comic-blender/`                                   | Read first                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ----------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Driftdock, close  | `driftdock/`, `shallows_tide/`, `shallows_sky/`                      | The bakery's boat is a picture of its own over the dock (box 2244 to 2644): keep it whole inside that box, and let the bakery light it though it is hidden there.                                                                                                                                                                                                                                                                                                                                               |
| The dock's end    | `driftdock/end.py`                                                   | Planks stop at 1972; the corner post, nearer than they are, stands on 1.5. The Flats' pools (`shallows_tide/ebb.py`) stand level with the sand: 5 cm lower and this low view hides them.                                                                                                                                                                                                                                                                                                                        |
| Wide, evening     | `driftdock_wide/`, `driftdock_evening/`, `shallows_nightfall/`       | The ladder, the bell's arm and the bell are pictures at the left edge.                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| The idol's foot   | `idol_foot/`, `causeway.py`, `shallows_open_sky/`                    | The cast stands on a bank of Crabalot's sand, where the causeway's paving was: it ends on 20.5, its front edge on 7.5. No second idol out at sea.                                                                                                                                                                                                                                                                                                                                                               |
| Lagoon Court      | `lagoon_court/`, `drifts.py`, `shallows_court_sky/`                  | Crabalot's sandcastle, as the raid has it: his walls, towers and the shell drawn in the floor come from `court-blender/raid_lagoon/` (`kingdom.py` opens it and warms it for the evening). The shell is 1.42 times the raid's, so that it shows round the pool. The rising tide (`tide.py`) is the water alone; `tide_in.py` cuts it in its steps. The two clumps of reeds stand behind the bank, by the wall: whoever walks or sits on it is nearer than they are (`tests/unit/story-comic-in-front.test.ts`). |
| The frozen pool   | `frozen_pool/`, `ice.py`                                             | The ice has no pen: the pen inks all that lies low and far.                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| The road          | `broken_road/`, `causeway.py`, `ice.py`                              | The ice is laid over the road: thin plates, or its hidden sides show.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| From the wall     | `court_from_above/`, `court_rim/`                                    | Looks down 41 degrees; the shell's middle at (1800, row 408). The pool over it stays as wide as it was: three faces lie mirrored in it.                                                                                                                                                                                                                                                                                                                                                                         |
| The idol by night | `shallows_moon.py`, `shallows_night/`, `idol_landing/`, `idol_roof/` | The moon shows at (1204, row 213). Its lamp has no reflection: its road is painted under the moon we see, in the night picture alone; the landing has no water, as the two pictures move apart. The Gardens' lanterns hang where `shallows-lanterns.ts` lights them. The roof is drawn to 1.083 for every 100 units of the old painting.                                                                                                                                                                        |
| Soft copies       | `SOFT` in each `pictures.py`                                         | Blurred as today's: 14, but the flood 7 and the dock 9.                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

## Checked in the panels

All of the chapter, once more after the last changes (the ebbed Flats, the
frozen pool and road, the Wreck's pools, the moon's road): each place beside
today's at 844x390; the new ones at 852x393 and at 667x375 in the five other
languages (Vietnamese all but the last night), and seven of them at desktop.
Then three mends, seen
at all four sizes in their own panels: no pool reaches the rows things stand
on (`DRY` in `shallows_tide/ebb.py`), the moored boats lie clear of
the turtle's boat, and the bell's post is dark wood (it was opaque before, but
the sky's own mauve). In the game: every panel at 667x375 and 844x390, the approved views at 852x393 and 1280x720, Low graphics, Reduce motion, and a CPU slowed four times (no panel opens on a missing picture). Not checked: a real phone.

- Feet on the open strip, no word over a busy part, every bubble and caption
  read in Spanish and Vietnamese at 667x375.
- Two soft dark smudges beside the knight on the ice road are not the
  scenery's: they are the live smoke of that champion's skin (`knightFloor` in
  `apps/client/src/skins/skin-fx.ts`), and today's panel has them too.

Kept as the game draws them: `shallows-glow` and `shallows-lantern`, light and
no scenery.
