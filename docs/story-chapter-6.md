# Story chapter 6: where to stand

Read this before you place anyone on a chapter 6 backdrop (CLAUDE.md,
"Comics: feet on one line, nobody inside a thing"). It is here and not in the
painters' own files because the painted pictures carry a hash of those: a
comment there would make good pictures look out of date.

All heights are percent up from the bottom of the panel, as `spot.bottom` is;
`x` is percent from the left at the widest phone shape. A figure's
`spot.bottom` is exactly its feet. A prop's is its picture's edge: the rocking
chair's rockers sit about 1.2 above it (at height 40).

## How the scenes are seen

The eye line is at 44 in every scene but the old ring's floor, which is seen
from higher up (72). The front row stands at 13 unless the table says
otherwise, champions 36 to 42 high. A second row is a plain step back: 6 or
7 higher, and smaller. Under an eye line of 44 a row at 20 is about
three quarters of the front row's size, at 25 about two thirds.

## Each backdrop

| Backdrop                       | Open floor       | What stands on it, and its foot                                                                                                                                                      |
| ------------------------------ | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `hearthhollow-kitchen`         | up to 21         | hearth slab x 17–41 at 25, counter x 42–70 at 22, wall 29                                                                                                                            |
| the square, by day and night   | up to 24         | woodpile x 8–15 at 23.5, candles x 70–74 at 21.5, lantern posts x 35 and 68 at 26.5, walls 26–28                                                                                     |
| the woodpile                   | up to 24, x < 38 | the pile x 40–76 at 17, chopping block x 82–88 at 14                                                                                                                                 |
| the chestnut grove             | up to 30         | near trunks x 13–23 and 80–92 at 22, rocks x 26–29 and 75–79 at 21                                                                                                                   |
| the waxed road                 | up to 20         | wax pool x 41–86 from 21 down to 8, candles x 22–28 and 91–98 at 17.5, cliff 25                                                                                                      |
| the old ring                   | up to 42         | posts x 25 and 75 at 33, candles x 12–15 and 86–88 at 36                                                                                                                             |
| the Terrace stair              | treads only      | ground up to 7.5; the first step's face is 8–14 and its tread 14–17 (x 18–82): a row stands at 15.3; higher treads 23–25, 31–33, 37–39, 43.5–45; brazier piers x 8–15 and 84–92 at 5 |
| `sandstorm-canyon`             | up to 26         | hoodoos x 19–28 and 72–79 at 25, x 80–83 at 23, cacti x 3 and 98 at 21                                                                                                               |
| `wish-wall`, every light       | up to 22         | candles x 3–9 at 15.5, x 76–78 at 20, x 93–100 at 15; the kiosk x 60–97 at 5.5                                                                                                       |
| `sky-terrace`, cold and alight | up to 28         | brazier piers x 23–27 and 73–77 at 15, x 50 at 23, x 14–18 and 81–86 at 29; candles x 4–6 and 93–96 at 25                                                                            |
| `sky-terrace-edge`             | up to 15         | parapet 16, candles x 11–15 at 13                                                                                                                                                    |
| `peaks-wide`                   | up to 10         | the first cliff and its posts at 10.5, candles x 19–21 and 81–84 at 5: one row, at 9                                                                                                 |

Nothing painted in front of the open floor may lie under a figure: the stair's
brazier piers, the woodpile's near logs (a picture of their own, over the legs)
and the kiosk are nearer than the row, so nobody's tail or paw crosses them.

A fire never burns straight behind a head: it reads as hair, on Cindrake most of
all. The Terrace alight leaves clear gaps at x 30–46 and 54–70, and right of 82;
the cold braziers at the back do the same as hats. In the square and at the
festival the hearth is at x 17–25: stand at 31 or more, or wholly in front of it.

A picture never ends at somebody's feet: leave at least 4 of floor under the
lowest foot at the camera's rest (a hovering Lumiwick's flame hangs 1 or 2 below
its `spot.bottom`), or cut clearly higher, at the waist or the chest.

A figure is measured in the last pose it holds, `at` seconds into the move (0.3
if the panel doesn't say). A victory can be in mid-jump then: give `at` a moment
when its feet are down, or it stands under its line when it lands.

To stand in front of a thing, stand lower than its foot. Between two phone
shapes the backdrop slides sideways against the figures, never up or down, so
check near a thing at 667x375, 852x393 and desktop.

## Light and shadows

- Outdoors, by day, at dusk and at night: the light is low in the west, on the
  left. Every painted shadow falls to the right, about a fifth of the thing's
  height past its foot, and lies along the ground.
- The canyon is the same, with the west wall's long shade over the left third.
- The Terrace alight has three fires as well (x 25, 50 and 75), and the
  festival has the hearth's glow (x 17–41). They light the floor; the painted
  shadows still fall right.
- The kitchen is lit by the window and the open door behind the counter's right:
  its shadows are soft and lie straight under things.

Lumiwick over ground that shows `floats` that far above it. No shadow is right
only here (`noShadow`):

- Lumiwick or Lumoth far off in the sky, over the roofs or over the wall, where
  the ground under them is out of sight;
- Granny Maple in the rocking chair, which has its own shadow;
- "you" in `only-for-you` and `where-you-started`, and Pyranda and Lumiwick in
  `argument`: the picture ends above the ground they are over.
