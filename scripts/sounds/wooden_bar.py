"""A struck wooden bar, as a marimba's, in the small room of the Keepers'
bell (struck_bar.py): made and not recorded, so each note is exactly in tune.
The same seed gives the same samples. Needs numpy."""
import numpy as np
from sound_cut import SR
from struck_bar import room


def wooden(hz, seconds=0.7, seed=0):
    """A bar struck with a hard rubber mallet, its peak at 1. Wood swallows its
    overtones at once, so what is left is a short, round note."""
    rng = np.random.default_rng(seed)
    t = np.arange(int(seconds * SR)) / SR
    # (times the note, level, seconds to fall to a third)
    partials = [(1, 1.0, 0.13), (1.003, 0.25, 0.09), (3.93, 0.3, 0.03), (9.6, 0.12, 0.011)]
    y = sum(
        level * np.sin(2 * np.pi * hz * k * t) * np.exp(-t / fall)
        for k, level, fall in partials
        if hz * k < 15000
    )
    y *= 1 - np.exp(-t / 0.0008)
    # The knock of the wood itself: dull, lower than the note, gone in 15 ms.
    knock = np.convolve(rng.normal(size=len(t)), np.hanning(40) / 20, "same") * np.exp(-t / 0.007)
    y = room(y + 0.35 * knock, rng)
    return y / np.abs(y).max()
