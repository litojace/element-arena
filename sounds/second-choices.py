"""Second choices for three of chapter 5's sounds, if the owner prefers them.

Not in the game: if one is chosen, its lines move into
scripts/sounds/cut-promenade-sounds.py (claude/story-chapter-5-sounds) and
its row in sounds/CREDITS.md changes. Every source is CC0:

- human_07.ogg (80-CC0-creature-sfx-2.zip), rubberduck,
  https://opengameart.org/content/80-cc0-creture-sfx-2
- glass_02.ogg (100-CC0-SFX_0.zip), rubberduck,
  https://opengameart.org/content/100-cc0-sfx
- cloth1.ogg (RPGsounds_Kenney.zip), Kenney,
  https://opengameart.org/content/50-rpg-sound-effects

    PYTHONPATH=<repo>/scripts/sounds python3 second-choices.py <downloads> <out>
"""
import sys

import librosa
import numpy as np

from sound_cut import Cutter, fade, highpass, lowpass, mix, shift

cut = Cutter(sys.argv[1], sys.argv[2])
load, save = cut.load, cut.save

# Sigh: a lower voice, slower, its highs taken off.
voice = librosa.effects.time_stretch(load("x-80-CC0-creature-sfx-2/human_07.ogg", 0.04, 0.72), rate=1 / 1.8)
save("story-sigh", fade(lowpass(voice, 4200), 0.12, 0.6))
# Squeak: a glass's ring without its strike, bent up and then back as a cloth
# rubs it.
ring = highpass(librosa.effects.time_stretch(load("x-100-CC0-SFX_0/glass_02.ogg", 0.05, 0.3), rate=0.8), 1200)


def even(y):
    """The same sound at one loudness: a ring dies away, a rub doesn't."""
    around = np.sqrt(np.convolve(y**2, np.hanning(1764) / 882, mode="same"))
    return (y / np.maximum(around, around.max() * 0.03) * 0.2).astype(np.float32)


def bent(y, start, end):
    """The same sound, its speed (and pitch) gliding from `start` to `end`."""
    rates = np.linspace(start, end, len(y))
    at = np.cumsum(rates)
    return np.interp(np.arange(0, at[-1]), at, y).astype(np.float32)


cloth = highpass(load("x-RPGsounds_Kenney/OGG/cloth1.ogg", 0.05, 0.4), 300)
up, back = fade(bent(even(ring), 0.95, 1.3), 0.06, 0.06), fade(bent(even(ring), 1.2, 0.95), 0.06, 0.08)
squeak = mix((up, 0.04, 0.7), (back, 0.26, 0.55), (cloth, 0.0, 0.5))
save("story-squeak", squeak)
# Polish: that squeak in two cloths' hands, out of time, then in time.
other = shift(squeak, 3)
save("story-polish", mix(*[(squeak, at, 0.9) for at in (0.0, 0.62, 1.22, 1.72)], *[(other, at, 0.7) for at in (0.3, 0.8, 1.22, 1.72)]))
