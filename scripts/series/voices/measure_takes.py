"""Brings finished voice files into the film:

    python voices/measure_takes.py <folder of MP3s> <takes folder>

Writes each as the WAV the film reads, whole, nothing cut at its ends, and
`takes.json`: where its words start, how long they last, their phrases, and
how the mouth moves with them. Needs ffmpeg.
"""

import json
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np
from scipy.ndimage import maximum_filter1d
from scipy.signal import butter, fftconvolve, sosfilt

RATE = 48_000
FPS = 30
#: Words are heard while the sound is within this of its loudest part.
HEARD_DB = -32
#: A silence this long parts two phrases, in seconds.
GAP = 0.16
#: Vowels live below this; an "s" or a "t" is all above it.
VOWELS_BELOW_HZ = 3000


def read(file: Path) -> np.ndarray:
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", file, "-ac", "1", "-ar", str(RATE)]
        + ["-f", "f32le", "-"],
        check=True,
        capture_output=True,
    ).stdout
    return np.frombuffer(raw, "<f4").astype(float)


def level_of(sound: np.ndarray, seconds: float) -> np.ndarray:
    """How loud the sound is round each sample, over about `seconds`."""
    window = np.hanning(int(seconds * RATE))
    return np.sqrt(fftconvolve(sound**2, window / window.sum(), "same").clip(0))


def phrases_of(sound: np.ndarray) -> list[tuple[int, int]]:
    """Where it is heard, in samples; shorter silences than GAP don't count."""
    level = level_of(sound, 0.03)
    heard = np.flatnonzero(level > level.max() * 10 ** (HEARD_DB / 20))
    parts = np.split(heard, np.flatnonzero(np.diff(heard) > GAP * RATE) + 1)
    return [(int(p[0]), int(p[-1])) for p in parts if len(p) > 0.05 * RATE]


def mouth_of(sound: np.ndarray) -> str:
    """One letter a film frame: `.` quiet, `s` a small mouth, `o` open."""
    middles = np.arange(RATE // FPS // 2, len(sound), RATE // FPS)
    near = level_of(sound, 0.05)
    # Beside the syllables round it, so the soft words move the mouth too.
    level = near[middles] / np.maximum(
        maximum_filter1d(near, int(0.5 * RATE))[middles], 0.1 * near.max()
    )
    low = butter(4, VOWELS_BELOW_HZ, "low", fs=RATE, output="sos")
    vowel = level_of(sosfilt(low, sound), 0.05)[middles] > 0.6 * near[middles]
    letters = np.where((level > 0.6) & vowel, "o", np.where(level > 0.12, "s", "."))
    # A mouth never flicks to a shape for a single frame.
    for i in range(1, len(letters) - 1):
        if letters[i - 1] == letters[i + 1] != letters[i]:
            letters[i] = letters[i - 1]
    return "".join(letters)


def write_wav(file: Path, sound: np.ndarray):
    with wave.open(str(file), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(RATE)
        out.writeframes((sound.clip(-1, 1) * 32767).astype("<i2").tobytes())


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    source, folder = map(Path, sys.argv[1:])
    folder.mkdir(parents=True, exist_ok=True)
    takes = {}
    for file in sorted(source.glob("*.mp3")):
        sound = read(file)
        phrases = phrases_of(sound)
        if not phrases:
            sys.exit(f"{file}: nothing is heard in it")
        first, last = phrases[0][0], phrases[-1][1]
        takes[file.stem] = {
            "seconds": round((last - first) / RATE, 3),
            "lead": round(first / RATE, 4),
            "phrases": [
                [round((a - first) / RATE, 2), round((b - first) / RATE, 2)]
                for a, b in phrases
            ],
            "mouth": mouth_of(sound[first:last]),
        }
        write_wav(folder / f"{file.stem}.wav", sound)
    (folder / "takes.json").write_text(json.dumps(takes, indent=2) + "\n")
    print(f"{len(takes)} takes")


if __name__ == "__main__":
    main()
