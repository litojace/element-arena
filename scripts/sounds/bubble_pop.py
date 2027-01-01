"""A speech bubble's pop: a recorded plop, a little brighter, with a round
bubble under it, made and not recorded: a tone that runs up from 640 to
1,150 Hz in 60 ms and is gone in 110, as a bubble's note does when it
closes. Needs numpy and scipy."""
import numpy as np
from scipy.signal import lfilter
from sound_cut import SR

# The recording's first samples, before which nothing is kept (s).
LEAD = 0.002


def brighter(y, hz, q, db):
    """A bell-shaped lift of `db` round `hz`."""
    a, w = 10 ** (db / 40), 2 * np.pi * hz / SR
    k, c = np.sin(w) / 2 / q, np.cos(w)
    top = np.array([1 + k * a, -2 * c, 1 - k * a])
    under = np.array([1 + k / a, -2 * c, 1 - k / a])
    return lfilter(top / under[0], under / under[0], y)


def bubble():
    """The round part: in over 4 ms, never a click."""
    t = np.arange(int(0.11 * SR)) / SR
    hz = 640 * (1150 / 640) ** np.minimum(1, t / 0.06)
    turn = 2 * np.pi * np.cumsum(hz) / SR
    tone = np.sin(turn) + 0.42 * np.sin(2 * turn) + 0.06 * np.sin(3 * turn)
    rings = np.exp(-np.maximum(0, t - 0.012) / 0.022)
    return tone * np.minimum(1, t / 0.004) * rings * np.minimum(1, (0.11 - t) / 0.02)


def bubble_pop(plop):
    lead = int(LEAD * SR)
    plop = brighter(plop, 2200, 0.9, 5)
    starts = int(np.argmax(np.abs(plop) > 0.1 * np.abs(plop).max()))
    plop, round_part = plop[max(0, starts - lead):], bubble()
    y = np.zeros(max(len(plop), lead + len(round_part)))
    y[:len(plop)] += 0.65 * plop / np.abs(plop).max()
    y[lead:lead + len(round_part)] += 0.5 * round_part / np.abs(round_part).max()
    return y
