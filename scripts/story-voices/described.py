"""Speaks one exchange with a voice made from a description (clip `ways`, 3):

    python described.py <Qwen3-TTS VoiceDesign folder> <takes folder>

The model (Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign, Apache 2.0) is told in words
who is speaking; no recording of anybody goes in. It makes a new voice each
run, so a speaker reads all their lines in one go, and the lines are cut out
of that. About four seconds of work a second of speech on four processors.
"""

import json
import sys
from pathlib import Path

import numpy as np
import torch
from qwen_tts import Qwen3TTSModel
from scipy.signal import resample_poly

from sound import RATE, faded
from talk import write

#: The model makes 12.5 pieces a second; a reading that runs on is stopped.
PIECES = 12.5
SPEAKERS = {
    "wombolder": {
        "seed": 1,
        "longest": 15,
        "voice": "A sturdy young American man, Midwestern accent, a slightly high, "
        "blunt, dry voice. He is talking to somebody sitting next to him, casually "
        "and honestly, not reading aloud. Natural pauses, quiet and close.",
        "says": "So you've been holding up a whole mountain. Alone. With your face."
        "\n\nWhy didn't you ask for help?\n\n…Yeah. Me neither.",
        "cuts": {"3-whyNot": (5.08, 6.37), "3-meNeither": (7.54, 9.37)},
    },
    "cragmuff": {
        "seed": 3,
        "longest": 32,
        "voice": "A huge, gruff American man in his fifties with a very deep, rough, "
        "gravelly voice. Tired and stubborn, a little ashamed. He mutters in short "
        "answers to somebody beside him, talking, not reading aloud.",
        "says": "The Hum is out of tune. It shakes the whole mountain.\n\nA mountain "
        "can't be out of tune. So I held it still.\n\nRocks fall near me. So I chased "
        "you all away.\n\n…Hmph.\n\nA mountain doesn't ask.\n\n…They drew my horns "
        "too small.",
        "cuts": {"3-doesntAsk": (14.39, 16.17)},
    },
    "terradon": {
        "seed": 1,
        "longest": 12,
        "voice": "A very old American man with a warm, slow, slightly creaky low "
        "voice, kind and amused, like a grandfather on a porch. He is talking gently "
        "to friends beside him, not reading aloud.",
        "says": "Then don't ask. We're only sitting down. Right here, on the wobbly bit.",
        "cuts": {"3-thenDont": (0.03, 6.35)},
    },
}


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    folder = Path(sys.argv[2])
    folder.mkdir(parents=True, exist_ok=True)
    model = Qwen3TTSModel.from_pretrained(
        sys.argv[1], device_map="cpu", dtype=torch.float32
    )
    takes = {}
    for speaker in SPEAKERS.values():
        torch.manual_seed(speaker["seed"])
        read, rate = model.generate_voice_design(
            text=speaker["says"],
            language="English",
            instruct=speaker["voice"],
            max_new_tokens=int(PIECES * speaker["longest"]),
        )
        sound = resample_poly(np.asarray(read[0], dtype=float), RATE, rate)
        for name, (start, end) in speaker["cuts"].items():
            line = sound[int(start * RATE) : int(end * RATE)]
            write(folder / f"{name}.wav", faded(line / np.abs(line).max()))
            takes[name] = {"seconds": len(line) / RATE, "lead": 0}
    (folder / "takes.json").write_text(json.dumps(takes, indent=1) + "\n")


if __name__ == "__main__":
    main()
