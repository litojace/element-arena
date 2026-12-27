"""The owner's listening clip: `python accent_clip.py <takes folder> <cards
folder> <accent model> <second accent model> <Whisper folder> <out.mp4>`.

Each character's two lines as versions 0 to 4, a card (accent-cards.mjs) up
while its line is said, nothing behind the voices and all as loud as each
other. Prints what both accent models and the recognizer make of each take.
"""

import json
import sys
from pathlib import Path

from faster_whisper import WhisperModel

from accent import Accent
from listening_clip import Said, film
from second_accent import SecondAccent
from sound import decode
from talk import heard, measured

VERSIONS = range(5)
#: Quiet before a line: within a version, at a new version, at a new character.
WITHIN, NEXT, NEW = 0.35, 0.8, 1.2


def main():
    if len(sys.argv) != 7:
        sys.exit(__doc__)
    takes, cards, accent, second, whisper, out = map(Path, sys.argv[1:])
    people = json.loads(Path(__file__).with_name("film-voices.json").read_text())["characters"]
    judges = [Accent(accent), SecondAccent(second)]
    whisper = WhisperModel(str(whisper), device="cpu", compute_type="int8")
    sounds = {
        f"{version}-{name}": decode(takes / f"{version}-{name}.wav")
        for person in people.values()
        for version in VERSIONS
        for name in person["lines"]
    }
    said, numbers = [], {}
    for who, person in people.items():
        for version in VERSIONS:
            for n, name in enumerate(person["lines"]):
                take = sounds[f"{version}-{name}"]
                numbers[f"{version}-{name}"] = {
                    "who": who,
                    "american": [round(j.american(take), 2) for j in judges],
                    "heard": heard(whisper, take),
                    **measured(take),
                }
                rest = WITHIN if n else NEXT if version else NEW
                said.append(Said(cards / f"{version}-{name}.png", take, rest))
    film(said, out)
    out.with_suffix(".json").write_text(json.dumps(numbers, indent=1, ensure_ascii=False) + "\n")
    for name, m in numbers.items():
        print(
            f"{m['who']:9}{name:16} American {m['american'][0]:.2f} {m['american'][1]:.2f}"
            f" {m['hz']:5.0f} Hz moves {m['movement']:.1f} {m['seconds']:.2f} s {m['heard']!r}"
        )


if __name__ == "__main__":
    main()
