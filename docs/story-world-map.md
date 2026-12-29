# The story's painted world

PLAY → Story opens on one painted world (owner, 29 Dec 2026: "thay vì chỉ là
nền màu xanh lá thì vẽ thành 1 cái map luôn thế giới luôn cho hoành tráng"),
an island in the sea seen from high up at a slant. They chose the sea over a
floating world: "t thấy bản có nước biển đẹp hơn". All of it is our own:
modelled and rendered by scripts, then painted over by one, no bought or
generated picture.

## What stands where

The road starts at the Plaza and passes every land in the story's order,
round the Spire (its seven-tier tower, the poster's own model), which has a
path of its own up to the gate. Each land is its chapter's place:

| Land           | What tells it apart                                          |
| -------------- | ------------------------------------------------------------ |
| 1 Vale         | the round stone ring, ochre cliffs, amber, tents, pines      |
| 2 Shallows     | the crab temple, houses on stilts, a wreck, the plank bridge |
| 3 Gardens      | the eared gate, pagodas, violet and ink trees, lanterns      |
| 4 Heights      | the moon on its bed of pillows, sleeping mushrooms           |
| 5 Promenade    | the prism palace under its rainbow, pale peaks               |
| 6 Peaks        | the wax volcano, candles, red rock, wax huts                 |
| 7 Coilworks    | the four coils and their arcs, the works, tin workshops      |
| 8 (the finale) | nothing but its mist until the story is won                  |

The Plaza is the game's Plaza, small: the fountain on its paving with the
colored points, lamps on their strings, the stage and its screen, the ball
pitch and the running track.

## What a player sees of a land

- **Closed:** its veil, the same land asleep under mist (never color alone:
  the medallion wears a lock too).
- **Open:** awake, in full color. Smoke rises over the Peaks and Coilworks
  only when they are.
- **The eighth:** thick mist while closed, thinner once open, gone when the
  story is won (`veiledLands`, world-painting.ts).

## On the screen

`apps/client/src/story/world/`:

- `world-pictures.ts`: the pictures and places (`painted/world.json`), and
  `loadWorldPictures`: the map waits for them, 2.5 s at most, so it never
  comes up in pieces. Two sizes, by `srcset`: 2,640 px wide for phones and a
  plain desktop, 3,960 px for a large sharp screen.
- `world-painting.ts`: the painting's markup, the pins' places and
  `repickWorld` (picking a region changes only the pins and the card).
- `world-life.ts`: what moves. Clouds drift over the sea and only their
  shadows over the land, so nothing hides a stop; light catches the water;
  smoke; the eighth's mist. Only transform and opacity. Reduce motion and
  Low graphics hold it all still, whole.

Styles: `themes/poster/story-world.css`. The part the stops share (the core,
20 × 16) is as large as the room beside the card; the picture runs past it
under the masthead and the card, and the sea goes on in its edge color.

`world-regions.ts` still holds the first map's places: the comic's night map
draws from them.

## Painting it again

`scripts/world-map-paint/`: `layout.py` (where everything is), `land.py` (the
ground), `kit.py` (materials, trees), `houses.py`, `props.py` (each land's
landmarks), `plaza.py`, `roots.py` (the eighth), `puffs.py` (mist), `scene.py` (the
render), `brush.py` and `paint.py` (pen, light, haze, waves, mist). One sun,
upper left. Python with `bpy` (Blender 5.3), numpy, scipy, opencv and pillow:

```bash
mkdir work && cd work
python <repo>/scripts/world-map-paint/scene.py 0.5 8    # a look, about 1 minute
python <repo>/scripts/world-map-paint/scene.py 1.5 20   # the real one, about 6
python <repo>/scripts/world-map-paint/paint.py          # writes painted/
cp painted/* <repo>/apps/client/src/story/world/painted/
npx prettier --write apps/client/src/story/world/painted/world.json
node scripts/world-map-paint/inputs.mjs                 # once you have looked
```

`tests/unit/world-map-paint.test.ts` fails when a script has changed since
its pictures were painted; `tests/visual/story-world.spec.ts` checks the
painting, `tests/visual/story-map.spec.ts` the screen around it.
