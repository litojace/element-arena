"""Cut the finale's sounds from a CC0 recording and a struck bar: the seven
notes the Keepers hold while Fawnfare waits (story-seven-held, a loop), each
of them alone as the Octave builds them up (story-held-do to -ti, loops),
Fawnfare trying each there (story-fawn-hum), and the eighth, the player's own
(story-eighth-note), with those seven still under it.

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
from struck_bar import C5, struck

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

C4 = 261.63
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
ONE_RATE = "48k"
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


def in_step(semitones, start, at, breath):
    """`start`, moved less than a cycle, so that a breath from there laid `at`
    seconds round the loop is in step with the others: their note's waves add
    up and never cancel."""
    hz = C4 * 2 ** (semitones / 12)
    turns = round(hz * PERIOD) / PERIOD  # a whole number of cycles a loop
    y = sung(semitones, breath, start)
    t = np.arange(len(y)) / SR
    has = np.angle(np.sum(y * np.hanning(len(y)) * np.exp(-2j * np.pi * turns * t)))
    wants = 2 * np.pi * turns * at
    return start + ((wants - has) / (2 * np.pi) % 1) / turns


def around(semitones, seed, steady=False):
    """One period of a note held for ever: breaths laid round a circle.
    `steady` is for a note heard alone: they lie in step, and are short
    enough that even the highest never runs out and turns back in one."""
    breath, breaths, later = (1.5, 8, 0.04) if steady else (BREATH, BREATHS, 0.23)
    n = int(PERIOD * SR)
    out = np.zeros(n)
    k = int(breath * SR)
    window = np.sin(np.linspace(0, np.pi, k, endpoint=False))
    for i in range(breaths):
        at = int(((i + seed / 7) / breaths) * n)
        start = (0.1 if steady else 0.2) + later * i
        if steady:
            start = in_step(semitones, start, at / SR, breath)
        y = sung(semitones, breath, start)[:k] * window
        out[(at + np.arange(k)) % n] += y
    return out / np.sqrt(np.mean(out**2))


def held(only=SEVEN, seconds=PERIOD + 2 * SPARE, steady=False):
    """Those of the seven, held `seconds` from the loop's own start."""
    n = int(seconds * SR)
    one = sum(around(s, i, steady) * level for i, (name, (s, level)) in enumerate(SEVEN.items()) if name in only)
    return np.resize(one, n)


chord = held()
save("story-seven-held", chord, bitrate=LONG_RATE)
# The same seven one by one, as the Octave sounds them. Each file is as loud
# as it can be, so each one's `gain` (story-finale.ts) is its share of the
# chord's: played together they are as loud as the chord, note for note.
# The low ones have their own octaves over them, quieter: a phone's speaker
# plays little under 300 Hz, and alone they would hardly be there.
OCTAVES = {FA: [(-7, 0.6), (5, 0.4)], DO: [(0, 0.55)], "SOL": [(7, 0.3)]}
for name in SEVEN:
    one = held((name,), steady=True)
    for semitones, level in OCTAVES.get(name, []):
        above = around(semitones, 3, steady=True) * level * SEVEN[name][1]
        one += np.resize(above, len(one))
    share = np.max(np.abs(one)) / np.max(np.abs(chord))
    save(f"story-held-{name.lower()}", one, bitrate=ONE_RATE)
    print(f"  gain: {share:.3f} of story-seven-held's")

# Fawnfare trying the Keeper's note: a short, soft hum, true at C5. How flat
# it hums is the game's (story/octave/octave-sounds.ts).
save("story-fawn-hum", fade(sung(12, 0.95, 0.3), 0.12, 0.45))

LONG = 7.0
SEVEN_UNDER = 0.27  # the seven, under the eighth: as loud as they hung
stay = [n for n in SEVEN if n not in (FA, TI)]


def loudest(y):
    return y / np.abs(y).max()


# The approved Keeper's note (a struck bar, the voice an octave under it at
# 0.45), an octave up: the high DO. The bar at C5 under it gives it the body
# of a last note, and the voice stays long after both.
eighth = mix(
    (fade(struck(2 * C5, 3.2), 0.0, 0.5), 0.0, 1.0),
    (fade(struck(C5, 3.2, seed=1), 0.0, 0.5), 0.0, 0.6),
    (fade(loudest(sung(12, 5.6, 0.2)), 0.06, 4.2), 0.03, 0.45),
)
save(
    "story-eighth-note",
    mix(
        (fade(held(stay, LONG), 0.35, 3.6), 0.0, SEVEN_UNDER),
        (fade(held((FA, TI), 1.4), 0.35, 1.0), 0.0, SEVEN_UNDER),
        (eighth, 0.0, 1.0),
    ),
    bitrate=LONG_RATE,
)
