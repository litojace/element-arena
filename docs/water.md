# The game's water

The owner, on the ripples of the Plaza's pond and of the fishing close-up
(27 Dec 2026): "chưa ổn lắm vì chỉ là những đường trắng di chuyển" (not
right: they are only white lines moving). They chose the look below from two,
and then: "chỗ nào có nước thì thay luôn nhỉ" (wherever there is water,
change it too). So water is made in one place, `apps/client/src/water/`, and
every scene with standing water uses it.

## The look

- **Form, not lines.** The swell has a lit face that shows the sky, a darker
  back, and soft ends that thin to nothing, in the water's own blues. White is
  only for a few slivers of the sun.
- **Alive, and calm.** Waves gather, travel a little and sink. Nothing slides
  in rows, and nothing pops: every piece fades in and out.
- **What stirs the water** (a fish, a bobber, a duck, reeds, a post) sends out
  rings of light and dark pairs. A swimmer leaves a wake with two arms.
- **What floats** rides the same swell (`swell()`).
- **Light:** a net of it on the bottom of the shallows by day; the moon's
  broken path by night.
- **Clear to play:** a bobber, a fish and a warning always stand out. The
  swell sinks round the bobber.

## Where things are

| File                         | Its job                                               |
| ---------------------------- | ----------------------------------------------------- |
| `water/sheets.ts`            | The painted pieces: what each is, its size and frames |
| `water/paint/`               | The painter. Only the script loads it                 |
| `water/water-pictures.ts`    | Loads the pieces, behind a loading screen             |
| `water/water-marks.ts`       | Draws a moment of a loop, rings, a wake, a sliver     |
| `water/water-layer.ts`       | Puts the water together, a stripe at a time           |
| `water/swell.ts`             | How high the water stands at a place and a moment     |
| `plaza/plaza-water.ts`       | The Plaza's pond, from above                          |
| `plaza/fight/fight-water.ts` | The pond from the jetty, packed flat far away         |

A new place with water writes a file like the last two: where its pieces go,
how large, how strong. It never draws a wave of its own. A new shape goes in
`sheets.ts` and `paint/pieces.ts`, for every place to use.

## Painted once

The game never paints the pieces. After changing the painter or a size, run

```bash
npx playwright test --config scripts/water-paint/paint.config.ts
```

and commit `water/painted/`. `tests/unit/water.test.ts` fails when the
pictures are older than the painter, and when a loop would not close.

## What it costs

Laying a large see-through picture over a scene is the dear part, not the
number of waves. So a scene's water goes on a layer:

- The still water and all that moves on it are put together as **one
  picture**, ten times a second (five on Low), and a frame lays that one
  picture instead of two.
- It is painted **a sixth at a time**, so no frame carries it all. The parts
  come due by the clock, not by the frame: a phone at 30 frames a second sees
  the same water.
- Each part has its own canvas: a browser copies a whole canvas when one just
  shown is painted on. Where the pixels are the screen's own (the close-up),
  they are also **opaque**: a plain copy.
- Rings, wakes and slivers are laid with plain smoothing. With "high", a
  browser makes smaller copies of a piece again at every new size.

Low has the swell, fewer rings and slivers and no light on the bottom. Reduce
motion runs the same water at a quarter of the pace.
