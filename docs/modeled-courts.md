# Courts modeled in Blender

A duel court can be a scene modeled and lit in Blender, painted over in the
game's look, and drawn by the game from pictures. Sandstorm Canyon was the
first (31 Dec 2026), Crystal Hollow the second. What a match plays on doesn't
change: the layout, the cover's solid footprints, the camera and every rule
come from `packages/shared`, and the model is built from those numbers.

## Making one

```bash
PYTHON=<venv>/bin/python npx tsx scripts/court-blender/make.mts sandstorm-canyon
```

The Python is 3.13 with `bpy numpy scipy pillow opencv-python-headless` from
PyPI (no Blender to install, CPU only). `WORK=<folder>` keeps the renders: a
part whose models haven't changed is only painted again, in seconds. Commit
`apps/client/src/courts/painted/`; `tests/unit/court-modeled.test.ts` fails
when a script or the layout changed after the pictures were made.

To look at one thing while modeling it, render a window of it (px of the
game: x0,x1,y0,y1), then paint it:

```bash
python scripts/court-blender/render.py $WORK --part dress --scale 2 --name look --window=0,420,560,900
python scripts/court-blender/paint_court.py $WORK look
```

## A new court, step by step

One session can make a court alone. These steps are for a duel
court; "Raid arenas and Spire zones" below says how those differ.

