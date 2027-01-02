"""Cuts the premiere's song to its film (docs/music.md, "The premiere's").

    python3 scripts/music/cut-premiere.py <theme-everyday.mp3> <folder>

writes <folder>/premiere.m4a, the file the game ships, and prints the gain it
plays at (apps/client/src/story/premiere/song.ts).

The song is laid on the film in two whole stretches, each from a bar line: one
from its first picture to the wrong note, one from the song's return to the
title, where the piece's own last chord lands. The piece grows louder and
softer by itself; that is evened out first, and then its loudness is led along
one slow curve, so nothing in it jumps under the voices.
"""

import hashlib
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

import numpy as np
from scipy.signal import lfilter

# The ElevenLabs file it was measured on.
SOURCE = "1fc65ad5d72ede8819cd3814ca17eedd9dd524f022bd3ca917db4bd73dc6f965"
RATE = 48000
# Its bars are 2 s long, the first on FIRST_BEAT; a cut sits just before one.
FIRST_BEAT, BAR, BEFORE_BEAT = 0.04, 2.0, 0.01
# The film's times (story/premiere/timing.ts), s: the wrong note, when the
# song is back, and how long film and title last together.
WRONG, BACK, LENGTH = 22.0, 26.0, 42.0
# How long it takes to come, to go before the wrong note and to come back, s.
COMES, GOES, RETURNS = 2.5, 1.5, 2.5
# Full scale of the finished file, and the level the curve below is in: what
# the music's bus (half the default slider's gain) and its limiter's make-up
# do to a file played at gain 1.
PEAK = 10 ** (-3 / 20)
BUS = 0.25 * 10 ** (7 / 20)


@dataclass
class Stretch:
    begins: float  # in the film, s
    ends: float
    source: tuple[float, float]  # where in the song, s
    fade: float  # its very end, s
    curve: list[tuple[float, float]]  # film s, LUFS in the film's own scale
    evened_to: float  # past this the piece's own ending is left as it is


def bar(k):
    return FIRST_BEAT + k * BAR - BEFORE_BEAT


STRETCHES = [
    Stretch(
        0,
        WRONG,
        (bar(5), bar(16)),
        0.02,
        # (Softer under the seven, who sing one by one.)
        [(0, -49.2), (13, -49.2), (16, -51), (17.8, -51), (20.3, -49.2), (22, -49.2)],
        20.5,
    ),
    Stretch(
        BACK,
        LENGTH,
        (bar(31), 76.03),
        0.5,
        # (Up as you walk off, and home with the title.)
        [(26, -49.2), (32.5, -49.2), (36.5, -45.5), (42, -45.5)],
        36.6,
    ),
]

FRAMES = int(LENGTH * RATE)
TIME = np.arange(FRAMES) / RATE
# Loudness is read and led every 50 ms.
STEPS = np.arange(0, FRAMES, int(0.05 * RATE)) / RATE


def decode(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ar", str(RATE), "-ac", "2"]
        + ["-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, "<f4").reshape(-1, 2).astype(float)


def smooth(u):
    u = np.clip(u, 0, 1)
    return u * u * (3 - 2 * u)


def weighed(x):
    """`x` through the two filters of BS.1770, which hear as an ear does."""
    k = np.tan(np.pi * 1681.974450955533 / RATE)
    q, high = 0.7071752369554196, 10 ** (3.999843853973347 / 20)
    band = high**0.4996667741545416
    a0 = 1 + k / q + k * k
    poles = [1, 2 * (k * k - 1) / a0, (1 - k / q + k * k) / a0]
    shelf = [
        high + band * k / q + k * k,
        2 * (k * k - high),
        high - band * k / q + k * k,
    ]
    x = lfilter(np.array(shelf) / a0, poles, x, axis=0)
    k, q = np.tan(np.pi * 38.13547087602444 / RATE), 0.5003270373238773
    a0 = 1 + k / q + k * k
    poles = [1, 2 * (k * k - 1) / a0, (1 - k / q + k * k) / a0]
    return lfilter([1, -2, 1], poles, x, axis=0)


def laid(song, s):
    """The stretch of `song` at its place in the film, its two ends eased."""
    a, b = (int(round(t * RATE)) for t in s.source)
    at = int(round(s.begins * RATE))
    x = song[a:b][: FRAMES - at].copy()
    i, o = int(0.02 * RATE), int(s.fade * RATE)
    x[:i] *= np.sin(np.linspace(0, np.pi / 2, i))[:, None]
    x[-o:] *= np.cos(np.linspace(0, np.pi / 2, o))[:, None]
    out = np.zeros((FRAMES, 2))
    out[at : at + len(x)] = x
    return out


def own_course(x, s):
    """How loud the piece is by itself at each step: over 3 s, LUFS."""
    part = x[int(s.begins * RATE) : int(s.ends * RATE)]
    power = np.concatenate([[0], np.cumsum((weighed(part) ** 2).sum(1))])
    last = int((s.evened_to - s.begins) * RATE)
    at = np.clip(((STEPS - s.begins) * RATE).astype(int), 0, last)
    a = np.clip(at - int(1.5 * RATE), 0, len(part))
    b = np.clip(at + int(1.5 * RATE), 0, len(part))
    loud = -0.691 + 10 * np.log10((power[b] - power[a]) / (b - a) + 1e-12)
    bell = np.hanning(41)
    return np.convolve(np.pad(loud, 20, mode="edge"), bell / bell.sum(), "valid")


def wanted(curve):
    """The curve at each step, one slow S from point to point."""
    x, y = np.array(curve, float).T
    i = np.clip(np.searchsorted(x, STEPS, "right") - 1, 0, len(x) - 2)
    return y[i] + smooth((STEPS - x[i]) / (x[i + 1] - x[i])) * (y[i + 1] - y[i])


def led(song, s):
    x = laid(song, s)
    gain = 10 ** (np.interp(TIME, STEPS, wanted(s.curve) - own_course(x, s)) / 20)
    gain[(TIME < s.begins) | (TIME >= s.ends)] = 0
    return x * gain[:, None]


def main(source, folder):
    found = hashlib.sha256(Path(source).read_bytes()).hexdigest()
    if found != SOURCE:
        raise SystemExit(f"{source} is not the premiere's source (sha256 {found})")
    song = decode(source)
    first, second = (led(song, s) for s in STRETCHES)
    first *= (smooth((TIME + 0.15) / COMES) * smooth((WRONG - 0.05 - TIME) / GOES))[
        :, None
    ]
    second *= smooth((TIME - BACK + 0.15) / RETURNS)[:, None]
    film = first + second
    peak = abs(film).max()
    out = Path(folder) / "premiere.m4a"
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(RATE), "-ac", "2"]
        + ["-i", "-", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart"]
        + ["-map_metadata", "-1", str(out)],
        check=True,
        input=(film / peak * PEAK).astype("<f4").tobytes(),
    )
    print(f"{out}: {LENGTH:.1f} s, gain {peak / PEAK / BUS:.4f}")
    return film


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
