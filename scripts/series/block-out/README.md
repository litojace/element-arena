# Block out a prop and a camera

The owner's rule (29 Dec): what has to be right in physics or in perspective, or is
seen from more than one side, is **measured in Blender before it is drawn**. Here a
scene is a short list of plain solids in a JSON file. Blender says where each corner
and shadow lands in the film's picture, what hides what, and gives a picture to lay
under the drawing. It draws nothing for the film: the drawing stays our 2D.

For a figure's limbs (what a paw reaches, what covers what) use
[the puppets](../puppet/README.md); for the box, [its own drawing](../box-3d/README.md).

## Run it

With the puppets' Python (`bpy` and `pillow`, about 1 GB, outside the repo):

```bash
<venv>/bin/python scripts/series/block-out/block_out.py scripts/series/block-out/scenes/ep1-lightning.json --out <folder>
<venv>/bin/python -m unittest discover -s scripts/series/block-out -p "test_*.py"
```

About 10 seconds a scene. `<name>.png` is the film's picture at half size: a green
ring is in sight, a red one is hidden. `<name>.json` has, for each corner, mark and
shadow, its spot in the `film`'s drawing units, its `pixel`, whether it is
`inPicture` and what it is `hiddenBy`.

## A scene

A spot is `[across, toward, up]`, as in `engine/perspective.ts`: across from the
eye's middle, toward us from the place's wall (below 0 is behind it), up from the
floor. Units are the place's own.

| Part                 | What it says                                                                                                                                 |
| -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `eye`                | The place's own, copied from its art file: `x`, `y`, `foot`, `far`. Or a free one: `at` a spot, looking `to` another, `far` its focal length |
| `camera`             | The shot's `{ x, y, zoom }`, as in its script                                                                                                |
| `light`              | `aside`: degrees round from straight behind the picture to our right (180 is behind us); `up`: degrees over the floor; `power`, `soft`       |
| `air`                | Light from everywhere, 0 to 1: little for a hard shadow                                                                                      |
| `things`             | Each a `shape` (`block`, `drum`, `ball` or `the box`), `at` its foot's middle, `size` across, back and up, `color`                           |
| `turn` `tilt` `roll` | Of a thing, in degrees about its middle: as the box turns and tilts; `roll` is clockwise as we see it                                        |
| `mirror`, `clear`    | Of a thing, 0 to 1: ice or still water; glass. What is clear hides nothing                                                                   |
| `marks`              | Named spots to ask about: an eye, a paw, a number                                                                                            |
| `corners`, `shadows` | Names of things whose eight corners, or the shadows of those, are told                                                                       |

Stairs are blocks, a ladder is drums and blocks, a wheelbarrow a tilted block and a
drum on its side. Measure only what the picture turns on.

## Without Blender

For a light far away, `a` aside and `e` up, a spot `u` over the floor throws its
shadow `u * cos(a) / tan(e)` toward us and `u * sin(a) / tan(e)` to the left. Put
that spot into the place's own `see()`.

## Measured

| Shot         | Scene                       | Answer                                                                                                                                                        |
| ------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ep 1, 0:29.8 | `scenes/ep1-lightning.json` | Flash 20° up, 8° right of the middle: the shadow is 2.7 times as long as the box is high, falls toward us and a little left, and ends at y 647 in the picture |
