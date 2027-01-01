# Figures on the ground

Owner, 31 Dec 2026: "tránh vẽ đuôi thấp hơn chân mặc dù đang đứng trên đất"
(don't draw a tail lower than the feet of someone standing on the ground). The
ground is seen a little from above, so what is further back stands a little
higher in the picture. These rules hold for champions, bosses, pets and the
story's friends, in fights, the Lobby, the Plaza, results and comics.

## Tails

- A tail on the floor comes down to it and rests there: its lowest dark line on
  the floor, never under the near sole, never a little over the floor.
- From the side its line lies between the two soles. It grows from the middle
  of the body, so from near to far: near leg, tail, far leg.
- At rest it is a curve and stays a little alive; its root stays in the body.
- A tail that is held up (Shadopus, Astrabun, Halcyra) may be anywhere over the
  floor, never under it.

## Feet and seat

- From the side the far sole ends a little higher than the near one.
- Breath moves the chest, the shoulders and the head. Feet, and the seat of
  one who sits, stay where they are.
- Whoever sits rests on the ground with seat, feet and tail alike.
- Of two things on one ground, the one that stands lower in the picture is in
  front.

## Shadows

- Each sole, seat and tail that touches the ground has its shadow right under
  it, and it lies on the ground, not on what stands there.
- It fades as the foot lifts and comes back as it lands, over several frames.
  It never switches on or off.

## Joins, ends and fire

- A limb, ear, horn or tail turns about its root, and the root stays inside the
  body at the largest turn too.
- No cut corner, nib or gap at the end of a tail, ear or flame while it rests.
- A flame stands on the very end of what burns and rises; going somewhere, it
  leans back.
- Nothing is there for only a few frames.

## Who is not held to it

Whoever floats (Auralynx, Lumoth, Mystowl, Duskveil, Glacelle), swims, hangs,
jumps or has fallen over. They come under it again as they land.

## Where it is

| File                                       | Its job                                                                    |
| ------------------------------------------ | -------------------------------------------------------------------------- |
| `animation/on-ground.ts`                   | How high the far sole and a tail lie, and turning a tail down to the floor |
| `animation/tail-undersides.data.ts`        | The underside of each tail, measured from the painted art                  |
| `animation/rig.ts`                         | Does it last, after everything else that moved the body                    |
| `creature-profile.ts` (`profilePartOrder`) | Near leg, tail, far leg                                                    |
| `scripts/ground-line/`                     | Measures tails and soles, of champions and pets, and takes stills          |
| `tests/unit/on-ground.test.ts`             | Holds every tail against its soles, standing and walking, every way        |

After changing a tail's drawing, run `scripts/ground-line` (`-g undersides`) and
commit the data with it.

## Looking at it

Draw a level line under the near sole at 3x or more, from the side, front and
back, standing and at six moments of a step. Look at the tail's line, both
soles, the tail's root and each shadow.
