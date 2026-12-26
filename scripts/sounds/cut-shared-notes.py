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
from sound_cut import SR, Cutter, fade, mix, speed

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# mm~: a short hum that lifts a little and comes back, by the voice of the
# Vale's Hum, run 2.2 times as fast so it is somebody very small.
save("story-mm", fade(speed(load("ghostly_humming.ogg", 1.1, 2.9), 2.2), 0.05, 0.22))



def straighten(y, hz):
    """A hummed note held at exactly `hz`: each moment run at its own speed."""
    hop = 512
    pitch, voiced, _ = librosa.pyin(y, fmin=90, fmax=500, sr=SR, hop_length=hop)
    known = np.flatnonzero(voiced)
    frames = np.arange(len(y)) / hop
    own = np.interp(frames, known, pitch[known])
    turns = np.cumsum(own) / hz
    return np.interp(np.arange(int(turns[-1])), turns, y)


# A Keeper's note, at DO (C5; the cue's semitones raise it): a bell, and the
# same voice holding the note an octave under it, in tune at last.
C4 = 261.63
BELL_HZ = 266.35  # ding.1.ogg's own note, measured (cut-story-sounds.py)
bell = speed(load("x-ding_-_starninjas/ding.1.ogg", 0.12, 2.8), 2 * C4 / BELL_HZ)
held = librosa.effects.time_stretch(load("ghostly_humming.ogg", 5.85, 7.03), rate=0.36)
voice = fade(straighten(held, C4), 0.25, 1.1)
save("story-keeper-note", mix((fade(bell, 0.0, 0.4), 0.0, 1.0), (voice, 0.03, 0.8)))
