"""Picks one reading a line: `python one_voice_pick.py <result.json>
<picks.json>`, from what one_voice_check.py found.

A reading must be heard right and be the chosen voice; the liveliest of the
closest wins. The acted readings are used where, on average, they keep the
voice as well as those that go on from the chosen take do. A scream can't be
told by likeness, so there both kinds are open.
"""

import json
import math
import sys
from pathlib import Path
from statistics import mean

from one_voice import RECIPE
from talk import lively

#: How far under its line's usual likeness a reading may be. Usual is measured
#: on readings that go on from the chosen take: a short line scores lower.
SLACK = 0.05
#: What a full step in likeness is worth against a semitone of movement.
CLOSENESS = 12
#: Seconds a scream may last in the film, and how high it has to be, in Hz.
SCREAM = {"longest": 1.5, "lowest": 450}


def like(m: dict) -> float:
    return mean(m["like"])


def fits(m: dict, line: dict, usual: float) -> bool:
    if line.get("wordless"):
        whole = not any(r > 0.15 for r in m["rests"])
        heard = "ahh" in m["heard"].lower()
        return whole and heard and m["seconds"] <= SCREAM["longest"] and m["hz"] >= SCREAM["lowest"]
    if line["text"][-1] != "?" and m["heard"].endswith("?"):
        return False  # A statement that rises like a question.
    # The recognizer can't spell a made-up name.
    return (m["right"] or "names" in line) and like(m) >= usual - SLACK


def score(m: dict, line: dict) -> float:
    if line.get("wordless"):
        return CLOSENESS * like(m)
    sentences = sum(line["text"].count(c) for c in ".!?") - 2 * line["text"].count("...")
    height = 12 * math.log2(m["hz"] / 100) if line.get("shout") else 0
    return lively(m, max(1, sentences)) + CLOSENESS * like(m) + height


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    found, picks = json.loads(Path(sys.argv[1]).read_text()), {}
    for name, line in RECIPE["lines"].items():
        own = {k: m for k, m in found.items() if m["line"] == name}
        plain = {k: m for k, m in own.items() if k.startswith("take/")}
        usual = mean(map(like, plain.values()))
        acted = [m for k, m in own.items() if k.startswith("acted/")]
        keeps = acted and mean(map(like, acted)) >= usual - SLACK
        roads = ("acted/", "take/") if line.get("wordless") else ("acted/" if keeps else "take/",)
        ways = {k: m for k, m in own.items() if k.startswith(roads) and fits(m, line, usual)}
        if not ways:
            raise ValueError(f"{name}: none of its {len(own)} readings will do")
        best = max(ways, key=lambda k: score(ways[k], line))
        picks[name] = {"reading": best, **found[best]}
        m = found[best]
        print(
            f"{name:17}{best:26} like {m['like']} (usual {usual:.2f}) US {m['american']}"
            f" {m['hz']:.0f} Hz moves {m['movement']} {m['seconds']} s {m['heard']!r}"
        )
    Path(sys.argv[2]).write_text(json.dumps(picks, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
