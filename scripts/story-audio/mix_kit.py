"""What every sample of the story's sound is mixed with: files read, loudness
measured as a phone gives it, the direction's levels and ducks, and a stage of
two layers, what lies under (music, places) and what sounds over it.
"""
import subprocess

import numpy as np
from scipy.signal import butter, sosfilt

import measure

RATE = 48000
PHONE = butter(2, [300, 9000], "bandpass", fs=RATE, output="sos")
#: Loudest 50 ms of each kind of sound as it leaves the game, phone range, dB
#: (docs/story-audio/direction.md, "The mix"); a place's median, and the music's
#: average power, which for a plucked tune says more than its median.
LEVEL = dict(plot=-34, note=-30, hit=-29, effect=-36, place=-42, calm=-40, trouble=-42)
#: What each does to the music and the place: dB down, seconds ahead, back.
DUCK = dict(plot=(24, 0.2, 1.5), note=(24, 0.2, 1.5), hit=(8, 0.05, 1.0), effect=(4, 0.06, 0.5))


def db(x):
    return 20 * np.log10(np.maximum(x, 1e-7))


def decoded(path, channels=2):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", str(channels), "-ar",
                          str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, channels).astype(float)


def sound(name):
    """Where the game keeps this recording."""
    return next(measure.ROOT.rglob(name))


def steps(x):
    """Loudness of each 50 ms, in a phone's range, dB."""
    y = sosfilt(PHONE, x.mean(1) if x.ndim > 1 else x)
    n = len(y) // 2400
    return db(np.sqrt((y[: n * 2400].reshape(n, 2400) ** 2).mean(1)))


def average(x):
    return float(db(np.sqrt((10 ** (steps(x) / 10)).mean())))


def facts(x, log=()):
    level = steps(x)
    return dict(phone_average=round(average(x), 1), phone_median=round(float(np.median(level)), 1),
                phone_loudest=round(float(level.max()), 1), peak=round(float(db(np.abs(x).max())), 1), log=log)


def shifted(x, semitones):
    """Higher and faster, or lower and slower, like a tape."""
    if not semitones:
        return x
    where = np.arange(0, len(x) - 1, 2 ** (semitones / 12))
    return np.stack([np.interp(where, np.arange(len(x)), c) for c in x.T], 1)


def run(x, seconds, rise, fall):
    """x from its start, looped if short, for `seconds`, then faded out."""
    n = int((seconds + fall) * RATE)
    x = np.resize(x, (n, 2)).copy()
    return x * np.interp(np.arange(n) / RATE, [0, rise, seconds, seconds + fall], [0, 1, 1, 0])[:, None]


class Mix:
    def __init__(self, seconds):
        self.n = int(seconds * RATE)
        self.under, self.over = np.zeros((self.n, 2)), np.zeros((self.n, 2))
        self.gain = np.ones(self.n)
        self.log = []

    def lay(self, x, at, layer):
        a = int(at * RATE)
        x = x[: max(0, self.n - a)]
        layer[a : a + len(x)] += x

    def duck(self, at, long, how):
        down, ahead, back = DUCK[how]
        low = 10 ** (-down / 20)
        t = np.arange(self.n) / RATE
        curve = np.interp(t, [at - ahead, at, at + long, at + long + back], [1, low, low, 1])
        self.gain = np.minimum(self.gain, curve)

    def say(self, at, what, name):
        self.log.append((round(at, 2), what, name))

    def sound(self):
        return self.under * self.gain[:, None] + self.over
