"""Cut the premiere's recorded sounds (story/premiere/film.ts) from CC0 files.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder and run:

    python3 scripts/sounds/cut-premiere-sounds.py <downloads> <out>
"""
import sys

from sound_cut import Cutter, fade, far, lowpass, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# A bobwhite in the meadow, far off, once: "bob... WHITE". A little slower than
# it was, so lower (1.5 kHz, then up to 1.9), and nothing of it is shrill.
save("story-bobwhite", fade(far(lowpass(speed(load("quail.flac"), 0.88), 2600), 0.5, 0.45), 0.02, 0.35))
