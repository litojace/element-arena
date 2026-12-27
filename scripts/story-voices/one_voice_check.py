"""Judges the readings of one_voice.py: `python one_voice_check.py <out>
<references> <likeness models> <accent> <second accent> <Whisper> <result.json>
[roads…]`. Goes on from an earlier result. Each reading is compared with the
character's chosen take."""

import json
import re
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

from accent import Accent
from likeness import Likeness
from one_voice import RECIPE
from second_accent import SecondAccent
from sound import RATE, decode
from talk import heard, measured

#: These voices shout and scream well over 500 Hz.
HIGHEST = 1000
NUMBERS = {"10": "ten", "5": "five"}


def words(text: str) -> list[str]:
    plain = re.sub(r"[^a-z0-9' ]", " ", text.lower().replace("’", "'"))
    return [NUMBERS.get(w, w) for w in plain.split()]


def trimmed(sound: np.ndarray) -> np.ndarray:
    """Without the quiet at both ends, but for a little air."""
    loud = np.flatnonzero(np.abs(sound) > 0.02 * np.abs(sound).max())
    return sound[max(0, loud[0] - RATE // 40) : loud[-1] + RATE // 20]


def main():
    if len(sys.argv) < 8:
        sys.exit(__doc__)
    out, references, spk, accent, second, whisper, result = map(Path, sys.argv[1:8])
    roads = sys.argv[8:] or sorted(p.name for p in out.iterdir())
    likeness = Likeness(spk)
    judges = [Accent(accent), SecondAccent(second)]
    whisper = WhisperModel(str(whisper), device="cpu", compute_type="int8")
    who_says = {n: w for w, p in RECIPE["characters"].items() for n in p["lines"]}
    chosen = {w: likeness.print_of(decode(references / f"{w}.flac")) for w in RECIPE["characters"]}
    found = json.loads(result.read_text()) if result.exists() else {}
    for file in sorted(f for road in roads for f in (out / road).glob("*.wav")):
        key = f"{file.parent.name}/{file.stem}"
        if key in found:
            continue
        line = file.stem.rsplit("-", 1)[0]
        sound = trimmed(decode(file))
        said = heard(whisper, sound)
        found[key] = {
            "who": who_says[line],
            "line": line,
            "like": [
                round(v, 2)
                for v in likeness.between(likeness.print_of(sound), chosen[who_says[line]])
            ],
            "american": [round(j.american(sound), 2) for j in judges],
            "right": words(said) == words(RECIPE["lines"][line]["text"]),
            "heard": said,
            **measured(sound, HIGHEST),
        }
        result.write_text(json.dumps(found, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
