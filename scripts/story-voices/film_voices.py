"""The film's voices, made more American (film-voices.json), versions 1 to 3:

    PYTHONPATH=<film's voices folder> python film_voices.py <Kokoro folder> \
        <Whisper folder> <accent model> <second accent model> <takes folder> <character>

1: the same stock voice and shaping, American sounds, a talking pace.
2: as 1, with milder shaping. 3: as 2, with another American stock voice.
Every reading is judged after its shaping, as it will be heard.
"""

import json
import sys
from itertools import product
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from kokoro import RATE as MODEL_RATE
from kokoro import Kokoro, phrases
from shape import shape

from accent import Accent
from check import words_of
from second_accent import SecondAccent
from sound import RATE, faded
from talk import STYLES, heard, lively, measured, read, write

#: A reading both models call at least this American wins nothing more by it.
SURE = 0.9
#: Seconds a letter: anything quicker is a piece of the line, not the line.
SHORTEST = 0.035


def trimmed(sound: np.ndarray) -> np.ndarray:
    cut = phrases(sound, 0.08)
    return sound[cut[0].start : cut[-1].stop]


def without_lead(sound: np.ndarray) -> np.ndarray | None:
    """What comes after the longest silence, which is the full stop: the k of
    "knocked" is a silence too, but a short one. None if there is none."""
    cut = phrases(sound, 0.05)
    gaps = [b.start - a.stop for a, b in zip(cut, cut[1:])]
    if not gaps:
        return None
    return sound[cut[int(np.argmax(gaps)) + 1].start : cut[-1].stop]


def readings(kokoro, line, stock, shaping, paces):
    """Each way of saying the line, shaped, at RATE."""
    for way, pace, style in product(line["ways"], paces, STYLES):
        after = line.get("after")
        sound, _ = read(
            kokoro, f"{after} {way}" if after else way, {"stock": stock, "shift": 0}, pace, style
        )
        sound = without_lead(sound) if after else trimmed(sound)
        letters = sum(c.isalpha() for c in line["text"])
        if sound is None or len(sound) / MODEL_RATE < SHORTEST * letters:
            continue  # cut from its lead at the wrong place, or not at all
        sound = shape(sound, shaping, {})
        yield faded(sound / np.abs(sound).max()), {"say": way, "pace": pace, "style": style}


def best(kokoro, whisper, judges, line, stock, shaping, paces):
    tried = []
    for sound, how in readings(kokoro, line, stock, shaping, paces):
        american = [j.american(sound) for j in judges]
        numbers = measured(sound)
        sentences = line["text"].count(".") + line["text"].count("?") + line["text"].count("!")
        score = 6 * sum(min(a, SURE) for a in american) + lively(numbers, sentences)
        tried.append((score, sound, american, numbers, how))
    if not tried:
        raise ValueError(f"{stock}: no reading of {line['text']!r} can be cut from its lead")
    tried.sort(key=lambda t: t[0], reverse=True)
    for score, sound, american, numbers, how in tried:
        words = heard(whisper, sound)
        if words_of(words) == words_of(line["text"]):
            break
    else:
        # A word or two alone: the clearest reading is kept and says so.
        score, sound, american, numbers, how = tried[0]
        words = f"(never right) {heard(whisper, sound)}"
    mean = np.mean([t[2] for t in tried], axis=0)
    return score, sound, {
        "stock": stock, **how, **numbers, "heard": words,
        "american": [round(a, 2) for a in american],
        "americanOnAverage": [round(float(a), 2) for a in mean], "tried": len(tried),
    }


def main():
    if len(sys.argv) != 7:
        sys.exit(__doc__)
    models, whisper, accent, second, folder = map(Path, sys.argv[1:6])
    recipe = json.loads(Path(__file__).with_name("film-voices.json").read_text())
    kokoro = Kokoro(models)
    whisper = WhisperModel(str(whisper), device="cpu", compute_type="int8")
    judges = [Accent(accent), SecondAccent(second)]
    folder.mkdir(parents=True, exist_ok=True)
    kept = {}

    def keep(version, who, stock, shaping):
        person, total, made = recipe["characters"][who], 0, {}
        for name in person["lines"]:
            score, sound, numbers = best(
                kokoro, whisper, judges, recipe["lines"][name], stock, shaping,
                person.get("pace", recipe["pace"]),
            )
            total += score
            made[f"{version}-{name}"] = (sound, numbers)
            print(version, name, round(score, 2), json.dumps(numbers, ensure_ascii=False), flush=True)
        return total, made

    who, person = sys.argv[6], recipe["characters"][sys.argv[6]]
    versions = [
        keep(1, who, person["stock"], person["shape"]),
        keep(2, who, person["stock"], person["milder"]),
    ]
    others = []
    for stock in person["others"]:
        try:
            others.append(keep(3, who, stock, person["milder"]))
        except ValueError as unusable:
            print("left out:", unusable, flush=True)
    versions.append(max(others, key=lambda v: v[0]))
    for _, made in versions:
        for name, (sound, numbers) in made.items():
            write(folder / f"{name}.wav", sound)
            kept[name] = numbers
    (folder / f"readings-{who}.json").write_text(
        json.dumps(kept, indent=1, ensure_ascii=False) + "\n"
    )


if __name__ == "__main__":
    main()
