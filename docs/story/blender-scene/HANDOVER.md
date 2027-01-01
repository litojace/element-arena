# How to renew a story backdrop in Blender

Learned on chapter 1, for whoever does the next place. The code is in
`scripts/comic-blender/`; what each option means is in the file it is read
from. How the pictures reach the game: [story-scenery.md](../../story-scenery.md),
"Modeled in Blender".

## 1. Setup from an empty container

Python 3.13, 4 cores, 15 GB, no GPU. About 5 minutes, most of it the download
(bpy is 430 MB).

```bash
python3 -m venv $S/ven      # $S: your scratch folder
$S/ven/bin/pip install bpy==5.3.1 numpy pillow scipy opencv-python-headless
```

Made with numpy 2.6.0, pillow 13.0.0, scipy 1.18.1, opencv 5.1.0. Take
`opencv-python-headless`, not `opencv-python`: the container has no screen.
Blender itself is not needed; `bpy` is the whole of it.

- **One render at a time** (`flock` on a file): a render takes all four cores
  and several GB, and two at once with a browser open ran out of memory.
- Queue the renders in one background script that logs what is done, so that
  a stopped container costs one picture. Push each finished picture.

## 2. One place from start to end

1. **Read today's backdrop** (`apps/client/src/story/comic/backdrops/`,
   `scenery/paint/`): every picture's name and size, which layers it stacks,
   the foot lines, what sways or flies over it. In the chapter's file read
   what the panels say of the place, and **what touches what**. Keep all of it.
2. **Make its folder** (below), rough shapes first.
3. **Look at the light** (about 1 minute):
   `render.py <work> <place> <layer> --scale 0.8 --samples 8 --quick`
4. **Look at a piece as it will be** (1 to 2 minutes):
   `render.py ... --scale 1.6 --samples 8 --window x0,x1,row0,row1`, then
   `paint_scene.py`. Use another work folder than the full pictures'.
5. **The full picture** (5 to 12 minutes a layer; grass is the slow part):
   `render.py <work> <place> mid --scale 1.6 --samples 16`
6. **Paint**: `paint_scene.py <work> <place> --layers far,mid` (under a minute).
7. **Ship to a folder of your own**: `ship.py <work> <place> <drafts>`. Names
   and sizes are today's, so the game's code needs no change.
8. **Look in the real panel**: `PAINTED=<drafts>` with `look/panel.spec.ts`,
   whose top says how. It hands the page the new pictures; the game's files
   stay as they are.
   `MOMENTS` takes many seconds of one comic in one play (1 to 2 minutes a
   comic and size). Put today's above the new one, at the same second.

### A place's folder

| File                    | What it holds                                                                                                                                        |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `views.py`              | `VIEWS`: the camera, nearly always `PanelCamera()`                                                                                                   |
| `far.py`, `mid.py`, ... | One a layer, with `build(camera, look_only)` that makes it and lights it                                                                             |
| `air.py`                | `AIR` a layer (haze, pen, warmth), `SKY`, `SETTLE`; if needed `SUN`, `SKIED`, `SKIES`, `BEHIND`, `CHANGED`, `PART`, `SHAFT` (read in paint_scene.py) |
| `pictures.py`           | `PICTURES`: name → (layer, size, quality); `SOFT` copies, `OPAQUE`, `CUT`, `SHADOW` (read in ship.py)                                                |

`trails_end/` is the full example with every layer, `gate/` one with moving
parts, `well/` one with its own camera.

9. **Into the game, once approved**: `ship.py <work> <place>`, take the place's
   painter out of `scenery/paint/` with what only it used, and run
   `scripts/story-windows/paint.py` if the chapter's card shows the place.

## 3. The numbers behind the look

- The frame is 3600 x 900 units, the horizon on row 504. `PanelCamera`: focal 2900, eye 0.65 high, a champion about 1 unit tall. Level ground on `row` lies
  `1885 / (row - 504)` away. The cast's feet are on rows 747 to 783.
- The Vale's sun (`model.sun`): from the upper left, a little from our side,
  energy 4.3, `#ffe6b8`; sky `#a9c4f0` at 0.60. Low sun, long soft shadows.
  Every loose thing of a place takes that place's sun.
- Pen (`Air.pen`): 0.85 near, about 0.6 far. Haze: at most 0.46 near, 0.78 far.
- Render 1.6 pixels a unit, 16 samples with the denoiser, shipped at 2880 x 720. More samples show no difference after painting.
- No gloss: roughness stays high but on water and glass.

