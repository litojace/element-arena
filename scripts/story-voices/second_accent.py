"""A second opinion on an accent, by a model built and trained apart from
accent.py's: Jzuluaga/accent-id-commonaccent_ecapa (MIT), sixteen accents."""

from pathlib import Path

import numpy as np
import torch
from scipy.signal import resample_poly
from speechbrain.inference.classifiers import EncoderClassifier

from accent import AMERICAN, MODEL_RATE
from sound import RATE

BRITISH = ("england", "wales", "scotland", "ireland", "australia", "newzealand")
#: The model answers in cosines; this makes shares of them, as in training.
SHARPNESS = 20


class SecondAccent:
    def __init__(self, folder: Path):
        self.model = EncoderClassifier.from_hparams(
            source=str(folder), savedir=str(folder) + "-run", run_opts={"device": "cpu"}
        )
        names = self.model.hparams.label_encoder.ind2lab
        self.names = [names[i] for i in range(len(names))]

    def american(self, sound: np.ndarray) -> float:
        """American against British and its cousins, 0 to 1."""
        near = resample_poly(sound, MODEL_RATE, RATE).astype(np.float32)
        cosines = self.model.classify_batch(torch.tensor(near)[None])[0][0]
        shares = torch.softmax(cosines * SHARPNESS, -1)

        def share(names):
            return float(sum(p for p, n in zip(shares, self.names) if n in names))

        return share(AMERICAN) / (share(AMERICAN) + share(BRITISH))
