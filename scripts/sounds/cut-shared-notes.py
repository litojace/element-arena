"""Cut the two sounds every story chapter plays at a pitch of its own, from
CC0 files: the small hidden hum (mm~) and a Keeper's clean note (DO~ to TI~).

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-shared-notes.py <downloads> <out>
"""
import sys

import librosa
import numpy as np
from sound_cut import Cutter, fade, mix, speed, straighten, tuned
from struck_bar import C5, struck

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# mm~: a short hum that lifts a little and comes back, by the voice of the
# Vale's Hum, run 2.2 times as fast so it is somebody very small.
save("story-mm", fade(speed(load("ghostly_humming.ogg", 1.1, 2.9), 2.2), 0.05, 0.22))

# A Keeper's note, at DO (C5; the cue's semitones raise it): a struck bar,
# and the same voice holding the note an octave under it, in tune at last
# (the owner approved its sound, 22 Dec).
C4 = C5 / 2


def loudest(y):
    return y / np.abs(y).max()


held = librosa.effects.time_stretch(load("ghostly_humming.ogg", 5.85, 7.03), rate=0.36)
voice = loudest(tuned(straighten(held, C4), C4))
save(
    "story-keeper-note",
    mix(
        (fade(struck(C5), 0.0, 0.35), 0.0, 1.0),
        (fade(voice, 0.25, 1.1), 0.03, 0.45),
    ),
)
