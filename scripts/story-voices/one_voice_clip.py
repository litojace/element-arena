"""The one-voice clip: `python one_voice_clip.py <out> <references>
<picks.json> <cards folder> <takes folder> <clip.mp4>`.

Each character's chosen take, then the lines read in that voice as
one_voice_pick.py picked them. Keeps each line as <takes>/<line>.flac.
"""

import json
import subprocess
import sys
from pathlib import Path

import numpy as np

from listening_clip import Said, film
from one_voice import RECIPE
from one_voice_check import trimmed
from pace import shorter_rests
from sound import RATE, decode, faded

#: Quiet before a line, and before the next character.
NEXT, NEW = 0.55, 1.2


def keep(sound: np.ndarray, file: Path) -> None:
    raw = ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    subprocess.run(
        ["ffmpeg", "-y", "-v", "error", *raw, "-sample_fmt", "s16", file],
        input=sound.astype(np.float32).tobytes(),
        check=True,
    )


def main():
    if len(sys.argv) != 7:
        sys.exit(__doc__)
    out, references, picks, cards, takes, clip = map(Path, sys.argv[1:])
    picks = json.loads(picks.read_text())
    takes.mkdir(parents=True, exist_ok=True)
    said = []
    for who, person in RECIPE["characters"].items():
        said.append(Said(cards / f"{who}.png", trimmed(decode(references / f"{who}.flac")), NEW))
        for name in person["lines"]:
            sound = trimmed(decode(out / f"{picks[name]['reading']}.wav"))
            longest = RECIPE["lines"][name].get("longestRest")
            if longest:
                sound = shorter_rests(sound, longest)
            sound = faded(sound)
            keep(sound, takes / f"{name}.flac")
            said.append(Said(cards / f"{name}.png", sound, NEXT))
    film(said, clip)


if __name__ == "__main__":
    main()
