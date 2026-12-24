"""Make the Keepers' notes (apps/client/src/sounds/story-note-*.m4a): the
game's own sounds, no recording in them (docs/keeper-notes.md, "The sound").

    python3 scripts/sounds/make-keeper-notes.py <out>

A struck metal bar, as a vibraphone's: its overtones sit at 4 and 10 times
the note (how such bars are tuned), each dying faster than the one below, a
second bar a hair off so it shimmers, a soft mallet's tap at the start and a
small room round it. C5 to C6, exactly in tune. Needs numpy and ffmpeg."""
import os, subprocess, sys
import numpy as np

SR = 44100
LENGTH = 2.2
C5 = 440 * 2 ** (3 / 12)
# Semitones above C5: KEEPER_NOTES in packages/shared/src/keeper-notes.ts.
NOTES = {"do": 0, "re": 2, "mi": 4, "fa": 5, "sol": 7, "la": 9, "ti": 11, "high-do": 12}


def bar(hz, rng):
    t = np.arange(int(LENGTH * SR)) / SR
    # (times the note, level, seconds to fall to a third)
    partials = [(1, 1.0, 0.62), (1.0016, 0.35, 0.7), (3.99, 0.2, 0.2), (9.9, 0.05, 0.06)]
    y = sum(
        level * np.sin(2 * np.pi * hz * k * t + rng.uniform(0, 0.4)) * np.exp(-t / fall)
        for k, level, fall in partials
        if hz * k < 15000
    )
    y *= 1 - np.exp(-t / 0.0025)  # A soft mallet: no click.
    tap = rng.normal(size=len(t)) * np.exp(-t / 0.006)
    tap = np.convolve(tap, np.hanning(24) / 12, "same")
    return y + 0.05 * tap


def room(y, rng):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    echo = np.convolve(rng.normal(size=n), np.hanning(16) / 8, "same") * np.exp(-t / 0.22)
    echo[: int(0.012 * SR)] = 0
    echo /= np.sqrt(np.sum(echo**2))
    size = len(y) + n
    wet = np.fft.irfft(np.fft.rfft(y, size) * np.fft.rfft(echo, size), size)[: len(y)]
    return y + 0.16 * wet


def save(out, name, y):
    y = y - np.mean(y)
    y = y / np.max(np.abs(y)) * 10 ** (-3 / 20)
    end = int(0.35 * SR)
    y[-end:] *= np.cos(np.linspace(0, np.pi / 2, end)) ** 2
    raw = y.astype("<f4").tobytes()
    path = f"{out}/story-note-{name}.m4a"
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-"]
        + ["-c:a", "aac", "-b:a", "96k", "-movflags", "+faststart", path],
        input=raw,
        check=True,
    )
    print(f"{name}: {len(y) / SR:.2f} s, {os.path.getsize(path)} bytes")


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for i, (name, semitone) in enumerate(NOTES.items()):
        rng = np.random.default_rng(i)
        save(out, name, room(bar(C5 * 2 ** (semitone / 12), rng), rng))
