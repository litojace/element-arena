"""Checks a finished demo: `python check.py <Whisper folder> <accent model
folder> <lines.json> <demo.mp4> …` (each with the .json mix.py wrote beside it).

Per line: what a recognizer hears in the finished mix, how sure accent.py is
that it is American, voice against bubble, how long after the last voice it
answers, loudness. Then the whole file's loudness, true peak, clipped samples and the
biggest jump between two samples (a click). It says nothing of how it sounds.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from scipy.signal import resample_poly

from accent import Accent
from sound import RATE, decode, loudness


def words_of(text: str) -> list[str]:
    return re.findall(r"[a-z']+", text.lower().replace("’", "'"))


def line_of(take: str) -> str:
    """`b-while` and `2-while` are a clip's own readings of `while`."""
    return re.sub(r"^\w-", "", take)


def main():
    whisper, accent, lines_file, *demos = sys.argv[1:]
    model = WhisperModel(whisper, device="cpu", compute_type="int8")
    accent = Accent(Path(accent))
    script = json.loads(Path(lines_file).read_text())["lines"]
    for demo in map(Path, demos):
        sound = decode(demo)
        print(f"\n== {demo.name}: {len(sound) / RATE:.1f} s")
        last = None
        for line in json.loads(demo.with_suffix(".json").read_text())["lines"]:
            piece = sound[int(line["voice"] * RATE) : int(line["ends"] * RATE)]
            near = np.pad(resample_poly(piece, 1, 3), 8000).astype(np.float32)
            found, _ = model.transcribe(near, language="en", beam_size=5)
            heard = " ".join(s.text.strip() for s in found)
            same = words_of(heard) == words_of(script[line_of(line["id"])]["text"])
            wait = f"{line['voice'] - last:5.2f}" if last else "    -"
            last = line["ends"]
            print(
                f"{line['id']:15} bubble {line['shows']:6.2f} voice {line['voice']:6.2f}"
                f"-{line['ends']:6.2f} page goes {line['goes']:6.2f}"
                f" waited {wait} American {accent.american(piece):.2f}"
                f" {loudness(piece):6.1f} dB {'ok ' if same else 'NOT'} {heard!r}"
            )
        meter = subprocess.run(
            ["ffmpeg", "-hide_banner", "-nostats", "-i", demo]
            + ["-af", "ebur128=peak=true:framelog=quiet", "-f", "null", "-"],
            capture_output=True,
            text=True,
        ).stderr
        print(" ".join(re.findall(r"(?:I|LRA|Peak):\s+\S+ \S+", meter)))
        jump = np.abs(np.diff(sound))
        print(
            f"clipped {np.sum(np.abs(sound) >= 0.999)}, biggest jump "
            f"{jump.max():.3f} at {jump.argmax() / RATE:.2f} s"
        )


if __name__ == "__main__":
    main()
