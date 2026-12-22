# The story's finale, "The Eighth Note": how it is built

The design is `docs/story/finale.md` on the branch `claude/story-design`.
This page holds what the build measured and decided. Story mode is off for
players (`STORY_MODE_ON`, `STORY_ENABLED`) and the finale is unreleased.

## The Octave: seven Keepers in one room

The risk the design named first: seven raids' art held at once on an older
phone. Measured with `scripts/story/octave-measure/` (22 Dec 2026) in the
cloud container's Chromium with a software renderer. "4×" is Chromium's CPU
throttle. Nothing here was measured on a real phone.

**Memory.** Each Keeper draws from one atlas (Tidelotl from two), phase 1:

| Keeper      | Atlas               | MB of pixels |
| ----------- | ------------------- | -----------: |
| Cragmuff    | 2048×688            |          5.4 |
| Tidelotl    | 2048×457 + 2048×487 |          7.4 |
| Inkpurr     | 2048×766            |          6.0 |
| Snoozaku    | 2048×885            |          6.9 |
| Prismell    | 2048×643            |          5.0 |
| Lumiwick    | 2048×693            |          5.4 |
| Storm Twins | 1024×503            |          2.0 |
| **Seven**   |                     |     **38.0** |

A Cragmuff raid today holds 41.8 MB of textures (its floor is 22 of them).
Adding the other six Keepers to that fight, with Prismell's mirrors (4.8 MB,
which the Octave doesn't need), brought it to 79.3 MB, and Chromium's own
memory dump grew by 42 MB in the page and 27 MB in the GPU process (one run,
a few MB of noise; an atlas is held twice, as a canvas and as a texture).

**Painting them** is the real cost: the first frame of each, which paints
its atlas, took 2.2 s for all seven here and 10.2 s at 4×.

**A frame** (our own code, 4×, median of 120 frames): 0.2 to 1.5 ms for one
Keeper, 5.5 ms for all seven. Their pieces cover a third of a court view
together (shadows and auras not counted).

**What the Octave does with that.** All seven are in the room, and nothing
is loaded in the fight:

- The seven atlases are baked by a script and shipped as pictures, as the
  dens are, with a hash test that fails when a Keeper's art has changed.
  Tried at WebP quality 0.92: 2.6 MB for the eight files, decoded in 0.3 s
  at 4× instead of painted in 10.2 s. Only the Octave and the finale's comic
  would read them; the raids keep painting theirs.
- The Keeper whose note it is moves. The other six stand still, dimmed, as
  one picture each, and fade between the two.

Not decided by this: whether the baked pictures look the same as the painted
atlases when enlarged (WebP is lossy), and how a real older phone takes it
(`?perf=1`).
