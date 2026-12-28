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

| File                            | Its job                                               |
| ------------------------------- | ----------------------------------------------------- |
| `water/sheets.ts`               | The painted pieces: what each is, its size and frames |
| `water/paint/`                  | The painter. Only the script loads it                 |
| `water/water-pictures.ts`       | Loads the pieces, behind a loading screen             |
| `water/water-marks.ts`          | Draws a moment of a loop, rings, a wake, a sliver     |
| `water/melting-layer.ts`        | A loop's pictures, each melting into the next         |
| `water/water-layer.ts`          | Puts the water together, a stripe at a time           |
| `water/swell.ts`                | How high the water stands at a place and a moment     |
| `plaza/plaza-water.ts`          | The Plaza's pond, from above                          |
| `plaza/plaza-river.ts`          | The river, carried slowly east, and its lamps' light  |
| `plaza/plaza-fountain-basin.ts` | The fountain's basin and bowls, broken by the falls   |
| `plaza/fight/fight-water.ts`    | The pond from the jetty, packed flat far away         |
| `water/waves.ts`                | The swell's shape, for painters only                  |
| `lobby-dens/paint/beach.ts`     | The Beach Hut's sea, painted with the den             |
| `courts/pond-swell.ts`          | Lily Marsh's ponds, from the layout's own hazards     |
| `courts/swell-patch.ts`         | Paints one of a court's swells from the pieces        |
| `battle/court-water.ts`         | Shows a court's swells in the fight                   |

A new place with water writes a file like these: where its pieces go,
how large, how strong. It never draws a wave of its own. A new shape goes in
`sheets.ts` and `paint/pieces.ts`, for every place to use.

## Painted once

The game never paints the pieces. After changing the painter or a size, run

```bash
npx playwright test --config scripts/water-paint/paint.config.ts
```

and commit `water/painted/`. `tests/unit/water.test.ts` fails when the
pictures are older than the painter, and when a loop would not close.

## On a court

Only Lily Marsh's ponds move. Crystal Hollow's lake was tried and lies
still: within the cost below, its swells were too few to notice. A court's
water is quieter than any other: fighters, skills and warnings come first.

- **A few small pictures that rise and sink in turn**, each once every 12 s or
  more, over the painted water. They are painted behind the loading screen
  with the court (`court-paint/`, the job "water").
- **Under everything:** depth -9.9, just over the floor's -10, so every mark,
  warning and hazard is drawn on top.
- **The ponds come from the arena's list of hazards**, never from the court's
  id: a layout without ponds has no moving water.
- **A pond lies still while it warns and bursts** (`hushed`): those frames are
  the painted pond's, to the pixel. Its rim never moves: it is the hazard's
  edge.
- **High and Medium only.** On Low and with Reduce motion the court is as
  painted.
- **At most 0.3 ms a frame** with six fighters casting (drawn on the
  processor). The cost follows the pixels laid, about 0.01 ms for every
  thousand, so `tests/unit/court-water.test.ts` holds their number down.

## What it costs

Laying a large see-through picture over a scene is the dear part, not the
number of waves. So a scene's water goes on a layer:

- **From above (the Plaza): `melting-layer.ts`.** The swell is a loop of
  pictures melting into one another, so each is painted once, on the still
  water, a tenth at a time before its turn. A frame then puts two of them
  together on a small canvas, the next coming in over the last, and lays that
  once: the water moves a little in **every** frame.
  (Painted anew eight times a second instead, it stepped, and the lead saw
  it.) Rings travel, so they are drawn over it live.
- **From low down (the close-up): `water-layer.ts`.** Its bands each have a
  moment of their own, so the water is put together ten times a second (five
  on Low), a sixth at a time. The parts come due by the clock, not by the
  frame. Its pixels are the screen's own, so it is **opaque**, a plain copy,
  and each part has its own canvas: a browser copies a whole canvas when one
  just shown is painted on.
- A piece seen flat is painted tall and **shrunk by the painter**
  (`flatFace`): painted small, its crests came out hard and bright.
- Rings, wakes and slivers are laid with plain smoothing. With "high", a
  browser makes smaller copies of a piece again at every new size.

- **A long water (the river)** is one stretch laid end to end, 660 px, so its
  pictures are small. Two sizes of tile close on it (220 and 330), which
  keeps the repeat from showing. The current carries the stretches; nothing
  in them slides on its own.

The Beach Hut's sea is a picture in the Lobby, not a canvas. The den's script
paints four moments of the same swell seen toward the horizon (`waves.ts`),
and CSS melts one into the next (`.den-swell`): only opacity and a small
roll, on the compositor. Held still, the first moment stands alone.

Low has the swell, fewer rings and slivers and no light on the bottom. Reduce
motion runs the same water at a quarter of the pace (the fountain, whose jet
holds one moment then, stands still with it).
