"""The game's files of the music the story is read to, from the loops that
compose.py and engine.py write: resampled, with a little of the loop again at
each end, as AAC. In the folder of the loops:

    python3 <repo>/scripts/music/story-reading/cut.py ch1 c2 c3 c4 c5 c6 c7 finale

writes apps/client/src/story/music/reading-<piece>.m4a for each and prints what
reading-music.ts says of it: how long it loops, and its gain (the loudest 1% of
50 ms at LOUDEST through a phone's range, with Settings, Music as a new
player has it). docs/music.md, "The story's reading music".
"""

import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

# The pieces have nothing to hear over what this rate keeps, 8 kHz: -53 dB and
# less of each. Decoded at it, 160 s take 20 MB, not 61.
RATE = 16000
BITS = "40k"
# An AAC file starts and ends a little late, by as much as its decoder likes:
# the loop is taken from inside (s).
SPARE = 0.5
LOUDEST = -44.0
# What the music's bus does to it: the slider at its default, 50%, as it is
# heard (audio.ts musicLevel), and its limiter's make-up, measured in Chromium
# (scripts/sounds/measure-reading.spec.ts prints the level that comes out).
BUS = 0.25 * 10 ** (6.53 / 20)
PHONE = (300, 9000)
OUT = Path(__file__).parents[3] / "apps/client/src/story/music"


def read(path):
    with wave.open(str(path)) as w:
        assert w.getsampwidth() == 2 and w.getnchannels() == 2, path
        pcm = np.frombuffer(w.readframes(w.getnframes()), "<i2")
        return pcm.reshape(-1, 2) / 32768, w.getframerate()


def resample(loop, rate):
    """As a loop: its end runs on into its start."""
    # (To a whole number of samples: at most 0.03 ms longer or shorter.)
    n, m = len(loop), round(len(loop) * RATE / rate)
    spectrum = np.fft.rfft(loop, axis=0)[: m // 2 + 1]
    return np.fft.irfft(spectrum, m, axis=0) * m / n


def ffmpeg(*args, feed=None):
    return subprocess.run(
        ["ffmpeg", "-v", "error", "-y", *args],
        input=feed,
        capture_output=True,
        check=True,
    ).stdout


RAW = ["-f", "f32le", "-ar", str(RATE), "-ac", "2"]


def loudest(pcm):
    """dB of the loudest 1% of 50 ms, through a phone's range."""
    spectrum = np.fft.rfft(pcm.mean(1))
    f = np.fft.rfftfreq(len(pcm), 1 / RATE)
    spectrum[(f < PHONE[0]) | (f > PHONE[1])] = 0
    heard = np.fft.irfft(spectrum, len(pcm))
    step = RATE // 20
    parts = heard[: len(heard) // step * step].reshape(-1, step)
    return np.percentile(20 * np.log10(np.sqrt((parts**2).mean(1)) + 1e-9), 99)


def cut(piece):
    loop = resample(*read(f"{piece}-loop.wav"))
    spare = int(SPARE * RATE)
    held = np.vstack([loop[-spare:], loop, loop[:spare]])
    held *= 10 ** (-1 / 20) / np.abs(held).max()
    out = OUT / f"reading-{piece}.m4a"
    out.parent.mkdir(exist_ok=True)
    aac = ["-c:a", "aac", "-b:a", BITS, "-aac_coder", "twoloop"]
    ffmpeg(
        *[*RAW, "-i", "-", *aac, "-movflags", "+faststart", str(out)],
        feed=held.astype("<f4").tobytes(),
    )
    pcm = np.frombuffer(ffmpeg("-i", str(out), *RAW, "-"), "<f4").reshape(-1, 2)
    inside = pcm[spare : spare + len(loop)]
    gain = 10 ** ((LOUDEST - loudest(inside)) / 20) / BUS
    size = out.stat().st_size / 1000
    print(f"{piece}: {len(loop) / RATE} s, gain {gain:.4f}, {size:.0f} KB")


for name in sys.argv[1:]:
    cut(name)
