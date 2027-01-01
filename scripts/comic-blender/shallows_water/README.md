# The breaker of chapter 2

Draws the great wave of `ch2.wreck/the-wave` by moments: it stands up, curls,
comes down, throws up its splash and runs off. How the game plays it:
[docs/story-scenery.md](../../../docs/story-scenery.md), "Water that moves".

| File                 | Its job                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `stage.py`           | where the wave stands, and the panel's camera                      |
| `section.py`         | the wave cut through, at seven ages                                |
| `breaker.py`         | the wave: its shape, colors, foam, and how it thins to a film      |
| `foam.py`            | the heaps of foam, and the water's colors                          |
| `thrown.py`          | water in the air: thrown once, then only falling                   |
| `splash.py`          | the sheets and drops thrown up where the lip lands                 |
| `ground.py`          | the water on the ground: the sheet, the wet sand, the line of foam |
| `water.py`           | the material                                                       |
| `drawings.py`        | **when each drawing is shown**, and which ones Low gets            |
| `render_drawings.py` | lights each drawing with the coast's sun (Cycles, on the CPU)      |
| `brush.py`           | paints over the light: flat tones, the pen's line                  |
| `sheet.py`           | packs them on one WebP sheet with its map (JSON)                   |
| `contact.py`         | all of a sheet's drawings side by side, as the game puts them      |

From `scripts/comic-blender`, with `W` a folder outside the repo:

```bash
python3 -m shallows_water.render_drawings $W            # all of them; --times=0,120 for some
python3 -m shallows_water.sheet $W                      # shallows-breaker.webp and .json
python3 -m shallows_water.sheet $W --low --scale .40 --ground-scale .42  # the one for Low graphics
python3 -m shallows_water.contact $W/all.jpg
```

One drawing takes 8 to 15 seconds on four cores; two runs side by side with
different `--times` finish sooner.
