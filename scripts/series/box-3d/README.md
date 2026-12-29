# The box from any side

The box of "Do Not Open" is drawn in 2D by one function for every film
(`props/box-in-view.ts`, called by `studio.drawBox`). A true box in Blender is
the measure: every corner of the drawing is where Blender's camera sees it
(`tests/unit/series-box-view.test.ts` holds it to `blender-corners.json`).

![Blender beside our drawing, and three shots](../renders/box-from-every-side.jpg)

## In a film

A box's pose takes a `view`. Without one it is the front, as in the first cuts.

```ts
boxAt: (t) => ({
  ...pose,
  view: viewIn({ eye: EYE, box: { x, y, size } }, -16),
});
```

`viewIn` (`props/box-view.ts`) works out how high and how far the set's own eye
is from the box. Its second number is how the box itself is turned. Or say any of
the four yourself:

| Number  | What it is                                                              | The front |
| ------- | ----------------------------------------------------------------------- | --------- |
| `turn`  | About its upright middle: over 0 its right side shows, below 0 its left | 0         |
| `tilt`  | Over 0 its lid tips toward us, below 0 its underside                    | 0         |
| `above` | How high the camera is over its middle, in degrees; below 0 is under it | 9.2       |
| `far`   | How far the camera is, in the box's units (it is 100 wide)              | 593       |

- `tip` and `turn` of the pose, in radians, still turn the whole picture.
- A turned box takes longer to draw: about 50 to 80 ms a frame close up, the front 10.
- The number is easy to read up to about 40 degrees of `turn`.
- A box that stands gets its shadow from the same view: pass `view` to
  `studio.boxShadow`.
- Whoever holds it: look at the hands again after giving a shot its view.

Which view each shot of episodes 1 to 3 should have: [shots.md](shots.md).

## Which file does what

| File                                | Its job                                             |
| ----------------------------------- | --------------------------------------------------- |
| `props/box-size.ts`                 | How large it and its ropes are                      |
| `props/box-view.ts`                 | The camera: where a spot of it lands (numbers only) |
| `props/box-panels.ts`               | Where each side is                                  |
| `props/box-wood.ts`, `props/box.ts` | Each side's flat picture; the label, tag and number |
| `props/box-in-view.ts`              | Puts it together: what is seen, in which order      |
| `props/box-rope.ts`, `box-light.ts` | The ropes and bows; how light each side is          |
| `props/box-side-board.ts`           | The board that springs out at its right             |
| `box_model.py`, `render_box.py`     | The box in Blender, and its corners                 |

## Again

After a change to the box or to `views.json` (a Python with `bpy` and Pillow, kept
outside the repo):

```bash
npx tsx scripts/series/box-3d/draw-views.mts <folder>
python scripts/series/box-3d/render_box.py <folder> <an Anton font file>
cp <folder>/blender-corners.json scripts/series/box-3d/
```
