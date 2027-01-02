"""Make the Keepers' sounds: the clean note each gives back (story-gives-do to
-ti) and the player's own beside them, for the Plaza's fountain
(story-high-do), the seven notes the Keepers hold while Fawnfare
waits (story-seven-held, a loop), each of them alone as the Octave builds them
up (story-held-do to -ti, loops), and the eighth, the player's own
(story-eighth-note), with those seven still under it.

The seven are the scale laid out in fifths, FA DO SOL RE LA MI TI from the
bottom, each note a pure fifth over the one before: all seven at once with
no two of them a semitone apart. What it leaves open is DO at the top. When
DO sounds there, FA and TI, the two that lean on it, let go.

Each Keeper holds its note in a voice of its own (voices/keepers.py), and the
bell is the Keepers' struck bar: nothing is recorded, so nothing is read.

    python3 scripts/sounds/cut-last-note.py <out>
"""
import os
import sys

import numpy as np

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "voices"))
from keepers import PERIOD, PLAYER, keeper, round_
from loudness import heard
from sound_cut import PEAK, SR, Cutter, fade, mix
from struck_bar import C5, struck

save = Cutter("", sys.argv[1]).save

C4 = C5 / 2
DO, FA, TI = "do", "fa", "ti"
KEEPERS = ("do", "re", "mi", "fa", "sol", "la", "ti")
# How loud a Keeper's note was in the game, as `heard` counts it.
GIVEN = 4.31e-02
# Each held note: semitones from C4, and how loud it hangs in the chord (of
# the whole, as `heard` counts it: the top ones softer).
SEVEN = {
    FA: (-19, .595), DO: (-12, .641), "sol": (-5, .583), "re": (2, .754),
    "la": (9, .729), "mi": (16, .469), TI: (23, .435),
}
# What is kept of the loop before and after it, so an encoder's padding never
# lies between its loop points (story-finale.ts).
SPARE = 1.0
# Long, steady tones: they stay whole at a lower rate, under the 64 KB each
# sound keeps to (tests/unit/story-sounds.test.ts).
LONG_RATE, ONE_RATE = "56k", "48k"


def loudest(y):
    return y / np.abs(y).max()


def going_round(one, seconds):
    return np.resize(one, int(seconds * SR))


# The low ones have their own octaves over them, quieter: a phone's speaker
# plays little under 300 Hz, and alone they would hardly be there.
OCTAVES = {FA: [(2, 0.6), (4, 0.4)], DO: [(2, 0.55)], "sol": [(2, 0.3)]}


def whole(name, hz):
    return keeper(name, hz) + sum(share * keeper(name, hz * times) for times, share in OCTAVES.get(name, []))


held = {}
for name, (semitones, loud) in SEVEN.items():
    one = whole(name, C4 * 2 ** (semitones / 12))
    held[name] = one * loud / heard(one)
chord = sum(held.values())
top = np.abs(chord).max()
FILE = PERIOD + 2 * SPARE
save("story-seven-held", going_round(chord, FILE), bitrate=LONG_RATE)
# One by one. Each file is as loud as it can be, so its `gain`
# (story-finale.ts) is its share of the chord's: played together they are as
# loud as the chord, note for note.
for name, one in held.items():
    save(f"story-held-{name}", going_round(one, FILE), bitrate=ONE_RATE)
    print(f"  gain: {np.abs(one).max() / top:.3f} of story-seven-held's")

LONG = 7.0


def clean_note(hz, voice):
    """What each gives back: the struck bar at its note, and its own voice
    holding it, an octave under and in tune at last (the owner's "Nốt mới",
    1 Jan)."""
    sung = going_round(loudest(voice), 2.3)
    return mix((fade(struck(hz), 0.0, 0.35), 0.0, 1.0), (fade(sung, 0.25, 1.1), 0.03, 0.45))


for i, name in zip((0, 2, 4, 5, 7, 9, 11), KEEPERS):
    hz = C5 * 2 ** (i / 12)
    given = clean_note(hz, keeper(name, hz / 2))
    save(f"story-gives-{name}", given)
    print(f"  gain: {GIVEN / heard(given / np.abs(given).max() * PEAK):.4f}")
# The player's, DO an octave up, for the Plaza's fountain (the owner's "Dùng
# nốt mới", 2 Jan). Its gain (story-finale.ts) is set by a phone's speaker,
# level with TI's, its neighbor on the keys.
save("story-high-do", clean_note(2 * C5, round_(C5, **PLAYER)))

SEVEN_UNDER = 1.036  # the seven, under the eighth: as loud as they hung
# They come in this fast (s), under the strike: the held seven leave as fast
# (last-note.ts, HAND_OVER_SECONDS), since two of one steady note, laid over
# each other for longer, cancel wherever the press falls wrong.
SEVEN_IN = 0.08


def still(names, seconds):
    return going_round(sum(held[n] for n in names), seconds) / top


# The Keepers' struck bar an octave up: the high DO. The bar at C5 under it
# gives it the body of a last note, and the player's voice stays long after.
# Both turned over (the minus): DO is in the seven too, and the other way up
# they cancel it, and the chord dips where the bell dies away.
mine = loudest(going_round(round_(C5, **PLAYER), 5.6))
eighth = mix(
    (fade(struck(2 * C5, 3.2), 0.0, 0.5), 0.0, 1.0),
    (fade(struck(C5, 3.2, seed=1), 0.0, 0.5), 0.0, -0.6),
    (fade(mine, 0.06, 4.2), 0.03, -0.45),
)
save(
    "story-eighth-note",
    mix(
        (fade(still([n for n in SEVEN if n not in (FA, TI)], LONG), SEVEN_IN, 3.6), 0.0, SEVEN_UNDER),
        (fade(still([FA, TI], 1.4), SEVEN_IN, 1.0), 0.0, SEVEN_UNDER),
        (eighth, 0.0, 1.0),
    ),
    bitrate=LONG_RATE,
)
