# The Plaza, modeled in Blender

The Plaza's ground and what stands on it are pictures modeled and lit in
Blender (owner, 31 Dec 2026, for 2.0: "Làm luôn cả hai", the Plaza and the
fishing close-up). Only the pictures change: the map, what is solid,
the taps and the walk lines are the game's own
(`packages/shared/src/plaza.ts`), and the pictures are built from them.

The kit is `scripts/plaza-blender/`. It opens the courts' kit
(`scripts/court-blender/`: the game's camera and the painter's passes) and,
through it, the trail maps' and the comic's. Shared kit files get options with
a default, never a new default.

## Make a picture

```bash
pip install bpy opencv-python-headless scipy pillow   # in a virtual environment
W=<work folder>; OUT=<where the pictures go>; cd scripts/plaza-blender
npx tsx layout.mts $W                      # places and boxes, from the game
python render_plaza.py $W lamp --scale 4 --samples 24
python paint_plaza.py $W lamp              # the pen, the brush, the paper
python cut.py $W $OUT sprites lamp         # into the box the game knows
python make_ground.py $W $OUT              # the whole ground, in twelve tiles
```

The fishing close-up: [fishing-scene.md](fishing-scene.md). How the game shows
it all, and the small maps to make again after a change:
[plaza-paint.md](plaza-paint.md).

A sprite is asked for by its key in `plaza/painted/manifest.json`, and its
picture keeps that key, box and anchor, so nothing else changes. `cut.py`
says "CUT AT ITS BOX" when a thing runs off its box: move it, never the box.

## The rules it holds

- **The camera is the game's** (`game_view.py`): 100 px across are one Blender
  unit, 65 px down the ground, 76 px of height.
- **One sun, straight overhead**, as the Plaza's shadows are
  (`plaza-still-shadows.ts`). A light without shadow, from the upper left,
  shows form.
- **A thing stands on its foot line** (`plaza/standing.py`): its near side is
  on the line, and what would be underground is cut away.
- **Shadows are neutral black at 0.28**, laid by `ground_cut.py` under what stands
  still, from the game's own list (`stillShadows`). Nothing that moves has one in the picture.
  A picture that leaves a still thing out takes its shadow off the ground with
  `lift-shadow.ts` (the Photo Spot's camera is never in its own photo).
- **What lives stays live**: water, jets, bulbs, lamp light, flags, people,
  animals, the map on its board, every word.
- **The ground is calmer than the champions**: no pen on it, few flowers, and
  `calmed` in `ground_cut.py` holds the joints between stones down.

## Greens

- **A tree is grown** (`plants/`): a trunk that leans and forks, limbs that
  reach for the parts of its crown, twigs, and sprays of single leaves that
  let the sun through. `species.py` holds each kind's habit, so a new kind is
  a row there. Never the same picture twice in one view.
- **On the Plaza, masses first, leaves second** (`plaza/crowns.py`): we look
  down on small trees, so each crown is three to six masses, lit on top and
  dark underneath, with a gap or two that shows a limb. At a phone's size, in
  one glance, it must say which tree it is and stand clear of the lawn. A bush
  is dark at its foot and light on top.
- **Crown and trunk are two pictures**, and the crown sways. They meet inside
  the leaves (`plaza/seam.py`): look at them in motion, never apart. A trunk's
  shape goes by its key alone, so every crown on it fits.
- **The lawn is as bright as the one before it** (mean luminance 145 of 255).
  Blades shade one another, so the palette's greens are paler than they look
  in the picture. Its dark patches stay soft: a deep one reads as the shadow
  of something that isn't there.
- **Far things pale with distance** (`fishing/air.py`, `DEPTHS`): the bank
  and its first trees keep their color, those behind lose a sixth, the last
  ones a third, the hills most.
- **The pond's clouds are fog** (`cloud_strip.py`, `fishing/clouds.py`): the
  story's soft clouds, a few great puffs on one level foot, their edges thin.
  They are a strip that drifts, by day and by night. What lies below its
  middle is behind the hills.

## Stone, houses, the track

- **Cobbles are laid big ones first**, smaller ones fitted between
  (`plaza/cobbles.py`), once for the whole map: any window shows the same
  stones. A few are missing along the edge, and grass comes up there.
- **A house is built from its key** (`plaza/house/`): its colors, its width,
  one window or two. Its windows and lantern stand where the game lights them
  (`meta` in the manifest).
- **Built things run clean**: straight, or one even curve. The brush doesn't
  wander and the pen presses evenly (`wander=0` and `air()` in `plaza/air.py`),
  planks, paint and concrete have no worn edges (`worn=0`), and grass is kept
  short and off every curb (`TRIMMED`, `wild` in `plaza/ground.py`): a ragged
  lawn makes a true curve look bent. Roof tiles, cobbles and field stones vary.
- **A lamp's glass is amber**, by day too, as it was. The light it throws is
  the game's, from dusk on.
- **Flowers are there to cheer**: big enough to read on a phone, lifted in the
  shade (`CHEER` in `plaza/bush.py`), none on a plant's lowest ends.

## The stage and the pitch

- **The stage is modeled where people are drawn on it** (`plaza/stage.py`):
  nobody rises on the map when they step up, so its top lies `HIGH` px up and
  as many px nearer to us. Its bulbs' cups sit at `STAGE_BULBS` and
  `WALK_BULBS`, where the game lights them at night.
- **The screen's frame is empty** (`plaza/rig.py`): color, words, scanlines
  and the blinking lamps are live. So are the scoreboard's words and numbers
  (`plaza/screens.py`), the strips' words and the goals.
- **Chalk goes on last** (`plaza/chalk.py`, from `ground_cut.py`), on the finished
  ground, so lines run crisp over blades. The turf's grain is eased there too:
  a ball and ten players have to be followed on it.
- `plaza/boxes.py` places built things by where they are _seen_ (`drawn`,
  `plate`), which is how the game gives their measures.

## Judge it

`scripts/plaza-look/corner.spec.ts` shows a place (`places.ts`: the corner by
the fountain, the houses over the track, the pitch, the stage, the pond, Volt
Boba, the south gate) with six champions walking, by day, at night, on Low and
with Reduce motion: `LOOK=corner`. It films it (`corner-clip`) and lays over it
what the game holds solid and where a tap acts (`corner-solid`).
`PERF_CROWD=24 LOOK=perf` measures a busy Plaza on a slowed CPU: compare two
runs from the same machine, never with a phone.

`scripts/plaza-look/stand_out.py` measures how far the ground's colors are
from the champion closest to them, for grass, path, square, track, pitch
and stage (the courts' measure): never lower than before. The pond has
`tests/visual/plaza-fight-contrast.spec.ts` for the fish and the line.

## What is painted on the ground to be read

Before a part of the ground replaces today's, lay the two side by side and
look for what players read there: lane numbers, the pads' arrows, the Photo
Spot's dashed ring (`plaza/marks.py`), and every still thing's shade
(`still_shades` in `ground_cut.py`, from the list in `plaza-still-shadows.ts`).