### Shared files

| File                                     | Its job                                                     |
| ---------------------------------------- | ----------------------------------------------------------- |
| `trailkit.py`                            | Opens `scripts/trail-blender`; import it before kit, model  |
| `panel_camera.py`                        | The panel's camera, `spot(unit, away)`, `small` for far     |
| `standing.py`                            | Ground, grass, pebbles, things stood by where they show     |
| `meadow_ground.py`                       | The Vale's meadow: its heights, colours and grass           |
| `far_land.py`                            | Mesas, ranges, plain, Coliseum: a place gives its `Horizon` |
| `stonework.py`, `roofing.py`             | Cut-stone walls, arches, columns; tiled roofs               |
| `pit.py`, `world_noise.py`               | Holes with their bank; noise that belongs to the world      |
| `render.py`, `paint_scene.py`, `ship.py` | The three steps                                             |
| `stage_props/`                           | Things that stand by themselves, each in its window         |

`scripts/trail-blender/` is an unchanged copy: don't edit it. In the shared
files add an option with a default; a changed default changes pictures that
are already approved. What only one place needs stays in its folder.

## 4. What went wrong, and the check that finds it

| Fault                                                                                                          | Mend and check                                                                                                                                                   |
| -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Horns no longer touched the pillar they hold: the new one was thinner and stood 81 px to the right in its file | A prop must have its stone where today's has it. Compare the solid part's left and right edge in both files at the height that is touched                        |
| A flag or a head behind a caption                                                                              | The caption's row stays open sky. Judge at 667x375 in Spanish, the longest: a caption takes up to three quarters of the panel                                    |
| Feet on a wall, a step or grass blades                                                                         | Feet rows 747 to 783 stay open; `under_the_cast(unit, away)` tells where no flower may grow. Look at first and last camera place                                 |
| Somebody floats                                                                                                | Look for a contact shadow under every figure at 3x, above all where they lean on a thing or stand on a prop                                                      |
| A thing lit from another side than its place                                                                   | Give `model.sun` the place's own `way`                                                                                                                           |
| A cloud stuck to a mesa, crystals seen through an Echo                                                         | The panel lays clouds and see-through figures over the picture. Keep mountains low there and small bright things in the gaps                                     |
| Outlines left over where one layer hides behind another                                                        | `BEHIND` in air.py                                                                                                                                               |
| A changed state (a gate open, shutters closed) shifts by a pixel                                               | Same seed and camera, and `CHANGED`, which keeps only what differs. `kit.Shape(name, seed)` has one stream of chance: a stone added early changes all others     |
| A patch that doesn't fit the picture it is laid on                                                             | Paint it at the whole frame, then cut (`CUT`)                                                                                                                    |
| A cave wall like smeared clay                                                                                  | Rock needs beds, edges and joints of its own (`hollow/cave.py`)                                                                                                  |
| Water that looks like wax                                                                                      | Thin, see-through, a light edge, a splash where it lands                                                                                                         |
| Soft copies with a dark rim                                                                                    | `SOFT` blurs with the see-through part; never blur by hand                                                                                                       |
| A grainy line round a cloud of fog                                                                             | `SOFT_RIM = True` in the place's air.py: its thin edge takes the light of what is behind it. Off unless asked: dens, courts and the welcome deck share the brush |
| A part of a picture (`dry-lip`) left from an older render                                                      | Paint the parts too (`--layers dry,dry-lip`); `ship.py` says which are older than their render                                                                   |
| Feet shown that today's rim hides                                                                              | Whoever leans over a thing is hidden by it as far as today: compare the thing's upper edge, row by row                                                           |
| Something today's picture had is lost (bubbles in seawater)                                                    | List what today's shows before you start and tick it off at the end                                                                                              |

What sways, flies or glows live in today's backdrop stays a layer of its own.

## 5. Before a place is "ready"

- [ ] A today's above B new, in the real panel, at the same second.
- [ ] Every panel that uses it, at its first and last camera place.
- [ ] 844x390, 667x375, 852x393 and 1440x900; Spanish and Vietnamese at 667x375.
- [ ] At 3x: all feet and their shadows, what holds each thing up, each edge
      where a thing meets the ground, what the figures touch.
- [ ] Shadows fall one way. Nothing in front of figures or bubbles. The middle
      behind the figures is quiet.
- [ ] Houses and trees of a row don't cover each other. No words, no pointed
      teeth, no gloss.
- [ ] Names and sizes as today's; a whole frame weighs
      up to about 235 KB in chapter 1.
