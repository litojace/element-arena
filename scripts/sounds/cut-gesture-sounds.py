"""Make the small cartoon sounds of the champions' gestures in the story's
comics (story/comic/acting/gesture-sounds.ts): a startle, a cheer, a shrug.
All are real instruments, plucked and struck: strings played with a finger, a
kalimba, a xylophone with soft mallets. Nothing in them is a throat.

Each family keeps its instrument and its shape and has a few takes, so a
gesture is known by its sound and never wears out. Every note is of C's five
notes (pentatonic), so a Keeper's note beside one is never sour.

Sources, authors and licenses: apps/client/src/sounds/CREDITS.md. Have the two
sample libraries named there side by side in one folder, as vcsl/ and
vsco-2-ce/, and run:

    python3 scripts/sounds/cut-gesture-sounds.py <folder> <out>"""
import sys

import numpy as np
from sound_cut import SR, Cutter, fade, highpass, lowpass

cut = Cutter(sys.argv[1], sys.argv[2])
# They hold nothing above 6 kHz to lose.
RATE = "64k"
# Soft and round: what bites lies above this (Hz).
ROUND = 2600

C4 = 261.63
# Semitones over C4.
C, D, E, G, A = 0, 2, 4, 7, 9


def note(semitones):
    return C4 * 2 ** (semitones / 12)


STRINGS = "vsco-2-ce/Strings"
CELLO = (f"{STRINGS}/Cello Section/pizzT/pizzT_{{}}_v1_RR{{}}.wav",
         {"C3": 262.5, "G3": 392.0, "A2": 220.5, "D2": 147.5, "F2": 174.3})
VIOLIN = (f"{STRINGS}/Solo Violin/Pizz/LLVln_Pizz_{{}}_p_RR{{}}.wav",
          {"C4": 261.0, "E4": 328.5, "G4": 391.5, "C5": 521.0})
KALIMBA = ("vcsl/Idiophones/Plucked Idiophones/Kalimba, Tanzania/MBira3_pluck_Main_{}_50_100_rr2.wav",
           {"C#3_k16": 270.6, "G3_k6": 397.3})
XYLOPHONE = ("vcsl/Idiophones/Struck Idiophones/Xylophone/Soft Mallets/Xylo_Soft_{}_pp_01_far.wav",
             {"G3": 393.8, "C4": 525.0, "G4": 787.5})


def played(instrument, semitones, seconds, take=1, bend=None):
    """One note, its peak at 1, dying away by `seconds`: the sample nearest in
    pitch, run a little faster or slower. `bend`: semitones it is pulled off
    its pitch at each moment (seconds in), as a finger pulls a string."""
    files, samples = instrument
    hz = note(semitones)
    name = min(samples, key=lambda n: abs(np.log2(samples[n] / hz)))
    y = cut.load(files.format(name, take)).astype(float)
    start = np.argmax(np.abs(y) > 0.08 * np.abs(y).max())
    y = y[max(0, start - int(0.002 * SR)):]
    t = np.arange(int(seconds * SR)) / SR
    pulled = bend(t) if bend else np.zeros(len(t))
    at = np.cumsum(hz / samples[name] * 2 ** (pulled / 12))
    y = np.interp(at, np.arange(len(y)), y, right=0.0)
    y = fade(y, 0.001, seconds * 0.5)
    return y / np.abs(y).max()


def together(*parts):
    """Notes laid in time: (seconds, samples, how loud)."""
    out = np.zeros(max(int(at * SR) + len(y) for at, y, _ in parts))
    for at, y, loud in parts:
        i = int(at * SR)
        out[i:i + len(y)] += loud * y
    return out


def save(name, y):
    cut.save(f"story-gesture-{name}", fade(lowpass(highpass(y, 110), ROUND), 0.001, 0.04), bitrate=RATE)


def eased(k):
    k = np.clip(k, 0, 1)
    return k * k * (3 - 2 * k)


def startle(low, high, take):
    """A grace note and a leap; the string it lands on quivers."""
    def quiver(t):
        return 1.1 * np.exp(-t / 0.09) * np.sin(2 * np.pi * 13 * t)
    return together((0, played(VIOLIN, low, 0.16, take), 0.55),
                    (0.075, played(VIOLIN, high, 0.36, take, quiver), 1.0))


def cheer(*notes):
    """Up three steps on a toy xylophone, the last the biggest."""
    return together(*((0.085 * i, played(XYLOPHONE, n, 0.34 if i == len(notes) - 1 else 0.2), 0.6 + 0.2 * i)
                      for i, n in enumerate(notes)))


def shrug(low, up, take):
    """One string pulled up with the shoulders and let down: dunno."""
    def shoulders(t):
        return up * (eased(t / 0.2) - 1.35 * eased((t - 0.24) / 0.2))
    return played(CELLO, low, 0.55, take, shoulders)


def point(low, take):
    """A short run up to where the paw stops."""
    def stretches(t):
        return 7 * eased(t / 0.2)
    return played(CELLO, low, 0.34, take, stretches)


def offer(first, second):
    """Two soft notes of a kalimba: for you."""
    return together((0, played(KALIMBA, first, 0.3), 0.7), (0.15, played(KALIMBA, second, 0.5), 1.0))


def proud(*chord, take=1):
    """A chord rolled upward, as a tiny fanfare's last one."""
    strings = [CELLO, CELLO, VIOLIN, VIOLIN]
    return together(*((0.038 * i, played(strings[i], n, 0.6, take), 0.6 + 0.12 * i) for i, n in enumerate(chord)))


def one(instrument, semitones, seconds, take=1):
    """A single short note, for a gesture that beats (a laugh, a wave)."""
    return played(instrument, semitones, seconds, take)


OCTAVE = 12
for i, (low, high) in enumerate([(G, C + OCTAVE), (E, A), (G, D + OCTAVE), (D, G)], 1):
    save(f"start-{i}", startle(low, high, 1 + i % 2))
for i, notes in enumerate([(C + OCTAVE, E + OCTAVE, G + OCTAVE), (G, C + OCTAVE, E + OCTAVE), (A, C + OCTAVE, G + OCTAVE)], 1):
    save(f"cheer-{i}", cheer(*notes))
for i, (low, up) in enumerate([(C, 5), (D, 4), (E, 4), (G - OCTAVE, 5)], 1):
    save(f"shrug-{i}", shrug(low, up, 1 + i % 2))
for i, low in enumerate([C, D, G - OCTAVE], 1):
    save(f"point-{i}", point(low, 1 + i % 2))
for i, (first, second) in enumerate([(C, G), (D, A), (G, C + OCTAVE)], 1):
    save(f"offer-{i}", offer(first, second))
for i, chord in enumerate([(C - OCTAVE, G - OCTAVE, E, C + OCTAVE), (G - OCTAVE, D, G, C + OCTAVE), (A - OCTAVE, E, A, C + OCTAVE)], 1):
    save(f"proud-{i}", proud(*chord, take=1 + i % 2))
for i in (1, 2):
    save(f"laugh-{i}", one(CELLO, G, 0.2, i))
save("wave-1", one(KALIMBA, G, 0.34))
