# Story comic scenery

The story comic's backdrops are painted pictures. The places of chapters 1 to 5
(chapter 1's by day) are
modeled and lit in Blender ("Modeled in Blender", below); the others are made
the way the Lobby dens are
([lobby-dens.md](lobby-dens.md), "Painted when the game is built") and to
the owner's ask of 18 Dec: "design cảnh vật xung quanh đẹp, thực tế và chi
tiết hơn như cách m design DEN và khung cảnh phía sau cửa sổ".

## Where things are

- `apps/client/src/story/comic/scenery/paint/`: the painters, build-time
  only. `brush.ts` takes the dens' brushes (`lobby-dens/paint-kit.ts`,
  `scenery.ts`: noise texture, soft light and cast shade, the cotton
  cumulus) and their pen, `palette.ts` the Vale's colours, `vale-sky.ts`,
  `vale-land.ts`, `vale-props.ts` and `vale-ground.ts` what each part of the
  view is, `vale.ts` the pictures and how each is composed, `sets.ts` every
  place's pictures, `build.ts` what the script runs on each place.
- `apps/client/src/story/comic/scenery/painted/`: the WebP pictures and
  `<place>.inputs.json`, the hash of what painted them (the painter and
  what it imports).
- `apps/client/src/story/comic/scenery/vale-frame.ts`: the frame both sides
  share (the picture's size, the horizon and the road's heights, where the
  cast stands).
- `apps/client/src/story/comic/scenery/pictures.ts`: loads and decodes the
  pictures in the game.
- `apps/client/src/story/comic/backdrops/`: which pictures each backdrop
  shows in each layer, a file per place; `comic-backdrops.ts` makes their
  elements.
- `apps/client/src/themes/poster/story-scenery.css`: how they sit and move.

## Painted when the game is built

```bash
npx playwright test --config scripts/story-paint/playwright.config.ts
```

It opens the visual harness's page, runs `paint/build.ts` there (about 6 s)
and writes each picture into `painted/`, with the hash. Run it after
changing a painter, `vale-frame.ts` or a den brush the painters borrow
(`lobby-dens/paint-kit.ts`, `scenery.ts`, `kit.ts`), and commit
`painted/` in the same change: `tests/unit/story-scenery.test.ts` fails
when the hash is stale. `PLACES=vale` paints one place;
`SCENERY=vale-far,vale-mid` paints some pictures while you work (and leaves
the hash alone).

The game never paints scenery: `ComicStage.open` downloads and decodes the
pictures its comic's backdrops show, together with the cast, before the
comic opens, and keeps them for the next opening ("Memory", below). Nothing is fetched while
it plays. A picture that fails to load leaves its panel's paper and names
itself in the console.

## Modeled in Blender

Chapter 1's places by day and those of chapters 2 to 6 (owner's approvals,
31 Dec and 1 Jan) are modeled, lit and painted over by scripts, in the look of the trail maps
([story-trail.md](story-trail.md)): `scripts/comic-blender/`, a folder a
place. So are chapter 7's (approved 1 Jan, "Duyệt 2 đến 13";
[CHAPTER-7.md](story/blender-scene/CHAPTER-7.md)):
Coilworks (`coil_*`) and the Conductor Ring (`ring_*`). [story/blender-scene/HANDOVER.md](story/blender-scene/HANDOVER.md) says
how to make or change one, and
[CHAPTER-2.md](story/blender-scene/CHAPTER-2.md),
[CHAPTER-3.md](story/blender-scene/CHAPTER-3.md),
[CHAPTER-4.md](story/blender-scene/CHAPTER-4.md) and
[CHAPTER-5.md](story/blender-scene/CHAPTER-5.md) what is particular to
Pearlwater Shallows, Inkwell Gardens, Dozy Heights and Prism Promenade
(whose Plaza by night is the Plaza's own square). So are the finale's hall, tunnel, ridge and hollow
([FINALE.md](story/blender-scene/FINALE.md)). They ship under the names and sizes the
painters used, so the backdrops, panels and foot lines read them the same way.

`ship.py` writes them into `painted/` and notes in `painted/modeled.json` what
each place was made from: its own scripts, those of other places it borrows, and
the files its `pictures.py` lists as `READS` (the Spire is built by the poster's
model, `scripts/spire-poster/model.py`). `tests/unit/story-scenery-modeled.test.ts` fails when one has changed
since. The kit they share (`paint_scene.py`, `panel_camera.py`,
`scripts/trail-blender/`…) isn't in the hash: give it new options with a
default and never change a default, so one chapter's work never asks another's
places to render again.

A picture's near side can lie over whoever is in the thing it shows: the coil
of rope on the airship's deck (`heights-coil-rim`) is cut from the shipped
`heights-deck` along an outline in its place's scripts (`TRACED` in
`heights_airship/pictures.py`), so the two are one picture, point for point.
`ship.py` cuts it each time; after only the outline changed,
`python traced.py heights_airship` does, and prints the spot it lies at.

