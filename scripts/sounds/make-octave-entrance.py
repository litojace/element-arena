"""Make the Octave entrance's sound (skins/signature/octave.ts): a wooden note
for each stump the seed lands on, DO to TI on the Keepers' scale, and on the
eighth the story's high DO, the wood opening into the Keepers' bell as the
seed sprouts.

    python3 scripts/sounds/make-octave-entrance.py <out>

Nothing is downloaded: both bars are made (wooden_bar.py, struck_bar.py)."""
import sys

import numpy as np
from sound_cut import SR, Cutter, fade, mix
from struck_bar import C5, struck
from wooden_bar import wooden

# Semitones over DO (KEEPER_NOTES, apps/client/src/story/comic/cues/notes.ts).
SCALE = [0, 2, 4, 5, 7, 9, 11, 12]
# When the seed lands on the first, and from one to the next (octave.ts).
FIRST, STEP = 0.42, 0.115


def octave(first=FIRST, step=STEP):
    parts = []
    for i, above in enumerate(SCALE):
        hz = C5 * 2 ** (above / 12)
        # Each a little stronger than the last: it climbs.
        parts.append((wooden(hz, seed=i), first + i * step, 0.5 + 0.04 * i))
    top = C5 * 2
    parts.append((fade(struck(top, 1.7, seed=8), 0.0, 0.7), first + 7 * step, 0.5))
    # The octave under it, softly: home.
    parts.append((fade(struck(C5, 1.4, seed=9), 0.0, 0.7), first + 7 * step, 0.16))
    return mix(*parts)


if __name__ == "__main__":
    Cutter(".", sys.argv[1]).save("octave-entrance", octave())
