# Group 5: the eight Epic victories

"Before" is main, "after" is `claude/signature-effects`: the game's own code
running a real match on a phone's 844×390 screen, 30 frames a second, same
champion, court and camera on both sides. The small window in each half is the
same picture 2.4 times larger, following the winner. Light court: Frostbite
Lake, with Glacelle (pale). Dark court: Neon Rooftop, with Lumoth. One line per
idea: [IDEAS.md](IDEAS.md).

| Clip | In order |
| --- | --- |
| [1-before-after.mp4](1-before-after.mp4) (58 s) | Balloons, Clock Tower, Disco, Fireworks, Flower Shower, Level Up, Snow Globe, Trophy; each on the light court, then the dark court |
| [2-slowly.mp4](2-slowly.mp4) | the same eight, close and at a third of the speed, no sound |

| Still | What it shows |
| --- | --- |
| [stills.webp](stills.webp) | each at battle size and 3x |
| `strip-*.webp` | the "after" every 0.2 s |
| [endings-1.webp](endings-1.webp), [endings-2.webp](endings-2.webp) | the last 0.6 s of each, every 0.1 s, light court then dark |
| [two-at-once.webp](two-at-once.webp) | two players side by side with the same one |
| [phones.webp](phones.webp) | 667×375 and 852×393 with the whole HUD |
| [edge.webp](edge.webp) | right at the court's wall |

A victory has no sound of its own, before or after: the clip plays the match's
song, with the approved new sound set's renderer.

**Fixed on film** (code on `claude/signature-effects`, up to "Level Up: UP! and
its sparks fade in"):

- Disco's floor lay in front of the winner and hid their shadow. The winner now
  stands in its middle with a shadow, and the ball hangs at the right.
- Level Up's "UP!" switched on between two frames. It now fades in over four.

**Flashing, measured** (`tools/flash.py`): the quick changes of light are the winner
hopping (the same in the "before" films) and things moving past. No effect
blinks.

**Endings (22 Dec, 2:55 PM PT).** Disco's lights go out row by row from the
back, then the floor fades where it lies; it no longer shrinks to a tile. The
snow globe's foot and the two firework tubes sink into the floor whole instead
of being squashed or shrunk.

**Endings again (22 Dec, 5 PM PT; code 7958216b5).** Looked at frame by frame, more
were wrong than I had said. The balloons fade as they drift up instead of shrinking
to specks; the flowers and leaves fade at their size; the clock tower's rubble
fades; the trophy, LEVEL UP, the tubes and the globe's foot fade as the floor takes
their last edge. Both clips show these.
