"""Speaks a scene's lines with real words, on this machine:

    python voices/make_takes.py <Kokoro folder> <recipe.json> <takes folder> [line …]

The recipe says who reads each line and how it is shaped. Writes one WAV a
line and `takes.json`: how long each is, and how the mouth moves with it.
With lines named, only those are read again.
Nobody has to run this to film: the takes are kept with the episode.
"""

import json
import sys
import wave
from pathlib import Path

import numpy as np
import pyworld
from scipy.ndimage import maximum_filter1d
from scipy.signal import fftconvolve

from kokoro import RATE, Kokoro, phrases
from shape import OUT_RATE, breath_in, shape

FPS = 30
PEAK = 0.8
#: A silence between sentences; one inside a word ("knock-t") is shorter.
SENTENCE_GAP = 0.15
#: The quiet ends of a line come up this much toward its loudest part.
EVEN = 0.6
#: How hard the tallest peaks are rounded off, so a deep voice can be loud.
ROUND = 1.8
#: How loud a breath is beside the words.
BREATH = 0.03


def level_of(sound: np.ndarray, seconds: float) -> np.ndarray:
    """How loud the sound is round each sample, over about `seconds`."""
    window = np.hanning(int(seconds * OUT_RATE))
    return np.sqrt(fftconvolve(sound**2, window / window.sum(), "same").clip(0))


def evened(sound: np.ndarray) -> np.ndarray:
    """A line that trails off stays clear to its last word."""
    level = level_of(sound, 0.16)
    floor = 0.04 * level.max()
    return sound * (level.max() / np.maximum(level, floor)) ** EVEN


def mouth_of(sound: np.ndarray) -> str:
    """One letter a film frame: `.` quiet, `s` a small mouth, `o` open."""
    middles = np.arange(OUT_RATE // FPS // 2, len(sound), OUT_RATE // FPS)
    near = level_of(sound, 0.05)
    # Beside the syllables round it, so the soft words move the mouth too.
    level = near[middles] / np.maximum(
        maximum_filter1d(near, int(0.5 * OUT_RATE))[middles], 0.1 * near.max()
    )
    # A last "t" is only air: it never opens the mouth wide.
    pitch, times = pyworld.harvest(sound[::2].copy(), RATE, f0_floor=50, f0_ceil=1000)
    sung = np.interp(middles / OUT_RATE, times, pitch > 0) > 0.5
    letters = np.where((level > 0.6) & sung, "o", np.where(level > 0.12, "s", "."))
    # A mouth never flicks to a shape for a single frame.
    for i in range(1, len(letters) - 1):
        if letters[i - 1] == letters[i + 1] != letters[i]:
            letters[i] = letters[i - 1]
    return "".join(letters)


def end_pitch(sound: np.ndarray) -> float:
    pitch, _ = pyworld.harvest(sound[::2].copy(), RATE, f0_floor=50, f0_ceil=1000)
    voiced = pitch[pitch > 0]
    return float(np.median(voiced[-len(voiced) // 3 :]))


def make(name: str, line: dict, voices: dict, kokoro: Kokoro):
    voice = voices[line["who"]]
    pieces, last_at, length, first = [], 0, 0, None
    for part in line["parts"]:
        read = kokoro.read(part["say"], voice["stock"], part.get("speed", 1))
        cut = phrases(read, SENTENCE_GAP)
        # Whoever keeps only the end of a reading says how it should be cut.
        if len(cut) != part.get("of", len(cut)):
            raise ValueError(
                f"{name}: {part['say']!r} came out as {len(cut)} phrases, "
                f"not {part['of']}"
            )
        raw = read[cut[part["from"]].start : cut[-1].stop]
        first = raw if first is None else first
        spoken = shape(raw, voice, part)
        spoken = spoken / np.abs(spoken).max() * part.get("loud", 1)
        last_at = length + int(part.get("lastWordAt", 0) * len(spoken))
        rest = np.zeros(int(part.get("rest", 0) * OUT_RATE))
        pieces += [spoken, rest]
        length += len(spoken) + len(rest)
    words = np.concatenate(pieces)
    words = evened(words)
    words = np.tanh(ROUND * words / np.abs(words).max())
    words *= PEAK / np.abs(words).max()
    lead = line.get("breathIn", 0)
    sound = words
    if lead:
        air = breath_in(first, voice, lead) * BREATH
        sound = np.concatenate([air, words])
        lead = len(air) / OUT_RATE
    about = {
        "seconds": round(len(words) / OUT_RATE, 3),
        "lead": round(lead, 4),
        "lastWordAt": round(last_at / OUT_RATE, 3),
        "endsOnHz": round(end_pitch(words), 1),
        "mouth": mouth_of(words),
    }
    return sound, about


def write_wav(file: Path, sound: np.ndarray):
    with wave.open(str(file), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(2)
        out.setframerate(OUT_RATE)
        out.writeframes((sound * 32767).astype("<i2").tobytes())


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    models, recipe_file, folder = map(Path, sys.argv[1:4])
    recipe = json.loads(recipe_file.read_text())
    kokoro = Kokoro(models)
    folder.mkdir(parents=True, exist_ok=True)
    about_file = folder / "takes.json"
    only = sys.argv[4:] or list(recipe["lines"])
    takes = json.loads(about_file.read_text()) if sys.argv[4:] else {}
    for name in only:
        line = recipe["lines"][name]
        sound, takes[name] = make(name, line, recipe["voices"], kokoro)
        write_wav(folder / f"{name}.wav", sound)
        print(name, takes[name])
    # In the film's order, whichever were read again.
    takes = {name: takes[name] for name in recipe["lines"] if name in takes}
    about_file.write_text(json.dumps(takes, indent=2) + "\n")


if __name__ == "__main__":
    main()
