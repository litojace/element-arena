# The waves that know the song

Four low swells roll in on a beach, turn to foam and run up the sand, one on
each note of the song, the last one to the villagers' feet (the premiere's
second picture, `story/premiere/film.ts`). Drawn by moments and played as
chapter 2's great wave is: [docs/story-scenery.md](../../../docs/story-scenery.md),
"Water that moves".

| File        | Its job                                                                                 |
| ----------- | --------------------------------------------------------------------------------------- |
| `stage.py`  | the four: when each breaks, how wide and high, how far it runs; which moments are drawn |
| `wash.py`   | the water of one moment: swells, foam, the thin sheet, wet sand                         |
| `render.py` | lights each drawing with the beach's sun (Cycles, on the CPU)                           |
| `look.py`   | the drawings over the beach they belong to, side by side                                |
| `sheet.py`  | packs them on one WebP sheet with its map (JSON)                                        |

It borrows the breaker's brush, water and packing (`shallows_water`). The
beach is `shallows_song`'s. From `scripts/comic-blender`, with `W` a folder
outside the repo (about 5 minutes on four cores):

```bash
python3 -m song_wash.render $W --part 0/2 & python3 -m song_wash.render $W --part 1/2
python3 -m song_wash.look $W $W/some.jpg 600 1120 1440 1840
python3 -m song_wash.sheet $W                      # song-wash.webp and .json
python3 -m song_wash.sheet $W --low --scale .44    # the one for Low graphics
```

Its moments are the notes' (`WAVES_BREAK` in `backdrops/premiere-places.ts`,
held together by `tests/unit/story-premiere-film.test.ts`): change both.
