"""The films' music library (ElevenLabs, four themes already bought), cut for
the story's comics. The files stay on their own branch: LIBRARY is the folder
they were copied to (docs/series/music-library.md there measures them).
"""
import os
from pathlib import Path

from scipy.signal import butter, sosfilt

from mix_kit import RATE, average, decoded, shifted

#: Each theme: the stretch its level is measured on (s in its file), how loud
#: that plays (dB, phone range), and what sets it beside the story's own notes.
#: Dread keeps only its violins (its low pulse reads as knocking) and goes from
#: G minor up to A minor, whose notes are the story's seven.
THEMES = {
    "chase": dict(file="theme-chase.mp3", measured=(12.63, 25.26), level=-37),
    "everyday": dict(file="theme-everyday.mp3", measured=(16, 32), level=-38),
    "sneaking": dict(file="theme-sneaking.mp3", measured=(20.6, 40), level=-40),
    "dread": dict(file="theme-dread.mp3", measured=(33, 38.2), level=-39, semitones=2, above=450),
}


def theme(name):
    """The whole theme at its level, and how fast its file now runs."""
    t = THEMES[name]
    x = decoded(Path(os.environ["LIBRARY"]) / t["file"])
    if "above" in t:
        x = sosfilt(butter(4, t["above"], "highpass", fs=RATE, output="sos"), x, axis=0)
    a, b = (int(s * RATE) for s in t["measured"])
    x = x * 10 ** ((t["level"] - average(x[a:b])) / 20)
    semitones = t.get("semitones", 0)
    return shifted(x, semitones), 2 ** (semitones / 12)
