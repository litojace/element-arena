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
- Time: a box seen the same way as in the frame before takes 1 to 5 ms
  (`props/box-picture.ts` keeps its picture). While its `view`, lid, board or plank
  changes, each frame takes 60 to 130 ms, close up up to 400: let the view change
  only when the box or the camera moves.
- The number is easy to read up to about 40 degrees of `turn`.
- A box that stands gets its shadow from the same view: pass `view` to
  `studio.boxShadow`.
- `plank: { side: "left", out }` drives one plank out, 0 to 1: a knock that somebody
  on that side feels. `side` is the board that springs out in episode 1.
- Whoever holds it: look at the hands again after giving a shot its view.

Which view each shot of episodes 1 to 3 should have: [shots.md](shots.md).

## Rules (the council's, and the lead's)

1. When the number matters, the front is in sight.
2. A knock moves only the plank on Mossloth's side. A view that shows a knock shows
   that plank, or neither side; never another plank moving.
3. Label, stamp, tag and number are on the front only. The other sides are bare wood
   and rope.
4. Within one shot the turn and the height stay, unless the box or the camera moves.
   Seen from low or from far, a small turn is enough.
5. A box that stands shares the eye line of what it stands on: `viewIn` with that
   set's own eye. A turned box has a corner nearer to us than its middle: on a narrow
   sill, set it a little further back.

6. A box that somebody **wears or holds** is never seen from more than about 14 degrees
   `above`, however high the camera: our figures are drawn level, and a box from
   higher up looks as if it slid off. `heldView(view)` sees to it. A box alone, or on
   the ground, takes the camera's full number.

## On a head

`worn_head.py` is Voltkit's head as a solid, read off its drawings (`worn.json`).
It says how far the head "from the side" is really turned: its near lens alone
says 44 degrees, the far one 29.5, the eye 57.5 and both ears 65.5; 58 is nearest
to them all. (The nose says nothing: how long the muzzle is, is not known.)

```bash
python scripts/series/box-3d/worn_head.py
npx tsx scripts/series/box-3d/draw-worn.mts <folder>
python scripts/series/box-3d/render_worn.py <folder>/cameras.json scripts/series/box-3d/worn-solid.json <folder> <an Anton font file>
```

What it shows (`../renders/box-on-head-true-turn.jpg`): the box covers the top of
the crown, and no part of the head covers its lower edge; that edge hangs out over
the forehead, so the shade under it is thin. The far ear is out of sight behind
the head. In our drawing the near ear is higher and further back than the solid's,
so that it still grows from behind the skull's line.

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
| `props/box-knocked-plank.ts`        | The one plank that a knock drives out               |
| `props/box-picture.ts`              | Keeps its picture while it is seen the same way     |
| `box_model.py`, `render_box.py`     | The box in Blender, and its corners                 |

## Again

After a change to the box or to `views.json` (a Python with `bpy` and Pillow, kept
outside the repo):

```bash
npx tsx scripts/series/box-3d/draw-views.mts <folder>
python scripts/series/box-3d/render_box.py <folder> <an Anton font file>
cp <folder>/blender-corners.json scripts/series/box-3d/
```
