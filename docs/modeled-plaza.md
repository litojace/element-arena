# The Plaza, modeled in Blender

The Plaza's ground and what stands on it are being remade as pictures modeled
and lit in Blender, for 2.0. Only the pictures change: the map, what is solid,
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
python render_plaza.py $W ground --window 590,2130,610,1600 --samples 12
python paint_plaza.py $W ground
python cut.py $W $OUT ground ground <today's plaza-ground.webp>
python render_fishing.py $W && python paint_fishing.py $W
```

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
- **Shadows are neutral black at 0.28**, laid by `cut.py` under what stands
  still. Nothing that moves has one in the picture.
- **What lives stays live**: water, jets, bulbs, lamp light, flags, people,
  animals, the map on its board, every word.
- **The ground is calmer than the champions**: no pen on it, few flowers, and
  `calmed` in `cut.py` holds the joints between stones down.

## Greens

- **A crown is a few uneven masses round a heart** (`plaza/leaves.py`), not a
  ball of leaves: big light on top, shade between them, single leaves along
  the rim and in drifts. Its seed gives each tree a shape of its own. It fills
  its box down to the trunk: check that no sky shows between the two.
- **The lawn is as bright as the one before it** (mean luminance 145 of 255).
  Blades shade one another, so the palette's greens are paler than they look
  in the picture. Its dark patches stay soft: a deep one reads as the shadow
  of something that isn't there.
- **Far things pale with distance** (`fishing/air.py`, `DEPTHS`): the bank
  keeps its color, the trees behind lose a third, the hills most.

## Judge it

`scripts/plaza-look/corner.spec.ts` shows one corner with six champions
walking, by day, at night, on Low and with Reduce motion (`LOOK=corner`),
films it (`corner-clip`) and lays over it what the game holds solid and where
a tap acts (`solid`). `PERF_CROWD=24 LOOK=perf` measures a busy Plaza on a
slowed CPU: compare two runs from the same machine, never with a phone.

`scripts/plaza-look/stand_out.py` measures how far the ground's colors are
from the champion closest to them, for grass, path, square and track (the
courts' measure): never lower than before. The pond has
`tests/visual/plaza-fight-contrast.spec.ts` for the fish and the line.