Chapter 1's rock, Terradon asleep in its stone (`scripts/comic-blender/sleeping_rock`),
is modeled round its rig as it sits: `sleeping-stone`, its grass and its
rubble (800 × 600 each, one frame: `cast/stone-coat/frame.ts`). Its grass is
made with `stage_props/parts.py`.

What stays with the painters: things that move or glow over a place (chapter
1's `vale-birds`, `burst-near`, `hollow-glow`, `memory-haze`; chapter 2's
`shallows-column`, `-glow`, `-lantern`; chapter 3's copies
and ink squares; chapter 4's dreams and glare; chapter 5's
glares, lanes of light, rainbows and the lamp's glow; chapter 6's forks of
lightning and the ring's warm spot; chapter 7's `coilworks-rain`,
`tram-roof-power` and the Twins' two shades; the finale's `roots-seven-lights`,
`roots-far-light`, `roots-ice-rail` and the moss on the two old Echoes,
`old-moss-*`) and small things people handle. The finale's `roots-above` stays
painted too: it is the last three stages' own court.

The finale's night Vale (`vale_night`, owner's approval, 31 Dec) is chapter 1's
valley by moonlight. The hunt's lamps are a picture of their own
(`vale-night-lamps`: the scene lit by them, less the scene without), so a panel
can dim them. The road runs from 12.5% to 27% of the panel's height: feet go
between, at 14% or higher (`near` in `backdrops/vale.ts`, held by
`tests/unit/story-comic-road.test.ts`).

## The pictures

