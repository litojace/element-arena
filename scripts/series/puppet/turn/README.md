# A champion turned round, as a solid

A measure for a drawn turn, not a picture for a film: a plain solid of the
champion, one color a part, turned about its upright, with a table of where every
feature is at each angle, how wide it is seen and what hides it.

```bash
npx tsx scripts/series/puppet/turn/box-seen.mts <box.json> 0 15 30 32 45 60 75 90 105 120 135 148 150 165 180
<venv>/bin/python scripts/series/puppet/turn/turn_round.py voltkit --out <folder> --box <box.json>
```

Done so far, in `scripts/series/renders/turn/voltkit/`: a picture an angle,
`round.jpg` (all of them), `beside-the-game.jpg` (the solid against the game's own
three views), `turn.md` (the table) and `turn.json` (the same, and all other parts).
How to get Blender's module: `../README.md`.

## Angles

0° looks to the picture's left, 90° at us, 180° to its right. **The game's left
view is 32° and its right view 148°**: they are turned 58° from the front, not
90°. So a turn from the one drawing to the other goes through 116°.

The pictures are level and from far off, as the films draw every figure; only the
box is seen as the films see it (`props/box-view.ts`, from the road shot's eye).
2.5 pixels an art unit, the middle between the feet at 300, 550.

## Where the game's views do not agree on one solid

Measured in art units at 32°, the champion being 170 tall:

- **Lenses:** drawn looking at us in both views, and 8 to 11 nearer the back than
  the forehead they lie on would have them.
- **Ears:** drawn full face in both. As solids the far one is seen nearly edge on,
  and the near one stands 7 lower than drawn.
- **Right wing's tip:** 11 further out in the drawing; as a solid it would pass
  through the tail there.
- **Tail:** drawn to the picture's right in the left view and in the front one,
  mirrored in the right one. `trails` lets it swing: behind it at both ends, still
  on the right at 90°, over to the left between 90° and 148°. Its tip is 7 further
  out at 32° than drawn.
- **Mouth:** drawn on the near cheek, about 12 nearer the middle than on the solid.
- **Legs:** a stride in the side drawings, side by side here.

## The files

| File                         | Its job                                                              |
| ---------------------------- | -------------------------------------------------------------------- |
| `<who>.json`                 | The champion's form, in its drawing's own numbers                    |
| `form.py`                    | The solid from it, facing us, and the places the table tells         |
| `path.py`, `solids.py`       | A drawing's path as points; rounds, what lies on them, coins, sheets |
| `seen.py`                    | Turning, and what the picture shows and hides                        |
| `box-seen.mts`               | The film's box at each angle                                         |
| `turn_round.py`, `told.py`   | The pictures and the table                                           |
| `game-views.mts`, `sheet.py` | The game's own views, and the two sheets                             |
| `test_turn.py`               | The solid against numbers read off the game's left view              |

## Another champion

Write `<who>.json` from its front drawing (`creatureSvg(who, "down")`): `frames`
holds each part's scale and place in the drawing, `rounds` what is as wide as an
outline and as deep as `ahead` and `behind` say, `patches` what lies on a round,
`balls`, `bands` and `lenses` the rest. `ears`, `scarf`, `wings`, `tail`, `legs`,
`arms` and `belly` are left out where it has none. Lay it over the game's left view
at 32° (`game-views.mts`, `sheet.py`) and change the depths until it fits.
What is still to write for the next three: Pyranda's ears are pointed and stand up
(an outline in place of `half`), Mossloth's and Cindrake's own shapes.
