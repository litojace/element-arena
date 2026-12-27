"""The owner's listening clip: `python accent_clip.py <takes folder> <cards
folder> <accent model> <second accent model> <Whisper folder> <out.mp4>`.

Each character's two lines as versions 0 to 4, a card (accent-cards.mjs) up
while its line is said, nothing behind the voices and all as loud as each
other. Prints what both accent models and the recognizer make of each take.
"""

import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel

from accent import Accent
from second_accent import SecondAccent
from sound import RATE, decode, faded, loudness
from talk import heard, measured

FPS = 30
VERSIONS = range(5)
#: Quiet before a line: within a version, at a new version, at a new character.
WITHIN, NEXT, NEW = 0.35, 0.8, 1.2
#: No peak over this. The take with the sharpest peaks sets how loud all are.
CEILING = 0.85


def shared_level(sounds: list[np.ndarray]) -> float:
    """The loudest level every take can have with no peak over the ceiling."""
    return min(loudness(s) + 20 * np.log10(CEILING / np.abs(s).max()) for s in sounds)


def at_level(sound: np.ndarray, level: float) -> np.ndarray:
    return faded(sound * 10 ** ((level - loudness(sound)) / 20))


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
    level = shared_level(list(sounds.values()))
    pieces, shown, numbers = [], [], {}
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
                frames = round((rest + len(take) / RATE) * FPS)
                piece = np.zeros(frames * RATE // FPS)
                piece[-len(take) :] = at_level(take, level)[-len(piece) :]
                pieces.append(piece)
                shown.append((cards / f"{version}-{name}.png", frames / FPS))
    pieces.append(np.zeros(RATE))
    shown[-1] = (shown[-1][0], shown[-1][1] + 1)
    with tempfile.NamedTemporaryFile("w", suffix=".txt") as order:
        for card, seconds in [*shown, shown[-1]]:
            order.write(f"file '{card.resolve()}'\nduration {seconds:.5f}\n")
        order.flush()
        subprocess.run(
            ["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", order.name]
            + ["-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
            + ["-r", str(FPS), "-c:v", "libx264", "-preset", "slow", "-crf", "20"]
            + ["-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-ac", "2"]
            + ["-shortest", "-movflags", "+faststart", out],
            input=np.concatenate(pieces).astype(np.float32).tobytes(),
            check=True,
        )
    out.with_suffix(".json").write_text(json.dumps(numbers, indent=1, ensure_ascii=False) + "\n")
    for name, m in numbers.items():
        print(
            f"{m['who']:9}{name:16} American {m['american'][0]:.2f} {m['american'][1]:.2f}"
            f" {m['hz']:5.0f} Hz moves {m['movement']:.1f} {m['seconds']:.2f} s {m['heard']!r}"
        )


if __name__ == "__main__":
    main()
