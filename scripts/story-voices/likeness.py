"""How much a sound is the same speaker as another: two models built apart,
speechbrain/spkrec-ecapa-voxceleb and spkrec-resnet-voxceleb (Apache 2.0)."""

from pathlib import Path

import numpy as np
import torch
from scipy.signal import resample_poly
from speechbrain.inference.speaker import EncoderClassifier

from sound import RATE

MODEL_RATE = 16000
MODELS = ("spkrec-ecapa-voxceleb", "spkrec-resnet-voxceleb")


class Likeness:
    def __init__(self, folder: Path):
        self.models = [
            EncoderClassifier.from_hparams(
                source=str(folder / name),
                savedir=str(folder / f"{name}-run"),
                run_opts={"device": "cpu"},
            )
            for name in MODELS
        ]

    def print_of(self, sound: np.ndarray) -> list[torch.Tensor]:
        """The voice's print in each model."""
        near = resample_poly(sound, MODEL_RATE, RATE).astype(np.float32)
        return [m.encode_batch(torch.tensor(near)[None]).flatten() for m in self.models]

    @staticmethod
    def between(a: list[torch.Tensor], b: list[torch.Tensor]) -> list[float]:
        """-1 to 1 in each model, higher is more alike."""
        return [float(torch.cosine_similarity(x, y, dim=0)) for x, y in zip(a, b)]
