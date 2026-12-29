"""Makes a take shorter without reading it again."""

import subprocess

import numpy as np

from sound import RATE

_STEP = RATE // 100
#: Quieter than this share of the loudest moment is a rest.
_QUIET = 0.03


def shorter_rests(sound: np.ndarray, longest: float) -> np.ndarray:
    """No rest over `longest` seconds: each loses its middle, joined softly."""
    count = len(sound) // _STEP
    level = np.sqrt((sound[: count * _STEP].reshape(count, _STEP) ** 2).mean(1))
    edges = np.flatnonzero(np.diff(np.r_[0, level < _QUIET * level.max(), 0]))
    keep, at = [], 0
    fade = np.linspace(0, 1, _STEP)
    for start, end in zip(edges[::2] * _STEP, edges[1::2] * _STEP):
        spare = end - start - round(longest * RATE)
        if spare <= 0 or start == 0 or end >= count * _STEP:
            continue
        cut = (start + end - spare) // 2
        piece = sound[at:cut].copy()
        joined = sound[cut : cut + _STEP] * (1 - fade) + sound[cut + spare :][:_STEP] * fade
        keep += [piece, joined]
        at = cut + spare + _STEP
    return np.concatenate([*keep, sound[at:]])


def quicker(sound: np.ndarray, speed: float) -> np.ndarray:
    """The whole take at `speed`, at the same pitch."""
    raw = ["-f", "f32le", "-ar", str(RATE), "-ac", "1"]
    made = subprocess.run(
        ["ffmpeg", "-v", "error", *raw, "-i", "-", "-af", f"atempo={speed}", *raw, "-"],
        input=sound.astype(np.float32).tobytes(),
        capture_output=True,
        check=True,
    )
    return np.frombuffer(made.stdout, np.float32).astype(float)