The painters draw in the frame's units (3600 × 900, `vale-frame.ts`); the
big layers are saved at 0.8 of that (`DEN_SCALE` in `paint/scene-picture.ts`: 720 px
tall, a den's own 1 px a unit), the rest at 1.

| Picture       | Saved at   | What                                                                                   |
| ------------- | ---------- | -------------------------------------------------------------------------------------- |
| `vale-far`    | 2880 × 720 | sky, far range, red mesas, the Coliseum (opaque)                                       |
| `vale-clouds` | 2880 × 360 | the soft clouds, heaps of fog, over the sky's top half; drift                          |
| `vale-birds`  | 260 × 120  | a few birds; glide across and fade                                                     |
| `vale-mid`    | 2880 × 720 | hills, plain, road, pines, signpost, well, oak, walls, gate, sheep, windmill, cottages |
| `vale-near`   | 640 × 720  | the tuft framing the opening shot, from the panel's left foot; sways                   |
| `burst-near`  | 1600 × 720 | the KRUMP panel's clods in the air                                                     |
| `vale-*-soft` | 1440 × 360 | far and middle out of focus, for close panels                                          |

Chapter 1's other places. `painted/modeled.json` lists which are modeled. A
painter never imports another place's painter: what two must agree on is in a
file of its own they both read.

| Picture                          | Saved at               | What                                                                                |
| -------------------------------- | ---------------------- | ----------------------------------------------------------------------------------- |
| `arena-day`, `-late`, `-night`   | 2880 × 720             | inside the Coliseum against its north wall, one drawing in three lights             |
| `camp-far`, `camp-mid`           | 2880 × 720             | the canyon's mouth; the Gladiators' Camp and its ring                               |
| `camp-dummy`, `camp-whistle`     | 336 × 496, 160²        | the practice dummy; Coach Cocoa's whistle                                           |
| `columns-mid`                    | 2880 × 720, half       | the Old Columns (over `vale-far`)                                                   |
| `hollow-far`, `-mid`, `-glow`    | 2880 × 720, half       | the Crystal Hollow, as its court: slate, crystals, their light                      |
| `square-far`, `square-mid`       | 2880 × 720             | Pillarfoot's square with the Coliseum's gate open behind                            |
| `square-door`, `square-pillar`   | 416 × 720, 240×608     | the door it is seen from; the Humming Pillar                                        |
| `well-dry`, `well-full` (`-lip`) | 2880 × 720             | the well from above, dry and brimming; the well apart, over who leans on its rim    |
| `well-bubble`, `well-bucket`     | 512 × 448, 240×496     | the bubble with its blank scroll; the dripping bucket                               |
| `arena-crowd`                    | 2880 × 720             | the village in the seats, over `arena-day` or `-late`                               |
| `camp-board`, `acorn-card`       | 496 × 688, 640 × 520   | the camp's board of champions; the children's get-well card                         |
| `canyon-deep`                    | 2880 × 720             | inside the canyon, the Coliseum at its end                                          |
| `columns-holes`                  | 2880 × 720             | Pangrove's twelve holes among the Old Columns                                       |
| `column-top`, `heights-far`      | 1520 × 512, 2880 × 720 | the top of a tall column (it tips); the Vale from up there                          |
| `gate-wall`, `-inside`, `-slab`  | 2880 × 720, 496 × 480  | the Coliseum's gate from outside: the wall, the passage behind, the door that rises |
| `square-gate-shut`, `-shutters`  | 186 × 117, 2880 × 720  | the gate shut and the houses asleep, over `square-mid`: each fades to open          |
| `spire-view`                     | 2880 × 720             | the Echo Spire from the camp, built by the poster's own model                       |
| `dusk-well`                      | 2880 × 720             | the brimming well at dusk, water running down the road                              |
| `memory-haze`                    | 720 × 180              | the pale edge round something told                                                  |
| `rubble-*`, `pebbles-*`          | up to 1360 × 368       | the crack, the fall, the heap and single stones; pebbles left on the road           |
| `vale-hole`                      | 960 × 304              | the hole Wombolder comes out of                                                     |
| `snack-on-stick`                 | 510 × 390              | the same bundle on a stick, seen from behind as you walk off (the premiere)         |
| `snack-bundle`, `prickle-spear`  | 360 × 330, 90 × 640    | your snacks; Sir Prickle's spear                                                    |
| `tidelotl-shape`                 | 640 × 456              | Crabalot as one dark, solid figure, from the 2.0 raid drawing                       |

Chapter 6's places are modeled (`scripts/comic-blender/`: `peaks_wide`,
`hearthhollow`, `hearth_kitchen`, `hearth_skies`, `sandstorm`, `high_steps`,
`wish_wall`, `sky_terrace`; what stands where:
[story/blender-scene/CHAPTER-6.md](story/blender-scene/CHAPTER-6.md)). Every
sky of the chapter has the same soft clouds of its hour drifting over it
(`backdrops/peaks-clouds.ts`). Houses, hearths and braziers are cold: a fire
is a light picture of its own, laid over the place when the story lights it
(docs/scenery-style.md, 3), its flames over their glow. The props stay with
the painters: `hearthhollow-kitchen`, `hearthhollow-woodpile`,
`hearthhollow-sky`, `high-steps`, `festival-things` and `storm-twins-shape`.

