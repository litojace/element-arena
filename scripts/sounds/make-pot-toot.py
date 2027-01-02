"""The soup pot's toot (story/premiere/film.ts): one short note of steam
through a small round hole, as a tin whistle blown by a pot would sound.
Nothing recorded: made here, at C5, so that a cue's `semitones` put it on the
song's notes.

    python3 scripts/sounds/make-pot-toot.py <out>
"""
import sys

import numpy as np
from sound_cut import SR, Cutter, fade, highpass, lowpass

DO = 523.25
SECONDS = 0.42
rng = np.random.default_rng(5)
t = np.arange(int(SECONDS * SR)) / SR

# It scoops up to its note as the steam takes hold, and flutters a little.
bend = -1.6 * np.exp(-t / 0.028) + 0.12 * np.sin(2 * np.pi * 7 * t) - 0.5 * np.clip((t - 0.33) / 0.09, 0, 1) ** 2
turn = 2 * np.pi * np.cumsum(DO * 2 ** (bend / 12)) / SR
whistle = np.sin(turn) + 0.16 * np.sin(2 * turn) + 0.09 * np.sin(3 * turn)
puffs = 1 + 0.14 * np.sin(2 * np.pi * 21 * t + 1.5 * np.sin(2 * np.pi * 3 * t))
# The steam that blows it: a breath, most of it as it starts.
steam = lowpass(highpass(rng.standard_normal(len(t)), 900), 5200)
steam *= 0.10 + 0.5 * np.exp(-t / 0.045)
Cutter("", sys.argv[1]).save("story-pot-toot", fade(whistle * puffs, 0.03, 0.13) + fade(0.55 * steam, 0.006, 0.16))
