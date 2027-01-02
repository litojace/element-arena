"""Cut the clean note in nobody's voice: the newcomer's SOL, on the finale's
last page (what a Keeper gives back is cut-last-note.py's).

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-shared-notes.py <downloads> <out>
"""
import sys

import librosa
import numpy as np
from sound_cut import Cutter, fade, mix, straighten, tuned
from struck_bar import C5, struck

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# The note, at DO (C5; the cue's semitones raise it): a struck bar,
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
