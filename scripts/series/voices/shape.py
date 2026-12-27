"""Makes an animal of a reading: its throat, its mouth, its air and its pace.

WORLD takes the reading apart into pitch, mouth and breath; each is changed
on its own and the three are put together again.
"""

import numpy as np
import pyworld
from scipy.signal import resample_poly

from kokoro import RATE

OUT_RATE = 48_000
_STEP = 0.005  # WORLD's frame, in seconds


def _curve(points, count: int) -> np.ndarray:
    """A line through [[0..1, value], …], read at `count` even places."""
    at, value = zip(*points)
    return np.interp(np.linspace(0, 1, count), at, value)


def shape(sound: np.ndarray, voice: dict, part: dict) -> np.ndarray:
    """One phrase in the character's voice, bent and stretched as `part` says."""
    x = sound.astype(np.float64)
    pitch, times = pyworld.harvest(x, RATE, f0_floor=50, f0_ceil=700)
    pitch = pyworld.stonemask(x, pitch, times, RATE)
    mouth = pyworld.cheaptrick(x, pitch, times, RATE)
    air = pyworld.d4c(x, pitch, times, RATE)

    # A smaller mouth rings higher: every resonance moves up together.
    bins = np.arange(mouth.shape[1])
    source = np.clip(bins / voice["mouth"], 0, len(bins) - 1)
    mouth = np.array([np.exp(np.interp(source, bins, np.log(m))) for m in mouth])
    air = np.array([np.interp(source, bins, a) for a in air])

    hz = bins / (len(bins) - 1) * RATE / 2
    # Breath comes in from the top, so the vowels under it stay clear.
    breath = voice.get("breath", 0) * np.clip((hz - 1200) / 3500, 0, 1)
    air = 1 - (1 - air) * (1 - breath)
    # Warmth: decibels moved from the top of the voice to its bottom.
    warmth = voice.get("warmth", 0) * np.interp(hz, [150, 900, 5000], [1, 0, -1])
    mouth = mouth * 10 ** (warmth / 10)

    frames = np.round(np.arange(0, len(pitch) - 1, 1 / part.get("stretch", 1)))
    frames = frames.astype(int)
    seconds = np.arange(len(frames)) * _STEP
    tremble = voice.get("tremble", {"hz": 0, "by": 0})
    semitones = (
        voice["pitch"]
        + _curve(part.get("bend", [[0, 0], [1, 0]]), len(frames))
        + tremble["by"] * np.sin(2 * np.pi * tremble["hz"] * seconds)
    )
    out = pyworld.synthesize(
        pitch[frames] * 2 ** (semitones / 12),
        mouth[frames].copy(order="C"),
        air[frames].copy(order="C"),
        RATE,
        _STEP * 1000,
    )
    return resample_poly(out, OUT_RATE // RATE, 1)


def breath_in(sound: np.ndarray, voice: dict, seconds: float) -> np.ndarray:
    """A small breath through the character's own open mouth: the loudest
    vowel of `sound`, with air alone behind it."""
    x = sound.astype(np.float64)
    pitch, times = pyworld.harvest(x, RATE, f0_floor=50, f0_ceil=700)
    mouth = pyworld.cheaptrick(x, pitch, times, RATE)
    vowel = mouth[np.argmax(mouth.sum(1) * (pitch > 0))]
    count = int(seconds / _STEP)
    air = pyworld.synthesize(
        np.zeros(count),
        np.tile(vowel, (count, 1)).copy(order="C"),
        np.ones((count, len(vowel))),
        RATE,
        _STEP * 1000,
    )
    air = air * np.sin(np.linspace(0, np.pi, len(air))) ** 1.5
    return resample_poly(air / np.abs(air).max(), OUT_RATE // RATE, 1)
