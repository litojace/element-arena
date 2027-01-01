"""Cut the premiere's recorded sounds (story/premiere/film.ts) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder and run:

    python3 scripts/sounds/cut-premiere-sounds.py <downloads> <out>
"""
import os
import sys

from sound_cut import SR, Cutter, decoded, fade, far, lowpass, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# A bobwhite in the meadow, far off, once: "bob... WHITE". A little slower than
# it was, so lower (1.5 kHz, then up to 1.9), and nothing of it is shrill.
save("story-bobwhite", fade(far(lowpass(speed(load("quail.flac"), 0.88), 2600), 0.5, 0.45), 0.02, 0.35))

# The meadow's own leaves, one stir of them: the last in its bed (its bed comes
# and goes as it likes, and the film needs this one in its second). Its top is off, so it is air more than rustle.
BED = os.path.join(os.path.dirname(__file__), "../../apps/client/src/sounds/story-bed-leaves.m4a")
stir = decoded(BED)[int(23.9 * SR):int(27.2 * SR)]
save("story-leaves-pass", fade(lowpass(stir, 4500), 0.5, 0.6))