1. **Keep today's court to compare with.** `git worktree add <old> <the commit
before yours>`, `npm ci` there, copy `scripts/court-blender/look/` and
   `tests/visual/replayed-fight.ts` into it, and give it
   `VISUAL_PORT=4180`. Take its pictures (`court.spec.ts`), its textures
   (`textures.spec.ts`) and the champions (`champions.spec.ts`) once.
2. **Read the court as it is:** its layout in `packages/shared`, its hazards,
   its name and theme. They all stay.
3. **Start the folder** `scripts/court-blender/<court_id>/` from Sandstorm
   Canyon's `court.py`, `air.py` and `palette.py`, with its own things in
   files of their own.
4. **The ground first.** Render windows of `dress` and look at them at the
   size a phone shows. Go on only when the middle alone, no wall in view, is
   better than today's.
5. **The cover,** each piece alone (`--part cover-0`).
6. **The walls, then what lies beyond,** then the wide surround.
7. **Place it in the client.** `apps/client/src/courts/<court-id>.ts` becomes
   one call of `modeledCourt(…)` with four plain colors; the old painter goes.
8. **Make it whole** (`make.mts`) and commit the model and the pictures
   together: from the moment `court.py` exists, `court-modeled.test.ts` asks
   for pictures of exactly that model.
9. **Measure, then show** (below).

How long it takes on a 4-CPU cloud container: a window 5 to 45 seconds, a
whole make 7 and a half minutes, painting and cutting again half a minute. The
pictures of a round (five sizes, High and Low) take about 5 minutes and a 10
second clip of two builds a minute and a half. Most of a court's time goes
into looking and changing: Sandstorm Canyon took three rounds.

### What to judge, in this order

1. **The middle, with the edges out of view:** players look at it nine tenths
   of the time. A court that is only beautiful at its walls isn't done.
2. **The champion closest to the ground** (`contrast.py`, "closest champion"):
   no lower than today's. Move the ground's hue and lightness, never the
   champion. The two team rings, danger and a white shot come next, then
   "busy", which should stay within half a point of today's.
3. **Cover:** `cut.py` stops when a piece is drawn outside its footprint.
4. **The camera's spare room:** the picture goes on to its top edge
   (`court-reach.test.ts`, "Room for the camera" below).
5. **Every small mark at 3x,** along the whole of each wall.
6. **Memory, files, frames:** `textures.spec.ts` at High and Low must give
   today's megabytes; `scripts/perf/battle-pace` compares the frames of the
   same seeded fight on both builds.

The hub fetches every duel court ahead (`courts/court-ahead.ts`), so a
court's pictures stay under about 850 KB in all. `look/ahead.spec.ts` counts
the Lobby's frames on Low while eight courts come.

Then run `court-paint`, `court-paint-pixels`, `court-apron`, `arenas`,
`results-ground`, `round-end-camera` and `match-nothing-loads` from
`tests/visual`, and all unit tests.

### Traps

- **A px down the ground is not a px of the model's depth.** Footprints are in
  the game's px, drawn one to one; Blender's depth is squashed. Always go
  through `place(x, y, up)`. A fighter's feet come no nearer than about 9 px
  above a piece's back edge, so only what is drawn above that edge hides
  anyone.
- **Marks deeper than a corner is wide fold over** and show as black
  splinters. `rock.py` holds them back where an outline bends; a very small
  block still needs smaller marks (`CUTS` in `cover.py`).
- **A leaning top can break through the ground in front.** Use `slope` on the
  far walls, not on the front edge.
- **`mix()` in `scripts/trail-blender/noise.py`** spreads its weight over the
  colors only for a two-dimensional weight: work on rows shaped `(1, n)`.
- **Noise lies on the world's px,** so windows and parts meet. Don't seed it
  from a window's own corner.
- **More picture px don't sharpen a wall.** The game's texture has 2 px to a
  game px at most, and rendering at 4 and shrinking only smooths the pen line.
  Crispness comes from forms: level bands, straight breaks, hard shade.
- **Whatever stands on the floor's edge belongs in `dress` too.** `cut.py`
  keeps what the match's floor changes from the bare one: a back wall built
  only for `court` is covered with ground along its foot in a match.
- **Leave the pen off what is level with the ground** (planks, stepping
  stones: `LITTLE`, not `THING`). The pen finds an edge in one place and none
  in the next, and an outlined plank reads as a thing in the way.
- **The kit darkens small things toward violet** where they touch the ground:
  petals and clover need a plain skin of their own (`petal_skin`).
- **"Busy" counts the shade under cover,** which the cover itself hides. If it
  comes out high, measure again without the footprints before calming the
  ground.
- **The colors come out redder and darker than the palette says,** by the sun,
  the haze and the paint. Judge them in the client.
- **Don't edit any file of the repo while a visual spec runs,** docs included:
  the harness can reload its styles, and `match-nothing-loads` then reports
  files fetched in the fight. Run it again alone before you look for a cause.
- **Don't edit a script while `make.mts` runs:** it stops at the end, since
  the pictures would not match.
- **Press the turf flat under cover** (`from_cover` in `tide_pools/ground.py`).
  A low base on grown turf sinks into it and comes out black.
- **Cover rounder than its solid box needs a base out to the box,** so that
  what stops a fighter is there to see (`flagstone` in `tide_pools/frogs.py`).
- **To judge marks on water,** `VIEWS=pond` holds an enemy in Lily Marsh's left
  pond while the others fight on (`held` in `look/views.ts`).
- **The ground's own drop slants.** Where a court ends at a wall that goes
  down, let `lie` drop a few px behind that wall, or the slant shows in front
  of it.
- **Code that asks for a court's ground now loads pictures.** A unit test that
  does so needs a stand-in for `Image` (`results-ground.test.ts`).

- **Cut the cover before the full make.** `cut.py` refuses a piece past its
  footprint only at the end of a make. Render, paint and cut the pieces alone
  first (`render.py --part cover-0`): two minutes instead of eight.
- **`contrast.py` scores the texture captures**, not the views: run
  `look/textures.spec.ts` again after each repaint. Its "busy" also counts the
  shade under the cover, which nobody sees; say so when that is what differs.
- **Growths that lean out of a wall** point at the camera and read as beads.
  Stand them at the wall's foot or on its top.
- **Distances have round corners.** Water or damp colored by the larger of an x
  and a y distance gets a square corner; use the length of the two.
- **What moves stays the client's.** The only life that moves on a duel court
  is Lily Marsh's pond water (`water` in its `CourtArt`,
  [water.md](water.md), "On a court"): a modeled court hands it on beside its
  pictures, on High and Medium as before. Fireflies, dragonflies, birds and
  rain have always been still, painted in the picture: paint them there.
- **`modeled.json` conflicts at every merge of two courts.** Keep each court's
  line from its own branch, and both if both cut again.
- **A block that rises and sinks** (`shifting` in a court's rules, Toy Box's
  chest) is the last piece of `cover`, and the layout names it: `comes`. The
  dressed floor shows what it comes out of (the star hatch), neither the piece
  nor its shade; the shade is rendered as `shade-<n>` and cut into the piece's
  own picture, so that the two come and go together. It fades out within the
  14 px that picture has round the footprint. The gold warning a second before
  it rises stays the client's (`drawArenaLive`).
- **A wall that faces us is lit only by the soft front light:** the sun stands
  high and behind it. Give its paper, frames and shelves a little glow
  (`on_wall`, `white_wood` in `shifting_ruins/palette.py`), or a room comes out
  brown.

## The kit and a court's own folder

`scripts/court-blender/` is shared; `scripts/court-blender/<court_id>/` is one
court's own, so several courts can be made side by side without touching the
same files. A new option in the kit gets a default that leaves every other
court's pictures as they were. Pictures too heavy? `quality.py` in the court's
folder (`QUALITY = dict(floor=78, back=78)`) sets the WebP quality of those it
names; look at them at 3x before and after.

| File                              | Its one job                                                                                                                |
| --------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `make.mts`                        | layout, renders, painting, cutting, the hash, for any model                                                                |
| `models.ts`                       | every model by its id, its layout, its parts and their sharpness                                                           |
| `layout.ts`                       | a duel court's numbers and each part's window, read from the game                                                          |
| `raid-layout.ts`                  | the same for a raid arena; its zones and its boss's places apart                                                           |
| `spire-layout.ts`                 | the same for a Spire zone, and for each of its courts                                                                      |
| `boss-places.ts`                  | where a boss starts and rests, watched in the server's own room                                                            |
| `camera-room.ts`                  | the screens to look at, what a raid's camera shows, the spare room                                                         |
| `windows.ts`                      | what every layout has: cover, hazards, the parts' windows                                                                  |
| `grey.mts`, `grey/`               | any model as plain grey solids                                                                                             |
| `inputs.ts`                       | which scripts a model's pictures are made by, and their hash                                                               |
| `game_view.py`                    | the game's camera and sun: `place(x, y, up)` takes the game's px                                                           |
| `sand.py`                         | ground as one sheet; wind ripples, cracked clay                                                                            |
| `rock.py`                         | banded stone: blocks, cliffs, arches                                                                                       |
| `built.py`                        | building in the game's px: boxes, rounds, rods, outlines                                                                   |
| `fogsea.py`                       | a sea of the story's soft clouds under a court that stands high up                                                         |
| `light.py`                        | how strong sun, sky and the painter's light are                                                                            |
| `render.py`                       | one part of one court                                                                                                      |
| `paint_court.py`                  | the painter's light, haze, the warm pen, brush and paper                                                                   |
| `cut.py`                          | the painted parts into the game's pictures                                                                                 |
| `finds-layout.ts`, `finds_cut.py` | what lies on the lagoon's sand hills (`lagoon_finds/`): its rooms, and one picture with each thing's heaped sand and shade |
| `sides.py`                        | crisp strips beside a court, packed into its surround's picture                                                            |
| `sky_clouds.py`                   | a court's clouds of fog (its `clouds.py`), for its `air.py`                                                                |
| `spill.ts`                        | how far a court may ask its cover to reach, and today's most                                                               |
| `look/`                           | the court in the real client: screenshots, textures, contrast                                                              |

A court's folder holds `court.py` (`LIGHT`, `lie(x, y, layout, dressed)` for
the ground's height and color, `stand_round(layout, part)` for all that stands
round it, `cover(layout)`), `air.py` (`AIR`, `air(layer, img)`), and files of
its own things: Sandstorm Canyon's are `palette.py`, `ground.py` (dunes and
dry pans), `wind.py` (the two lanes), `finds.py` (the skeleton, tufts, chips),
`cover.py`, `plants.py` and `pueblo.py`.
Lily Marsh's (`tide_pools/`) are `land.py` (where the meadow, trail, ponds and
lake lie), `ground.py` (turf in cushions), `blades.py` (grass, reeds and leaves
as strips), `water.py`, `afloat.py` (pads and lotuses), `bank.py` (the peat
edge), `growth.py`, `planks.py`, `finds.py`, `logs.py`, `frogs.py`,
`plants.py`, `beyond.py` (hut, boat, willows, the stone frog, the far wood) and
`bank_life.py` (flowers, dragonflies, fireflies).
Sweet Kitchen's (`ember_forge/`) are `marble.py` and `veins.py` (the counter and
the window's light on it), `lace.py`, `sugar.py`, `finds.py`, `stove.py` (the
burners), `treats.py` and `icing.py` (the cover), `backsplash.py`, `pantry.py`,
`cupboards.py`, `window.py` and `cloth.py` (the wall behind), `front.py`,
`beside.py` (the oak boards) and `room_light.py`. Its cupboards and drawers are
as wide as puts a gap between two of them at the court's edges, where the sharp
picture meets the softer surround: a handle across that edge shows a step.
Frostbite Lake's (`frostbite_lake/`) are `ground.py` (the snow's mounds, the
side banks, the footprints, the snow heaped round cover), `lake.py`, `snow.py`
(snow lying on a thing, icicles, heaps), `blocks.py` (ice and slate), `pines.py`,
`cover.py`, `wall.py`, `bank.py` (cabin, lamps, sled, snowman), `beyond.py`,
`peaks.py`, `finds.py` and `quality.py`. Its snow has no hard crest on the floor:
one reads as the edge of a skill.

**Banks beside the court worth seeing up close** need crisp sides. The surround
has half a px to a game px, so a bank or a hedge at the court's left and right
looks soft beside the front. Name the court in `SHARP_SIDED`
(`apps/client/src/court-frame.ts`): `side-0` and `side-1` are then rendered, and
`sides.py` lays the 84 px beside the court, three times as sharp, in the middle
of the surround's picture, which never shows. The memory stays the same, the
file grows a little. `stand_round` must build for `side` what it builds for
`around`.

Look at the foot of such a court at 3x. The crisp pieces fill that hidden
middle to its last row, and the row under it is the first one shown below the
court. WebP keeps color at half size, so a little of a piece's color runs into
that row. Lily Marsh and the Bamboo Dojo show about 2 levels of 255 there,
which nobody sees; oak above pink cupboards in Sweet Kitchen showed a thin
yellow line across the whole foot, so it goes without crisp sides. A court that
shows one leaves the surround's own picture in the outermost rows: pieces a
little less `tall` (`SHARP_SIDE`), for that court only, since another number
there means rendering every court that has crisp sides again.

**What floats is one table.** Lily Marsh's water moves in the client, and a
swell passes round each pad. So the pads' places are the client's own
(`courts/lily-marsh-afloat.ts`); `layout.ts` hands them to the model as
`afloat`, and a pad moved there moves in the picture and in the water.

## Raid arenas and Spire zones

Their layouts are read as a duel court's is, from what the game plays by, and
`court-raid-layout.test.ts` and `court-spire-layout.test.ts` hold them against
the server's own rooms. To see one as plain grey solids, with its numbers drawn
over it (under a minute, no art):

```bash
PYTHON=<venv>/bin/python npx tsx scripts/court-blender/grey.mts lagoon ascendant
PYTHON=<venv>/bin/python npx tsx scripts/court-blender/grey.mts 1 gates
```

**A raid arena** (`raidLayoutOf(arena)`):

- `cover`: what is solid. Only Cragmuff's coliseum has any, the five pillars,
  and Cragmuff can break them. A lantern, brazier, mirror, post or island is
  walked through, so its picture must not look like a wall.
- `fights.raid` and `fights.ascendant`: the arena is also a Spire boss floor,
  where rune pads, braziers and posts stand elsewhere. Paint neither set into
  the floor; both are drawn by the fight.
- `zones`: each with its reach `r`, and `most` where a trait or a chapter
  makes it wider. Rings and stars painted on today's floors that no rule reads
  are decoration and not listed.
- `starts`, `rests`, `body`: where the boss stands at first, the box it stays in
  while it attacks nobody, and its size. An attack can take it further.
- `board`: the Lantern Yard's 8 by 5 tiles, which the fight counts by.

**A Spire zone** (`spireLayoutOf(zone, layout)`) has five courts (`gates`,
`walls`, `crystals`, `pylons`, `captain`), each with the floors it is used on,
its stones, the stairs (solid as well), orbs, the rune ring and where Echoes
appear. `open` is a story stage's floor with the stairs alone. The tenth floor
is the boss's raid arena (`summit`).

**What the camera shows.** `seen` is measured with the raid camera itself
(`camera-room.ts`), a hit's push included: 990 px past each side, 319 above
and 212 below, on a very wide, low window. With the spare room above (150 px
or a quarter) a new picture has to reach 469 px up, so every modeled ground,
a duel court's too, reaches 470 (`MODELED_TOP`):

| Picture                                   | Sides | Top | Bottom |
| ----------------------------------------- | ----- | --- | ------ |
| Raid world painted by code                | 1000  | 450 | 450    |
| Modeled raid arena (`MODELED_RAID_RECT`)  | 1000  | 470 | 430    |
| Modeled Spire zone (`MODELED_SPIRE_RECT`) | 1000  | 470 | 340    |

### Making one

Their ids are `raid-<arena>` and `spire-zone-<n>`, their folders the same with
`_` (`lagoon` alone could be a duel court's name). `make.mts` takes either:

```bash
PYTHON=<venv>/bin/python npx tsx scripts/court-blender/make.mts spire-zone-1
PYTHON=<venv>/bin/python npx tsx scripts/court-blender/make.mts raid-coliseum --grey
```

`--grey` puts grey solids in place of the model and takes them the whole way to
cut pieces, in the work folder only: a check of the pipeline, not art. On a
4-CPU container the coliseum takes 4 minutes and a Spire zone 7.

A model sees fewer numbers than the design does (`raidModelOf`,
`spireModelOf`): the cover and the windows, not the zones or the boss's places,
so a change of balance doesn't ask for new pictures. Read those with `grey.mts`.

What differs from a duel court:

- **Each piece of cover is modeled alone** (`alone` in the layout), since a
  pillar breaks and a Spire court uses 3 to 5 of its zone's 19 stones. So the
  floor holds no shade: each piece's own is a picture (`-shade`), laid on the
  floor under it and taken away with it. There is no `-dress`.
- **Two looks.** A part `lit-<n>` is piece `n` again with its light on: the
  Spire's stairs once a floor is cleared. The folder's `court.py` then has
  `light_up(piece, layout)`. A lamp must not throw light past the footprint.
- **The surround is one picture** (`-around`), sharp to half a px like today's
  world. No `-back` or `-front`: nothing stands close round these courts.
- **The sky is the same on every floor of a zone.** The dusk that falls with
  the height is a tint on the sky, the stones and the floor alike.

`-cover.json` lists each piece as `{ foot, from, lit?, shade: { at, from } }`:
its footprint, its place in the cover picture, its lit look, and where its
shade lies on the floor and in the shade picture.

### Placing one in the client

**A Spire zone:** add a row to `MODELED_ZONES` in
`apps/client/src/courts/modeled-spire.ts`: its name, its `-cover.json`, four
plain colors, where the lit stairs glow, and its `sky`: the light round the
platform halfway up the zone and at its top (a tint on the one picture), and
where stars glint at night (`stars`, world px: only in what the clouds leave
open, none on a cloud, a rock or the platform). A zone without a row is painted by
code. The zone's stones, shades and sky become four
textures, made with the ground behind the loading screen and kept for the whole
climb: going up paints only the floor's number. Together they hold no more px
than a painted zone's sky and stones (`modeled-spire.test.ts`), and the results'
stage draws the same pictures. That stage keeps one ground for all of a modeled
zone's wave floors (`groundKey` in `results/stage/ground.ts`): named by the floor, as a
painted zone's is, it asked for the pictures again on every floor, sometimes
once the next fight was on. The zone's boss floor has the boss's own ground,
which comes while the stairs are open. `match-nothing-loads.spec.ts` climbs both
(`spire`, `summit`). A story stage on a zone's court gets it too; a
story court's own look (`story/court/`) stays its own.

The page before the fight opens on its place's own colors. After a zone or a raid
arena is in, measure them again
(`scripts/stage-briefings/light.spec.ts`, `-g "spire 2"` for one) and commit
`briefing/place-light.json` with it.

**A raid arena:** add a row to `MODELED_ARENAS` in
`apps/client/src/courts/modeled-raid.ts`: its name, its `-cover.json` (empty for
every arena but the Coliseum) and four plain colors; `wall` is also what the
camera shows past the picture. An arena without a row is painted by code, and
`modeled-raid.test.ts` holds each to every canvas call it made before.
`raid-arena-art.ts` still draws on top what the fight reads off the floor
(rings, the Lantern Yard's tiles, tracks, the rim), so leave those out of the
model. It does not lay today's veil and grain over the pictures: the model's own
floor has to be a calm mid-tone. The same pictures serve the raid, the Spire's
boss floor under its summit grade, and the results' stage.

The Coliseum's five pillars wear the model's stone and shade
(`courts/raise-pillars.ts`). Their cracks, crystal light and glint, the rubble,
dust and flying stones stay the pillar rig's, drawn where they are today: put
the model's crystals there, or change the rig along with it.

**Edges need height and a face.** The camera looks down from the front, so
only tops and fronts are ever seen, never the side of a wall. A wall that runs
along the left or right edge, drawn level, reads as a flat strip on the floor
(the owner's word on the coliseum's first side walls, 31 Dec 2026). Break it into
pieces of different height that step down toward us, so each shows its front,
and give it a darker foot that comes out toward the floor. The coliseum lays its
fallen walls block by block (`raid_coliseum/flank_plan.py`, drawn by
`flanks.py`); the Sun Atrium stands raised beds one behind the other
(`raid_sun_atrium/beds.py`). Where nothing on a floor is solid, nothing on it
may look like a wall either.

**Built things are straight.** Walls, iron, panes, tiles, slabs, rails and
mosaic lines are painted straight; only leaves, rock and sand may waver (owner,
31 Dec 2026, on wavy lines in a room: "nét ... bị cong cong quằng quện, lỗi
render hả"). The waver comes from the shared brush, which drifts every picture a
little (`drift` in `scripts/trail-blender/paint.py`). A new model turns that off
with the brush's one setting for it, not a second one of its own. Look at the
long edges at 4x before a picture goes out. The coliseum was approved with the
drift and keeps its pictures.

Nothing else to wire up: a room fetches its ground's pictures as soon as it is
known (`courts/court-ahead.ts` finds them by the model's id).

### The Spire zones' shared kit

Every zone is the same tower seen from another height, so what they share is in
`scripts/court-blender/spire/`, and a zone's folder holds its palette, its cover
and what stands round it. Each option has a default that leaves the zones made
before as they are.

| File                                 | Its one job                                                          |
| ------------------------------------ | -------------------------------------------------------------------- |
| `palette.py`                         | the names every zone's colors go by                                  |
| `paving.py`                          | the platform: slabs in rings, joints, the rune band, the rim         |
| `lamps.py`                           | the lamps let into the floor, and the light they throw               |
| `inlay.py`                           | thin metal let into the slabs: constellations, moons, suns, feathers |
| `flat.py`, `runes.py`, `weather.py`  | flat ornaments, the ring's old letters, wet slabs and moss           |
| `tower.py`, `arcade.py`, `stairs.py` | the tower under the platform, and its two stairs                     |
| `stones.py`, `crystal.py`            | what cover is built of                                               |
| `lanterns.py`                        | paper lanterns on a cord, and the posts that hold them               |
| `cloudsea.py`, `banks.py`            | the sea of clouds, and the banks that hide what stands in it         |
| `rain.py`, `adrift.py`               | still rain far off; sky lanterns and sparks, painted and still       |

- **Slabs:** `Floor(joint=…)` is how dark the joints are. A zone whose floor looks
  flat beside today's wants a darker joint and a wider range of slab tones
  before it wants more color.
- **Lamps:** `lamplight(strong, inward, reach, hung)`. `hung` is where the light of
  lanterns that hang over the floor falls; each needs its lantern in the picture.
- **Inlay stays open and thin.** A closed ring, or a line that runs at a fighter,
  reads as a warning.
- **Clouds:** `Sea(clear=…)` keeps clouds off what stands above a level, and
  `Sea(inside=…, inner=…)` lights a cloud from within, still, for the storm zone.
  `Sea(high=…)` is another color of sky past the haze; start it low enough that
  the camera sees it (about y -50 to -235).
- **A tall wall that goes down into the clouds** (a tower) needs no cloud before
  its foot: fade it slowly with `Sea(sunk=(-172, -318), amid=150)`. A short fade
  cuts through its rows of windows, and without `amid` the middle of a broad wall
  goes dark.
- **A court named for its light needs that light.** A trial of zone 5 lost the
  dawn and one of zone 6 its embers, though each stone was right. Put the trial
  beside today's picture and name what today's has that it hasn't, first.
- **A floor is never duller than today's.** Compare the mean color of the slabs,
  not only how well warnings read on them. A few slabs grayer or browner than
  the rest are turned by the zone's `tone.py` (`TONE = dict(toward=…, how=…)`) on
  the finished picture, in seconds and at the same lightness; gold keeps its own.
- **Coals are dim** (`glow=0.22`, two in five gone out): brighter, they read as a
  hazard one can stand in.
- **Crystals lean.** The whole piece, points included, has to stay within 1.5 px
  of its footprint at the sides, or `cut.py` refuses it after the long render.
  Measure a trial picture of each piece first.
- **Stars** lie in open sky only, never on a cloud, a roof or water
  (`stars` in `modeled-spire.ts`). `starsAtFirst` lights some from a zone's first
  floor, for one where it is night all the way up.
- **What costs frames:** `HIDE=<part of a name> … look/spire-pace` leaves pictures
  out, one kind at a time. Single runs of one build differ by 5 fps and more, so
  take six pairs. In zone 2 no one picture was clearly the reason. A `shades.py`
  with `SHADES = dict(trim=True)` cuts the clear room off the cover's shades,
  which halves the area they lie on; on zone 4 that gave nothing one could
  measure, so a zone that is approved without it needs no change.
  In zone 5, the slowest against the version before it (2 to 6% on High in the
  container, level on Low), the sharp pictures of the towers close by cost about
  2 fps, the shades about 1. If a real phone ever needs those frames, the `near`
  sheet is what to give up first (`SKY_SHEETS` and `skyNames` in
  `modeled-spire.ts`): the towers are in the sky's picture too, only softer.
- **Lanterns and lit windows in the sky** go out with the dusk, which is a tint on
  the whole picture. `lamps` in the zone's row (`modeled-spire.ts`: middle and
  size of each) gives back as light what the tint takes (`modeled-lamps.ts`).
- **A storm's far lightning** (`bolts` in the zone's row, `modeled-bolts.ts`): a bolt
  hanging still in the sky looks wrong, so each rises in a few frames and dies away,
  one at a time, every 6 to 10 seconds; Low keeps one, Reduce motion one faint still
  one. Beside the court only, never over the floor or behind the fight's words.
- **Dark rocks in a night sky** sink into it under the tint: `edges.edged(…)` in the
  zone's `air.py` lifts them a little, more toward their outline. A strong, thin line
  there reads as a sticker's edge.
- **A pale floor weakens every warning.** Darken its slabs with `light_by` in its
  `tone.py` and check `look/contrast.py`: no warning weaker than today's.
- **Cover of the floor's own stone** is lost on it: give it one pale and one shaded
  side (zone 5's obelisks stand corner first).
- **Moss under warm lamps** turns to yellow blots: keep it faint and cool
  (`mossy(…, strong=0.20)`).
- **Near pictures** lie side by side in one sheet. `tuck=True` in `cut.py` puts a
  small one under a shorter neighbor, so the sheet stays within its memory.

## One scene, cut into pictures

Everything is one scene seen by one camera, and the brush, the pen and the
paper lie on the world's own px. So pictures rendered apart meet without a
seam. The camera looks down so that ground is squashed to 0.65 and height is
drawn at 0.76 ([world-art-perspective.md](world-art-perspective.md)), and
the sun throws the same shadows as the fighters'.

| Picture   | Holds                                              | Px to a game px |
| --------- | -------------------------------------------------- | --------------- |
| `-floor`  | the bare floor (the results' stage shows it alone) | 1.5             |
| `-dress`  | what a match adds: hazards' ground, cover's shade  | 1.5             |
| `-back`   | behind the back wall                               | 2               |
| `-front`  | below the front edge                               | 2               |
| `-around` | the wide surround                                  | 0.5             |
| `-cover`  | each piece of cover, with `-cover.json`            | 2               |
| `-shade`  | each piece's shade, where cover is modeled alone   | 1               |

`apps/client/src/courts/modeled-court.ts` draws them into the canvases a
painted court uses, at the same sizes. So the textures a phone holds are the
same as before, the graphics levels work as before, and a fighter passes in
front of and behind each piece as before. The pictures load behind the loading
screen and are let go once drawn
([match-preload.md](match-preload.md), "The court is painted across frames").

## Room for the camera

The view may look 288 px above the court (`STANDS` + `COURT_BEYOND`, the
limit `FollowCamera` clamps to), and the hardest push (`CAMERA_PUSH.strong`)
moves it 14 more. Zooms only come closer. A modeled court is painted 470 px up
(`MODELED_TOP`, the same for raid arenas and the Spire, whose camera goes
higher): at least 150 px, and a quarter, more than any view reaches (owner,
31 Dec 2026). The far part is in the
half-sharp surround picture, which kept its size and moved up
(`SURROUND_RECT`), so it costs no memory. The setting is one for all
modeled courts, and `tests/unit/court-reach.test.ts` fails when a court's
picture ends sooner. Fill the room with the same scene, further and further
off, ending in haze or sky: never a stretched or mirrored picture.

Measured in the client (`look/reach.spec.ts`, the push added; px past each
edge, the furthest of play, a round's end, the match's end, practice and
watching):

| Screen    | Top | Left | Right | Bottom |
| --------- | --- | ---- | ----- | ------ |
| 568×320   | 277 | 410  | 699   | 228    |
| 667×375   | 253 | 481  | 654   | 228    |
| 844×390   | 222 | 446  | 578   | 228    |
| 1024×768  | 221 | 454  | 487   | 225    |
| 1440×900  | 261 | 12   | 12    | 108    |
| _Painted_ | 470 | 800  | 800   | 714    |

## Rules for the model

- **Solid things fill their footprint.** A piece's foot runs along its
  rectangle's front edge, its top along the back one, and its sides reach both
  sides. Nothing else on the floor looks solid: only flat pebbles, tufts and
  marks, near the edges.
- **Each piece of cover is a shape of its own**, told from the others by its
  outline alone (`sandstorm_canyon/cover.py`: a table of beds, not a branch
  for each).
- **Cover hides nobody.** Nothing of a piece is drawn above its footprint's
  back edge or past its sides, but for 1.5 px of ink. `cut.py` checks it.
  Where a court's cover already reached further before its remake, its own
  `spill.py` may ask for as much, piece by piece
  (`SPILL = {2: dict(above=5, left=3, right=3)}`), and never for more:
  `today_spill.json` has what each piece had (a Spire zone's are in
  `today_spill_spire.json`, both measured while code still painted them),
  `court-spill.test.ts` holds the two together. Let a body fill its footprint
  whole and only its ornament rise: a moon or a crystal's point drawn inside the
  footprint leaves the stone small, and at phone size the cover then looks
  smaller than what is solid.
- **Calm where people fight, not empty.** The middle is what players look at,
  so it carries the court: a few broad forms (a lit slope, a cooler lee) that
  curve round the stones and the hazards, nothing smaller than a fighter with
  a strong contrast, and four to six small finds where nobody fights. Measure
  it: `look/contrast.py`.
- **Rock is split, not melted.** `Stone.bands` run level through every block;
  `Cut.facets` keeps a side straight between its breaks; `Cut.slope` and
  `Cut.split` give the tops a lean, cracks and drifted sand.
- **A hazard's ground shows where it is** and never looks like its warning.
- **What is built straight is straight** (owner, 31 Dec, on a room whose
  edges the brush had bent: "lỗi render hả"). The brush moves every line a
  little, which suits rock, sand and plants. A court of walls, rails, slabs
  and signs says `WANDER = 0` in its `air.py` (left out, it is 1), and keeps
  the noise on its own joints small. Follow a long edge at 3x: a bend that
  nothing explains reads as a fault.
- **Clouds are the story's soft fog** (owner, 31 Dec: "nhớ dùng cách vẽ mây
  này cho toàn bộ truyện và chính game"): a few great puffs on one level foot,
  their edges thin and melting, never a pile of balls. By day #b7b7d4 in the
  shade, #f0e8e8 for the body and #fffbf2 in the light; at another hour, in
  that hour's own light. At night a cloud is dark, its body close to the
  sky's color, and only its top takes a little moonlight (about #303c7a /
  #4c5a9c / #8794cf); never white unless the moon is beside it in the picture
  (owner, 31 Dec: "Chọn mây A"). `scripts/comic-blender/fog.py` models them (its head
  says how) and `fog_brush.py` paints them. It goes for every new court, raid
  arena and Spire zone that shows clouds; Sandstorm Canyon and Crystal Hollow
  were approved before it and stay as they are.
  Under a court that stands high up, `fogsea.lay(window, level, banks)` in
  `stand_round` lays them: `banks` are the clouds that must lie somewhere (at
  a tower's foot). `render.py` then renders the fog alone into `<part>-fog.npy`,
  and the court's `air.py` paints it with `fog_brush.read(…).over(…)` and sets
  `layer.hidden`, so that no pen line shows through a cloud (`spire_zone_1/`).
  What makes such a sea read as height, and not as white fog:
  - a light of its own (`FOG_LIGHT` in the court's `court.py`: a low sun from
    behind, little sky), so that tops are lit and the side toward us is not;
  - three colors far apart (`sea`), the first a real blue, and `TONES` for how
    much of the sea takes each;
  - quiet stretches that lie low (`low`), which show as gaps;
  - several puffs round the foot of each thing that stands in it, the biggest
    in front, not one flat bank;
  - land far enough back: what lies `BELOW` is drawn lower than its spot, so the
    sheet must begin as much further back (`BEHIND` in `court.py`), or the
    picture's top has no cloud at all and cuts every rock there;
  - nothing tall behind the platform, where the fight's title lies.
- **Nothing that stands in clouds may end in the air.** What hides a foot has to be
  seen as a cloud, and stone never turns see-through. Lay one broad bank before
  the feet (`LONG_BANK`, `PILE` in `spire_zone_1/far.py`): its flat top takes the
  light, where narrow puffs in a row shade each other. Then paint it pale on its
  shaded side too (`BANK` in `air.py`), for the sea's shade is as blue as the sky.
  `sink` only catches what is left below, by its height (`layer.up()`).
  Look at each foot on its own: one may lie in its own thing's shadow, or be too
  thin to be found (`EVEN`, `THIN`).
- **Never go through Blender's objects in a Python `set`'s order.** It is another
  on every run, and the first of the joined parts gives the whole its kind: two
  makes of Lily Marsh gave a log its ink outline or not. Take them in
  `bpy.data.objects`' own order (`log` in `tide_pools/logs.py`).
- **A remake that differs: compare the renders before the WebP files.** Rounding
  of 1 or 2 levels in a render can come out of WebP as far more.
- **Match today's light ring by ring, not on average.** The first floor was as bright
  as today's over the whole field, with its middle 9% brighter and its outer
  paving 6% darker, and a phone shows mostly that paving.
- **The wide surround is soft by design;** a thing in it that players see close
  by gets a picture of its own: name its window in the court's `near.py`, and
  give the clouds round it a little less density, so that the texture px stay.
- **A wall with an arch is one face**, its outline drawn round the opening
  (`Built.solid`). Cut in slices, every joint wears like an edge and shows as
  stripes.
- **`water.pour` leaves out any sheet lower than 1.5 units down,** as dry land. A
  sea far below a platform needs a mesh of its own, with `water._material`.
- **The wide surround takes about 6.5 GB to render.** Run nothing heavy beside it:
  the system ends the render, and a log that is only searched still looks done.
  Read the make's own exit code.
- Shared stone, sand and light go in the kit; one court's things stay in its
  folder.
