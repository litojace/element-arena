# Courts modeled in Blender

A duel court can be a scene modeled and lit in Blender, painted over in the
game's look, and drawn by the game from pictures. Sandstorm Canyon is the
first (31 Dec 2026). What a match plays on doesn't change: the layout, the
cover's solid footprints, the camera and every rule come from
`packages/shared`, and the model is built from those numbers.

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

## The kit and a court's own folder

`scripts/court-blender/` is shared; `scripts/court-blender/<court_id>/` is one
court's own, so several courts can be made side by side without touching the
same files. A new option in the kit gets a default that leaves every other
court's pictures as they were.

| File             | Its one job                                                      |
| ---------------- | ---------------------------------------------------------------- |
| `make.mts`       | layout, renders, painting, cutting, the hash                     |
| `layout.ts`      | the court's numbers and each part's window, read from the game   |
| `inputs.ts`      | which scripts a court's pictures are made by, and their hash     |
| `game_view.py`   | the game's camera and sun: `place(x, y, up)` takes the game's px |
| `sand.py`        | ground as one sheet; wind ripples, cracked clay                  |
| `rock.py`        | banded stone: blocks, cliffs, arches                             |
| `light.py`       | how strong sun, sky and the painter's light are                  |
| `render.py`      | one part of one court                                            |
| `paint_court.py` | the painter's light, haze, the warm pen, brush and paper         |
| `cut.py`         | the painted parts into the game's pictures                       |
| `look/`          | the court in the real client: screenshots, textures, contrast    |

A court's folder holds `court.py` (`LIGHT`, `lie(x, y, layout, dressed)` for
the ground's height and color, `stand_round(layout, part)` for all that stands
round it, `cover(layout)`), `air.py` (`AIR`, `air(layer, img)`), and files of
its own things (`palette.py`, `plants.py`, `pueblo.py`).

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
| `-back`   | behind the back wall                               | 1.5             |
| `-front`  | below the front edge                               | 1.5             |
| `-around` | the wide surround                                  | 0.5             |
| `-cover`  | each piece of cover, with `-cover.json`            | 2               |

`apps/client/src/courts/modeled-court.ts` draws them into the canvases a
painted court uses, at the same sizes. So the textures a phone holds are the
same as before, the graphics levels work as before, and a fighter passes in
front of and behind each piece as before. The pictures load behind the loading
screen and are let go once drawn
([match-preload.md](match-preload.md), "The court is painted across frames").

## Rules for the model

- **Solid things fill their footprint.** A piece's foot runs along its
  rectangle's front edge, its top along the back one, and its sides reach both
  sides. Nothing else on the floor looks solid: only flat pebbles, tufts and
  marks, near the edges.
- **Calm where people fight.** Low, wide forms in the sand; the detail is in
  the walls, the cover and beyond. Measure it: `look/contrast.py`.
- **A hazard's ground shows where it is** and never looks like its warning.
- Shared stone, sand and light go in the kit; one court's things stay in its
  folder.
