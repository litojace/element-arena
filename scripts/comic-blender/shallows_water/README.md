# The moving waters of chapter 2

Draws water by moments: the great wave that breaks (`shallows-breaker`), a
wave that stands (`shallows-swell`), a splash (`shallows-fountain`) and the
tide over the town (`shallows-tide`). How the game plays them:
[docs/story-scenery.md](../../../docs/story-scenery.md), "Water that moves".

| File                 | Its job                                                            |
| -------------------- | ------------------------------------------------------------------ |
| `stage.py`           | where the wave stands, and the panel's camera                      |
| `section.py`         | the wave cut through, at seven ages                                |
| `swell.py`           | the wave that stands, in a loop: the breaker held as it curls      |
| `fountain.py`        | the splash somebody comes out of                                   |
| `tide.py`            | the long low wave behind the town, in a loop                       |
| `breaker.py`         | the wave: its shape, colors, foam, and how it thins to a film      |
| `foam.py`            | the heaps of foam, and the water's colors                          |
| `thrown.py`          | water in the air: thrown once, then only falling                   |
| `splash.py`          | the sheets and drops thrown up where the lip lands                 |
| `ground.py`          | the water on the ground: the sheet, the wet sand, the line of foam |
| `footing.py`         | the thin water a swell stands in, and the puddle a splash leaves   |
| `water.py`           | the material                                                       |
| `drawings.py`        | **when each drawing is shown**, and which ones Low gets            |
| `render_drawings.py` | lights each drawing with the coast's sun (Cycles, on the CPU)      |
| `brush.py`           | paints over the light: flat tones, the pen's line                  |
| `sheet.py`           | packs them on one WebP sheet with its map (JSON)                   |
| `contact.py`         | all of a sheet's drawings side by side, as the game puts them      |

From `scripts/comic-blender`, with `W` a folder outside the repo:

```bash
python3 -m shallows_water.render_drawings shallows-swell $W   # all of them; --times=0,100 for some
python3 -m shallows_water.sheet $W                            # its .webp and .json
python3 -m shallows_water.sheet $W --low                      # the one for Low graphics
python3 -m shallows_water.contact shallows-swell $W/all.jpg
python3 -m shallows_ice.model $W/ice && python3 ship.py $W/ice shallows_ice  # the swell, frozen
```

One drawing takes 3 to 15 seconds on four cores; two runs side by side with
different `--times` finish sooner.
