"""The sound tools mix.py, background.py and check.py share. A sound is an
array of samples at RATE: one column a channel, or flat for one channel.
"""

import subprocess
from pathlib import Path

import numpy as np
from scipy.signal import lfilter

RATE = 48_000


def ffmpeg(before: list, after: list, given: bytes | None = None) -> bytes:
    return subprocess.run(
        ["ffmpeg", "-v", "error", *before, *after, "-ar", str(RATE), "-f", "f32le", "-"],
        input=given,
        check=True,
        capture_output=True,
    ).stdout


def decode(file: Path, channels=1) -> np.ndarray:
    raw = ffmpeg(["-i", file], ["-ac", str(channels)])
    sound = np.frombuffer(raw, np.float32).astype(float)
    return sound if channels == 1 else sound.reshape(-1, channels)


def stretched(sound: np.ndarray, tempo: float) -> np.ndarray:
    """Two channels, slower (under 1) or faster, at the same pitch."""
    raw = ffmpeg(
        ["-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", "-"],
        ["-af", f"rubberband=tempo={tempo}:transients=smooth:pitchq=quality"],
        sound.astype(np.float32).tobytes(),
    )
    return np.frombuffer(raw, np.float32).astype(float).reshape(-1, 2)


def loudness(sound: np.ndarray) -> float:
    """BS.1770's weighting, over the 50 ms pieces within 20 dB of the loudest."""
    x = lfilter(
        [1.53512485958697, -2.69169618940638, 1.19839281085285],
        [1, -1.69065929318241, 0.73248077421585],
        sound,
    )
    x = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], x)
    size = RATE // 20
    power = (x[: len(x) // size * size].reshape(-1, size) ** 2).mean(1)
    return -0.691 + 10 * np.log10(power[power > power.max() / 100].mean())


def faded(sound: np.ndarray, seconds=0.008) -> np.ndarray:
    ramp = np.sin(np.linspace(0, np.pi / 2, int(seconds * RATE))) ** 2
    ramp = ramp.reshape(-1, *[1] * (sound.ndim - 1))
    out = sound.copy()
    out[: len(ramp)] *= ramp
    out[-len(ramp) :] *= ramp[::-1]
    return out