| Picture                                           | Saved at              | What                                                                                                   |
| ------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------ |
| `peaks-far`, `-mid`; `peaks-urn`                  | 2880 × 720; 336 × 720 | Candlewax Peaks from the road in: the slope, its cold houses, the Terrace; the offering urn            |
| `peaks-clouds-dusk`, `-night`, `-dawn`            | 2880 × 360            | the soft clouds of each hour, over the sky; drift                                                      |
| `hearthhollow-far`, `-mid`, `-hearth`             | 2880 × 720            | the square at dusk; the first house's fire                                                             |
| `hearthhollow-night-far`, `-night-mid`            | 2880 × 720            | the square by night                                                                                    |
| `hearthhollow-lanterns`, `-lights`                | 2880 × 720            | the festival's lanterns; every hearth's light                                                          |
| `hearthhollow-kitchen`                            | 2880 × 720            | the soup kitchen, inside                                                                               |
| `hearthhollow-teapot`                             | 496 × 720             | the big near teapot                                                                                    |
| `teapot-steam`                                    | 3520 × 144            | its steam: two wisps by turns, in 40 drawings (`scripts/comic-blender/teapot_steam`)                   |
| `hearthhollow-dusk`, `-woodpile`, `-grove`        | 2880 × 720            | the sky behind both; the woodpile; the Chestnut Grove                                                  |
| `hearthhollow-logs`, `-chestnuts`                 | 570 × 200, 700 × 220  | the pile's front row, over who hides in it; the counted chestnuts                                      |
| `hearthhollow-sky-up`, `-sky-roofs`               | 2880 × 720            | the sky between the chimneys, looked up at                                                             |
| `hearthhollow-storm-back`, `-storm-front`         | 2880 × 400            | the storm on the horizon in two banks, the nearer one faster                                           |
| `hearthhollow-fork-gold`, `-fork-blue`            | 2880 × 720            | its two forks, each struck when the panel says                                                         |
| `sandstorm-far`, `-mid`; `sandstorm-rock`         | 2880 × 720; 620 × 250 | Sandstorm Canyon at dusk; a near rock                                                                  |
| `wish-wall-dawn`, `-night` (`-far` each)          | 2880 × 720            | the Wish Wall in two lights                                                                            |
| `wish-wall-chair`, `-chair-near`                  | 446 × 460             | Granny Maple's chair in two, so she sits between them                                                  |
| `high-steps-far`, `-ring`, `-stair`; `-bubble`    | 2880 × 720; 360²      | the festival ring; the Terrace stair; the bubble                                                       |
| `sky-terrace-far`, `-mid`, `-night-far`, `-night` | 2880 × 720            | the Terrace, every brazier cold                                                                        |
| `sky-terrace-glow`, `-edge`; `-pier`              | 2880 × 720; 560 × 900 | its three fires' glow, its edge; a pier                                                                |
| `fire-loop`                                       | 2400 × 368            | one great fire in 16 drawings, side by side, for every fire that burns                                 |
| `log-flame`                                       | 1408 × 200            | one small flame in 16 drawings, for a hearth                                                           |
| `festival-*`                                      | 96 to 520 wide        | what people handle: the warmed teapot, an ember, a lit lantern, the red string (rising, slack, coiled) |
| `storm-twins-shape`                               | 900 × 560             | the Storm Twins' shape, from the raid's own drawing                                                    |

A wide picture is 4:1, wider than any panel: it is fitted to the panel's
height and centred, its sides cropped, so its heights are the panel's
heights and the road lies where the cast's feet do (`vale-frame.ts`:
horizon 0.56, road 0.74 to 0.90). Tall pieces (trees, the well, the
signpost) stand only outside where the cast stands (`CAST`); behind the
cast only what is low and far.

## The look

- **Light:** a low morning sun in the west, behind "you" on the left
  (03-chapter-1.md, panel 1): lit faces look west, every shade falls east.
- **Air:** far things pale toward the morning haze, more at their foot.
- **Pen:** the dens' pen, `pen(w)` in `brush.ts`, INK_LINE (0.6) of a width
  named in den units; every line a painter strokes goes through it
  (tested). The line is a warm dark brown, not black.
- **Materials:** rock in beds (cap, jointed cliff with varnish streaks,
  eroded slope with scree), woolly grass in clumps, packed sand with ruts,
  prints and pebbles, weathered wood grain, fitted stone.
- **No words** in a picture: the signpost's boards are blank, as a den has
  none.

## Memory

