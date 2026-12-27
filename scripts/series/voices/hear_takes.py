"""Asks a speech recognizer what it hears, and compares it with the script:

    python voices/hear_takes.py <Whisper folder> <recipe.json> <WAV folder>

The recognizer is never told the words. It says whether they can be made
out, not whether the voice is a good one.
"""

import json
import re
import sys
import wave
from difflib import SequenceMatcher
from math import gcd
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from scipy.signal import resample_poly

HEARS_AT = 16_000


#: How the recognizer writes a number it heard.
NUMBERS = {"10": "ten", "30": "thirty"}


def words_of(text: str) -> list[str]:
    words = re.findall(r"[a-z']+|\d+", text.lower().replace("’", "'"))
    return [NUMBERS.get(word, word) for word in words]


def read_wav(file: Path) -> np.ndarray:
    with wave.open(str(file)) as wav:
        rate, sound = wav.getframerate(), wav.readframes(wav.getnframes())
    sound = np.frombuffer(sound, "<i2").astype(np.float32) / 32768
    shared = gcd(rate, HEARS_AT)
    quiet = np.zeros(HEARS_AT // 2, np.float32)
    heard = resample_poly(sound, HEARS_AT // shared, rate // shared)
    return np.concatenate([quiet, heard.astype(np.float32), quiet])


def main():
    if len(sys.argv) != 4:
        sys.exit(__doc__)
    model = WhisperModel(sys.argv[1], device="cpu", compute_type="int8")
    lines = json.loads(Path(sys.argv[2]).read_text())["lines"]
    for name, line in lines.items():
        meant = words_of(line["text"])
        if not meant:
            continue
        found, _ = model.transcribe(
            read_wav(Path(sys.argv[3]) / f"{name}.wav"), language="en", beam_size=5
        )
        heard = " ".join(s.text.strip() for s in found)
        blocks = SequenceMatcher(None, meant, words_of(heard)).get_matching_blocks()
        right = sum(b.size for b in blocks)
        print(f"{name}: {right}/{len(meant)} words, heard {heard!r}")


if __name__ == "__main__":
    main()
