"""A struck metal bar, as a vibraphone's: the bell of the Keepers' notes, made
and not recorded (owner approved its sound, 22 Dec).

Its overtones sit at 4 and 10 times the note (how such bars are tuned), each
dying faster than the one below, a second bar a hair off so it shimmers, a
soft mallet's tap at the start and a small room round it. The same seed gives
the same samples. Needs numpy."""
import numpy as np
from sound_cut import SR

C5 = 440 * 2 ** (3 / 12)


def bar(hz, rng, seconds=2.2):
    t = np.arange(int(seconds * SR)) / SR
    # (times the note, level, seconds to fall to a third)
    partials = [(1, 1.0, 0.62), (1.0016, 0.35, 0.7), (3.99, 0.2, 0.2), (9.9, 0.05, 0.06)]
    y = sum(
        level * np.sin(2 * np.pi * hz * k * t + rng.uniform(0, 0.4)) * np.exp(-t / fall)
        for k, level, fall in partials
        if hz * k < 15000
    )
    y *= 1 - np.exp(-t / 0.0025)  # A soft mallet: no click.
    tap = rng.normal(size=len(t)) * np.exp(-t / 0.006)
    tap = np.convolve(tap, np.hanning(24) / 12, "same")
    return y + 0.05 * tap


def room(y, rng):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    echo = np.convolve(rng.normal(size=n), np.hanning(16) / 8, "same") * np.exp(-t / 0.22)
    echo[: int(0.012 * SR)] = 0
    echo /= np.sqrt(np.sum(echo**2))
    size = len(y) + n
    wet = np.fft.irfft(np.fft.rfft(y, size) * np.fft.rfft(echo, size), size)[: len(y)]
    return y + 0.16 * wet


def struck(hz, seconds=2.2, seed=0):
    """A bar struck in its small room, its peak at 1."""
    rng = np.random.default_rng(seed)
    y = room(bar(hz, rng, seconds), rng)
    return y / np.abs(y).max()