Measured with Chromium's memory dumps (CDP Tracing, memory-infra), the
comic opened in the visual harness at 844 × 390, 3×, panel 1 shown, then
every page read; MB, one run each (a few MB of noise). Raw dumps and the
comparison pictures: `scenery2-memory/` and `scenery2b/` on the data branch
`claude/story-comic-shots`.

| Build                                    | Decoded pictures (`discardable`) | Raster copies (`cc`) |
| ---------------------------------------- | -------------------------------- | -------------------- |
| Pictures 900 px tall (0dcc999)           | +60.8, +64.8                     | +55.6, +71.2         |
| Pictures 720 px tall, `DEN_SCALE` (this) | +39.1, +39.1                     | +32.9, +44.4         |

The old backdrops, canvases painted when the comic opened (4d95e19), took
`canvas` +71 to +126 MB and the GPU process +41 to +102 MB. Closing the
comic keeps the decoded pictures (for the next opening), but they are
discardable: a memory-pressure signal drops them to nothing. Emptying their
sources on close changed nothing measured, so it isn't done. At 844 × 390
3× and 1440 × 900, 720 px looks the same as 900 px zoomed 3–4× (the gate,
the signpost, the oak and the pines).

Letting the pictures go when a comic closes was measured on 22 Dec and
again on 23 Dec, and is no better. The whole browser (PSS of all its
processes, MB), three comics of chapter 1 read twice each, 844 × 390 at 3×:

| On close                | Lobby before | 30 s after the last | After a low-memory signal |
| ----------------------- | ------------ | ------------------- | ------------------------- |
| 22 Dec, kept (2 runs)   | 846 to 866   | 989, 988            | not measured              |
| 22 Dec, let go (2 runs) | 846 to 866   | 1114, 1126          | not measured              |
| 23 Dec, kept (4 runs)   | 936 to 947   | 1351 to 1368        | 879 to 893                |
| 23 Dec, let go (2 runs) | 938, 941     | 1490, 1481          | 905, 883                  |

Reopened, a comic that let go loads fresh copies beside the ones Chromium
still keeps: about 125 MB more. Either way Chromium gives them back when
memory runs short. So the pictures stay, as shipped. All the comics' together
are about 1.5 GB decoded (width × height × 4), one comic's up to 145 MB; the
53 comics of chapters 1 to 4 in a row took the browser from 722 to 1356 MB,
and 737 after the signal.

**No iPhone has been measured.** Safari may not give back a picture the page
still holds, and iOS closes a web view that grows too large. Before
`STORY_MODE_ON` is turned on, a whole chapter and then its Keeper's stage
must be played on a real iPhone. If its memory is the trouble, the change is
ready, with its test, on `claude/story-comic-lets-go` (ec030760f).

The cast is another matter: its rig game is let go at every close
(`story-comic-lets-go.spec.ts`).

## Motion

