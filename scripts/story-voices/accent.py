"""Whose English a take sounds like, by a listening model on this machine.

    python accent.py <accent model folder> <sound or video>…

The model (dima806/english_accents_classification, Apache 2.0) tells five
accents apart: us, canada, england, australia, indian. It hardly separates the
first two, so they count together as American; what it does tell is a British
reading, which it scores 0.98 on every take of the first demo.
"""

import sys
from pathlib import Path

import numpy as np
import torch
from scipy.signal import resample_poly
from transformers import AutoFeatureExtractor, AutoModelForAudioClassification

from sound import RATE, decode

MODEL_RATE = 16000
AMERICAN = ("us", "canada")


class Accent:
    def __init__(self, folder: Path):
        self.features = AutoFeatureExtractor.from_pretrained(str(folder))
        self.model = AutoModelForAudioClassification.from_pretrained(str(folder)).eval()

    def american(self, sound: np.ndarray) -> float:
        """How sure the model is, 0 to 1, that a mono sound is American."""
        near = resample_poly(sound, MODEL_RATE, RATE).astype(np.float32)
        given = self.features(near, sampling_rate=MODEL_RATE, return_tensors="pt")
        with torch.no_grad():
            shares = self.model(**given).logits.softmax(-1)[0]
        names = self.model.config.id2label
        return float(sum(p for i, p in enumerate(shares) if names[i] in AMERICAN))


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    accent = Accent(Path(sys.argv[1]))
    for file in sys.argv[2:]:
        print(f"{Path(file).name}: American {accent.american(decode(Path(file))):.2f}")


if __name__ == "__main__":
    main()
