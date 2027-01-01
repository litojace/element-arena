# The wooden spoon from any side

`drawSpoon(c, view, holds?)` in `../props/spoon-in-view.ts` draws Cindrake's
spoon in cm (100 a champion's height), its grip at (0, 0).

| `view` | degrees                                                                  |
| ------ | ------------------------------------------------------------------------ |
| `turn` | of the whole picture, clockwise                                          |
| `roll` | about its handle: 0 its open side to us, 80 almost edge-on, 180 its back |
| `tip`  | its bowl toward us; below 0 away from us                                 |

`lyingView(down, 1 | -1)` in `../props/spoon-at-rest.ts` is the view of one at
rest, for a camera that looks `down` so many degrees; its grip is then `GRIP_HIGH`
cm over the table. `holds` is `scooped` (a thread of cream still hangs),
`whole`, `bitten` or `dab`; nothing is an empty one.

The light is above, a little to the left, whatever way the spoon turns. A lens
is not in it: the far end is as big as the near one.

- `../props/spoon-form.ts` its form, from `spoon-form.json` (Blender's too)
- `../props/spoon-view.ts` how it is held to the camera
- `../props/spoon-shapes.ts` what is seen of it, as flat shapes
- `../props/spoon-cream.ts` what lies in its bowl
- `../props/spoon-in-view.ts` paints them

`turns.json` are the turns looked at. `draw-turns.mts` puts them on one sheet
(`../renders/spoon/turns.jpg`). `../puppet/rest/spoon_views.py` asks Blender what
it sees at the empty ones, and `tests/unit/series-spoon-view.test.ts` holds our
drawing to that. The cream has no such test: it is only looked at.

After changing `../puppet/rest/spoon.json`, run `spoon_form.py`, `spoon_views.py`
and the test.