Clouds drift (40 s), birds glide across once with a fade in and out
(14 s), the near tuft sways three times: each runs once while its panel
shows, never for ever, and only on composited `transform` and `opacity`.
Nothing moves with Reduce motion (the comic's `.is-moving`).

## Water that moves

A wave or a splash is played drawing by drawing in place of one picture that
slides (`ComicPanel.waters`, `story/comic/water/`). Chapter 2 has four:

- `shallows-breaker`, the great wave of `ch2.wreck/the-wave`: it runs in,
  breaks over somebody and drains away;
- `shallows-swell`, a wave that rises and stands, its water climbing in a loop
  with no seam: the one the Echoes ride, the two at dusk, and the one that
  turns to ice (`stops` holds it; the ice, `shallows-slide`, is modeled from
  the same wave by `shallows_ice`, so they match);
- `shallows-fountain`, one splash for everybody who comes out of the water;
- `shallows-tide`, the long wave behind the town, in the far scenery
  (`layer: "far"`).

The premiere has three, in `premiere/film.ts`: `song-wash`, four small waves
that run up to the villagers' feet, one on each note, and come down on nobody;
and in the kitchen `hearth-fire` and `hearth-steam`, which are no water but are
drawn by moments too, and go on for as long as they are looked at.

`chapters/chapter-2-waters.ts` places chapter 2's. One sheet serves several panels: a
water has its own spot and `size`, may stand in `front`, and
takes the hour's color (`wash`), since every sheet is in daylight.

- **The drawings** are made before the game is built, by
  `scripts/comic-blender/shallows_water`, `song_wash` and `soup_hearth` (their
  READMEs; all three pack with `shallows_water/sheet.py`), and lie on one sheet
  in `scenery/drawn/`, cut in tiles of 32 px so that the air between drops
  costs nothing. A sheet is at most 4096 px a side.
- **Nothing is fetched or decoded while it plays.** The sheet is loaded with
  its page (`water-sheets.ts`) and closed with the comic.
- **Water stands on something and lands on something.** On the ground, on the
  same sheet, lie strips: for the great wave wet sand, the sheet of water that
  runs ahead of it and lies behind it to the sea, and the line of foam it
  leaves; for a swell the thin water round its foot, which laps to and fro;
  for a splash the puddle it falls into, which spreads and drains after the
  last drop. Each is drawn on its canvas once, then only moved, spread and
  faded. Place a wave by its foot: posts and figures whose feet are lower in
  the picture are nearer, and stand in front of it.
- **The wave has two canvases:** one behind the cast until the water lands,
  one in front from then on. Each is drawn on only when its drawing changes. Between two
  drawings of the wave running in, the canvas is moved and stretched to where
  the next one lies.
- **Its clock is a CSS animation** (`themes/poster/story-water.css`), so a tap
  that finishes the panel and a comic opened part-way reach it too.
- **`lands`** is the sheet's moment 0. The great wave comes down then: the
  panel's shake and cue share it, and whoever stands there `leaves` just after.
  A swell stands at its full height, and a splash begins
  (`tests/unit/story-water.test.ts`).
- **Low graphics** gets a smaller sheet with about half the drawings, of the
  same wave. **Reduce motion** gets one drawing that fades in and out.

**Current runs the same way.** `street-surge` (`ch7.roof/surge-coming`) is a
sheet like the waters': its head runs up the wet street in 0.64 s, then it
crackles on in a loop of six drawings that melt into each other, so that
nothing flashes. `scripts/comic-blender/street_surge` draws it and
`drawn_sheet.py` packs it, as it does the waters.

**A tide that only creeps needs no sheet.** In `ch2.ending/nobody-left` the
sea comes back over the court's floor in steps (`TIDE_IN` in
`backdrops/shallows.ts`): six soft pictures of wet sand, dark brown and never
gray, then the water in two. Each holds what it adds to the ones before it,
so that fading in one after the other they move inward, and all together they
are the whole water. The pages after it lay down the same pictures, still.
`lagoon_court/tide_in.py` cuts them from the rendered water and the island's
picture: **draw them again whenever either changes** (the docstring says how;
render `tide`, paint `return`, run it, then `ship.py`).

| Sheet                   | Drawings | Size        | On disk | Decoded |
| ----------------------- | -------- | ----------- | ------- | ------- |
| `shallows-breaker`      | 29       | 2048 × 2529 | 821 KB  | 20.7 MB |
| `shallows-breaker-low`  | 17       | 2048 × 951  | 285 KB  | 7.8 MB  |
| `shallows-fountain`     | 19       | 2048 × 1044 | 394 KB  | 8.6 MB  |
| `shallows-fountain-low` | 10       | 2048 × 438  | 134 KB  | 3.6 MB  |
| `shallows-swell`        | 17       | 2048 × 1131 | 271 KB  | 9.3 MB  |
| `shallows-swell-low`    | 9        | 2048 × 418  | 91 KB   | 3.4 MB  |
| `shallows-tide`         | 8        | 2048 × 1400 | 343 KB  | 11.5 MB |
| `shallows-tide-low`     | 4        | 2048 × 480  | 124 KB  | 3.9 MB  |
| `song-wash`             | 48       | 2048 × 1720 | 1098 KB | 14.1 MB |
| `song-wash-low`         | 24       | 2048 × 600  | 347 KB  | 4.9 MB  |
| `hearth-fire`           | 25       | 2048 × 520  | 217 KB  | 4.3 MB  |
| `hearth-fire-low`       | 25       | 2048 × 200  | 102 KB  | 1.6 MB  |
| `hearth-steam`          | 75       | 2048 × 600  | 309 KB  | 4.9 MB  |
| `hearth-steam-low`      | 75       | 2048 × 280  | 144 KB  | 2.3 MB  |

