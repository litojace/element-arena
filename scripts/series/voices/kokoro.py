"""Kokoro-82M on this machine: phonemes in, one stock voice's reading out."""

import json
from pathlib import Path

import numpy as np
import onnxruntime

RATE = 24_000
_FRAME = 240  # 10 ms


class Kokoro:
    """The model in `folder`: model.onnx, tokenizer.json and voices/*.bin."""

    def __init__(self, folder: Path):
        self.folder = folder
        self.letters = json.loads((folder / "tokenizer.json").read_text())["model"][
            "vocab"
        ]
        self.model = onnxruntime.InferenceSession(str(folder / "model.onnx"))

    def read(self, phonemes: str, voice: str, speed: float) -> np.ndarray:
        unknown = sorted(set(phonemes) - set(self.letters))
        if unknown:
            raise ValueError(f"{phonemes!r}: Kokoro has no sound for {unknown}")
        ids = [self.letters[p] for p in phonemes]
        styles = np.fromfile(self.folder / f"voices/{voice}.bin", dtype=np.float32)
        return self.model.run(
            None,
            {
                "input_ids": np.array([[0, *ids, 0]]),
                "style": styles.reshape(-1, 1, 256)[len(ids)],
                "speed": np.array([speed], dtype=np.float32),
            },
        )[0][0]


def phrases(sound: np.ndarray, gap: float) -> list[slice]:
    """Where the phrases are, cut at silences over `gap` seconds, each with a
    little air round it."""
    count = len(sound) // _FRAME
    level = np.sqrt((sound[: count * _FRAME].reshape(count, _FRAME) ** 2).mean(1))
    loud = np.flatnonzero(level > 0.02 * level.max())
    breaks = np.flatnonzero(np.diff(loud) * _FRAME / RATE > gap)
    starts = np.r_[loud[0], loud[breaks + 1]]
    ends = np.r_[loud[breaks], loud[-1]]
    return [
        slice(max(0, a - 1) * _FRAME, (b + 3) * _FRAME) for a, b in zip(starts, ends)
    ]
