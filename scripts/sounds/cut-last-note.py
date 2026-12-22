"""Cut the finale's two sounds from CC0 files: the seven notes the Keepers
hold while Fawnfare waits (story-seven-held, a loop), and the eighth, the
player's own (story-eighth-note), with those seven still under it.

The seven are the scale laid out in fifths, FA DO SOL RE LA MI TI from the
bottom, each note a pure fifth over the one before: all seven at once with
no two of them a semitone apart. What it leaves open is DO at the top. When
DO sounds there, FA and TI, the two that lean on it, let go.

Sources, authors and licences: apps/client/src/sounds/CREDITS.md. Download
those files (unchanged) into one folder, unpack each archive there into
x-<its name without the ending>, and run:

    python3 scripts/sounds/cut-last-note.py <downloads> <out>
"""
import sys

import librosa
import numpy as np
from sound_cut import SR, Cutter, fade, mix, speed, straighten, tuned

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

C4 = 261.63
BELL_HZ = 266.35  # ding.1.ogg's own note, measured (cut-story-sounds.py)
DO, FA, TI = "DO", "FA", "TI"
# Each held note: semitones from C4, and its level (the top ones softer).
SEVEN = {
    FA: (-19, 0.75), DO: (-12, 1.0), "SOL": (-5, 0.85), "RE": (2, 0.6),
    "LA": (9, 0.36), "MI": (16, 0.2), TI: (23, 0.12),
}
# The loop's length, and what is kept of it before and after, so an
# encoder's padding never lies between its loop points (story-finale.ts).
PERIOD, SPARE = 6.0, 1.0
# Both are long, steady tones: they stay whole at a lower rate, under the
# 64 KB each sound keeps to (tests/unit/story-sounds.test.ts).
LONG_RATE = "56k"
# One voice's breath in the loop, and how many cover a period, overlapped.
BREATH, BREATHS = 3.0, 4

# The Hum's own voice, held at exactly C4.
long = librosa.effects.time_stretch(load("ghostly_humming.ogg", 5.85, 7.03), rate=0.16)
voice = tuned(straighten(long, C4), C4)


def sung(semitones, seconds, start):
    """The voice on another note, `seconds` of it from `start` seconds in."""
    y = speed(voice, 2 ** (semitones / 12))
    whole = int((start + seconds) * SR)
    # A high note runs out sooner: there and back again, never a cut.
    while len(y) < whole:
        y = mix((fade(y, 0, 0.4), 0, 1), (fade(y[::-1], 0.4, 0), len(y) / SR - 0.4, 1))
    y = y[int(start * SR):whole]
    return y / np.sqrt(np.mean(y**2))


def around(semitones, seed):
    """One period of a note held for ever: breaths laid round a circle."""
    n = int(PERIOD * SR)
    out = np.zeros(n)
    k = int(BREATH * SR)
    window = np.sin(np.linspace(0, np.pi, k, endpoint=False))
    for i in range(BREATHS):
        at = int(((i + seed / 7) / BREATHS) * n)
        y = sung(semitones, BREATH, 0.2 + 0.23 * i)[:k] * window
        out[(at + np.arange(k)) % n] += y
    return out / np.sqrt(np.mean(out**2))


def held(only=SEVEN, seconds=PERIOD + 2 * SPARE):
    """Those of the seven, held `seconds` from the loop's own start."""
    n = int(seconds * SR)
    one = sum(around(s, i) * level for i, (name, (s, level)) in enumerate(SEVEN.items()) if name in only)
    return np.resize(one, n)


save("story-seven-held", held(), bitrate=LONG_RATE)

LONG = 7.0
stay = [n for n in SEVEN if n not in (FA, TI)]
bell = lambda octave: speed(load("x-ding_-_starninjas/ding.1.ogg", 0.12, 2.8), octave * C4 / BELL_HZ)
eighth = mix(
    (fade(bell(2), 0.0, 0.4), 0.0, 3.2),
    (fade(bell(4), 0.0, 0.3), 0.0, 1.5),
    (fade(sung(12, 5.6, 0.2), 0.06, 4.2), 0.0, 0.62),
)
save(
    "story-eighth-note",
    mix(
        (fade(held(stay, LONG), 0.35, 3.6), 0.0, 0.34),
        (fade(held((FA, TI), 1.4), 0.35, 1.0), 0.0, 0.34),
        (eighth, 0.0, 1.0),
    ),
    bitrate=LONG_RATE,
)
