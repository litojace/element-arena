"""Make the story's small voices: Fawnfare, the Sproutlings, and every other
mouth that hums, yawns, gasps or mumbles (voices/). Two recordings are read,
a cat's small mew for Fawnfare's throat and a bell for the twins' note; the
rest is made here.

Sources, authors and licenses: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-story-voices.py <downloads> <out>

It prints the gain that keeps each as loud as what it took the place of."""
import os
import sys

import numpy as np

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "voices"))
import fawnfare
import mouths
import song
from loudness import heard
from sound_cut import PEAK, SR, Cutter, fade, highpass

cut = Cutter(sys.argv[1], sys.argv[2])
# They hold nothing above 9 kHz to lose.
RATE = "64k"
# How loud each was in the game, as `heard` counts it.
SMALL_HUM, FAWN_HUM, ANSWER, ANSWER_FAR = 5.04e-03, 2.04e-02, 1.73e-02, 5.68e-03
BLEAT, SOUR = 9.65e-03, 8.70e-03


def save(name, y, loud, ends=(.006, .03)):
    y = fade(y, *ends)
    cut.save(name, y, bitrate=RATE)
    print(f"  gain: {loud / heard(y / np.abs(y).max() * PEAK):.4f}")


said = dict(fawnfare.performances(f"{cut.downloads}/cat_mewpurr.wav"))
answer = said.pop("answers")
save("story-answer", answer, ANSWER)
# Its end, arriving thin and far, over the Ring.
save("story-answer-far", highpass(answer[-int(.9 * SR):], 700), ANSWER_FAR, (.1, .5))
for name, y in said.items():
    save(f"story-fawn-{name}", y, FAWN_HUM if name.startswith(("tries", "sits")) else SMALL_HUM)

for i, (seed, lift) in enumerate([(2, .25), (7, -.15), (11, .05)], 1):
    save(f"story-sprout-{i}", mouths.sprout(seed, lift), SMALL_HUM)
bell = cut.load("x-ding_-_starninjas/ding.1.ogg", .12, 2.8).astype(float)
for name, y, loud in (
    ("story-yawn", mouths.yawn(2.45, 14), 1.81e-02),
    ("story-yawn-near", mouths.yawn(1.5, 15), 1.81e-02),
    ("story-small-yawn", mouths.small_yawn(), 1.12e-02),
    ("story-gasp", mouths.held_breath(), 8.20e-03),
    ("story-crowd-gasp", mouths.crowd_gasp(), 2.38e-02),
    ("story-muffled", mouths.muffled(), 4.91e-03),
    ("story-two-throats", mouths.two_throats(bell), 4.15e-02),
    ("story-hum", mouths.hum(), 8.64e-03),
    ("story-sour", mouths.sour(), SOUR),
):
    save(name, y, loud)

# The premiere's (voices/song.py).
for name, y in song.performances().items():
    save(f"story-{name}", y, {"song-sheep": BLEAT, "song-wrong": SOUR}.get(name, SMALL_HUM))
