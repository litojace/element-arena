"""Which key each song is in, and which note each ringing sound rings.

    python3 scripts/story-audio/keys.py

The Keepers' notes are C major (DO is C5): what else is heard near them has
to agree with that, or the notes sound wrong by themselves.
"""
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2] / "apps/client/src"
RATE, N = 16000, 8192
NAMES = "C C# D Eb E F F# G Ab A Bb B".split()
# Krumhansl's key profiles.
MAJOR = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88]
MINOR = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17]


def samples(path):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1",
                          "-ar", str(RATE), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(raw.stdout, np.float32)


def spectrum(x):
    if len(x) < N:
        x = np.pad(x, (0, N - len(x)))
    frames = np.lib.stride_tricks.sliding_window_view(x, N)[:: N // 2]
    return np.abs(np.fft.rfft(frames * np.hanning(N))).mean(0)


FREQ = np.fft.rfftfreq(N, 1 / RATE)
BAND = (FREQ > 110) & (FREQ < 2500)
PITCH = np.round(12 * np.log2(FREQ[BAND] / 440)).astype(int) + 9


def key(path):
    chroma = np.bincount(PITCH % 12, spectrum(samples(path))[BAND], 12)
    fits = [(np.corrcoef(np.roll(p, t), chroma)[0, 1], f"{NAMES[t]} {m}")
            for p, m in ((MAJOR, "major"), (MINOR, "minor")) for t in range(12)]
    return sorted(fits, reverse=True)[:2]


def ring(path):
    """The strongest partial, and how much it stands out of its spectrum."""
    s = spectrum(samples(path))[BAND]
    top = int(s.argmax())
    cents = 1200 * np.log2(FREQ[BAND][top] / 440)
    near = round(cents / 100)
    return NAMES[(near + 9) % 12], round(cents - 100 * near), s[top] / np.median(s), FREQ[BAND][top]


for song in sorted((ROOT / "music").glob("*.m4a")):
    print(f"{song.stem:14}", "  or  ".join(f"{k} ({r:.2f})" for r, k in key(song)))
print()
for sound in sorted((ROOT / "sounds").glob("story-*.m4a")):
    note, off, clear, hz = ring(sound)
    if clear > 60:
        print(f"{sound.stem:28} {note:2} {off:+4d} cents  {hz:5.0f} Hz  x{clear:.0f}")