## Fires

A great fire (`backdrops/loops.ts`, `loop-nodes.ts`) is one picture of 16
drawings side by side (`scenery/paint/fire-loop.ts`), 12 a second, for every
fire in a place. A window one drawing wide steps along it
(`themes/poster/story-loops.css`): only the compositor moves it.

A hearth's fire is the same, small: `log-flame` (`scenery/paint/log-flame.ts`),
one flame that licks up from its log. The first hearth burns two of them on its
coals. Both are painted with one brush (`scenery/paint/flames.ts`).

- A place says where each burns: `loop("fire-loop", [{ x, y, tall }])`, `y`
  the row of its coals. Give two fires another `from` (where in the loop it
  starts) and another `pace`, and turn one round with `mirrored`, so that they
  never burn in step.
- It goes last, over the picture of its light, which would wash it out. That
  picture is modeled without the flames (only the light and the coals), or
  they stand still behind the moving ones.
- Every rhythm in it fits the loop a whole number of times. Change one, and
  keep it a whole number, or the fire jumps once a loop.
- Low graphics plays every second drawing; with Reduce motion it is one still
  drawing.

## Lightning

A bolt is a see-through picture of its own in the sky's layer, boxed where it
strikes, and `byTurns([...bolts])` (`backdrops/lightning.ts`) lets each flare
in its turn: twice in half a second, then dark until the next round, 7 seconds
on (`themes/poster/story-storm.css`). The first strikes half a second after
the page opens. Never more than three flares in any second, all bolts together
(`tests/unit/story-lightning.test.ts`). On Low graphics and with Reduce motion
the bolts stand lit.

## Rain

Coilworks' rain (`backdrops/rain.ts`, `rain-nodes.ts`) is two tiles of streaks
that fall, over and over, and small splashes where they land. Nothing is drawn
while it plays: the compositor moves it (`themes/poster/story-rain.css`).

- **Two depths:** `RAIN_FAR`, fine and slow, goes last in the far layer, before
  the sky; `rainNear(lights)`, long and fast, in the near layer, over everyone.
  Both lean left by a fifth of their fall. The streaks are strong against a dark
  wall and clouds, and few enough that no face is hidden.
- **Lighter about faces:** a page close on somebody, and the town from above,
  have `RAIN_BEHIND` only: fine rain at the end of the middle layer, behind
  everyone.
- **Everywhere under that sky:** a place heard with rain in the open is seen with
  it (`tests/unit/story-rain.test.ts`). The works floor is under a roof and dry.
  After the Ring's one note the last of it falls (`ring-clearing-close`), then
  none.
- **Lamps light it:** a place lists its lamps and signs (`RainLight`: where, how
  far, which color). Before them the streaks are there twice, and a splash takes
  the color of the nearest.
- **It lands where the floor is:** `rainLands` takes the place's own `floor`
  (the one its cast stands on), so nothing splashes on a wall, or under or
  behind a thing that stands on it (`rain-places.ts`). Crowns and short ticks
  on the floor, ticks on `ledges` (a parapet, a lid), rings in `puddles`. Each
  opens and is gone in 0.3 s.
- **Low graphics** has the streaks once and a third of the splashes. **Reduce
  motion** has the streaks and the rings, still.

## Adding a place

A new backdrop (the Amber Dig, Pillarfoot's square, inside the Coliseum)
is a painter file and a backdrop file of its own, one line each in
`paint/sets.ts` and `backdrops/index.ts`:
[story-comics.md](story-comics.md), "A new place". Reuse the props and
brushes; keep what matters inside the middle of the frame.
