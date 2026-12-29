"""Does each character stay one person over its lines, and does each line sound
American? `python cast_check.py <likeness models> <accent> <second accent>
<Whisper> <result.json> <set>=<takes folder>…`

A folder holds `<line>.*` or tries `<line>-0.*`, `<line>-1.*`; with tries
`-v0`, `-v1` of a line, only those count. There is no reference take here:
a take is compared with every plain line of its character but its own line,
so sets made by different voices can be put side by side.
"""

import json
import re
import sys
from pathlib import Path
from statistics import mean

import numpy as np
import pyworld
from faster_whisper import WhisperModel

from accent import Accent
from likeness import Likeness
from one_voice import RECIPE
from one_voice_check import HIGHEST, trimmed, words
from second_accent import SecondAccent
from sound import RATE, decode, loudness
from talk import heard, measured

WHO = {line: who for who, person in RECIPE["characters"].items() for line in person["lines"]}
#: Asked to be whispered. Like screams, no proof of who speaks.
WHISPERED = {"what-number", "counting", "trial-whisper"}


def kind(line: str) -> str:
    if RECIPE["lines"][line].get("wordless"):
        return "scream"
    return "whisper" if line in WHISPERED else "plain"


def takes_in(folder: Path) -> dict[str, str]:
    """Every take that counts, by name, and its line."""
    names = {}
    for file in folder.iterdir():
        line = re.sub(r"-v?\d$", "", file.stem)
        if line not in WHO:
            raise ValueError(f"{file}: no line of that name in one-voice.json")
        names[file.name] = line
    better = {line for name, line in names.items() if re.search(r"-v\d\.", name)}
    return {n: line for n, line in names.items() if line not in better or re.search(r"-v\d\.", n)}


def voiced(sound: np.ndarray) -> float:
    """How much of the sound has a voice in it: near 0 in a true whisper."""
    near = sound[: len(sound) // 2 * 2].reshape(-1, 2).mean(1)
    pitch, _ = pyworld.harvest(near, RATE // 2, f0_floor=60, f0_ceil=HIGHEST, frame_period=10)
    size = RATE // 200
    level = np.sqrt((near[: len(near) // size * size].reshape(-1, size) ** 2).mean(1))
    on = level > 0.08 * level.max()
    count = min(len(on), len(pitch))
    return float((pitch[:count] > 0)[on[:count]].mean())


def alike(own: dict, others: list[dict]) -> list[float]:
    pairs = [Likeness.between(own["print"], o["print"]) for o in others]
    return [round(mean(p[i] for p in pairs), 2) for i in range(2)]


def main():
    if len(sys.argv) < 7:
        sys.exit(__doc__)
    spk, accent, second, whisper, result = map(Path, sys.argv[1:6])
    likeness, judges = Likeness(spk), [Accent(accent), SecondAccent(second)]
    whisper = WhisperModel(str(whisper), device="cpu", compute_type="int8")
    found = {}
    for name, folder in (a.split("=", 1) for a in sys.argv[6:]):
        takes = {}
        for file, line in sorted(takes_in(Path(folder)).items()):
            whole = decode(Path(folder) / file)
            sound = trimmed(whole)
            said = heard(whisper, sound)
            takes[file] = {
                "who": WHO[line],
                "line": line,
                "kind": kind(line),
                "american": [round(j.american(sound), 2) for j in judges],
                "right": words(said) == words(RECIPE["lines"][line]["text"]),
                "heard": said,
                "voiced": round(voiced(sound), 2),
                "peak": round(float(np.abs(whole).max()), 2),
                "loudness": round(loudness(sound), 1),
                **measured(sound, HIGHEST),
                "print": likeness.print_of(sound),
            }
        for m in takes.values():
            plain = [o for o in takes.values() if o["kind"] == "plain"]
            m["same"] = alike(m, [o for o in plain if o["who"] == m["who"] and o["line"] != m["line"]])
            m["others"] = alike(m, [o for o in plain if o["who"] != m["who"]])
        found[name] = {
            f: {k: v for k, v in m.items() if k != "print"} for f, m in takes.items()
        }
    result.write_text(json.dumps(found, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
