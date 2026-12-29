"""Measures a mix's layers, as mix.py --stems saved them:
`python layers.py <stems folder> …`. Each two seconds' level in dB through a
phone speaker's range (300 Hz to 9 kHz); then how far each layer sits under the
voices while somebody speaks.
"""

import sys
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfiltfilt

from sound import RATE

LAYERS = ("voices", "game", "effects", "music", "hum", "bed")
PHONE = butter(4, [300, 9000], "band", fs=RATE, output="sos")


def db(power: float) -> float:
    return 10 * np.log10(power + 1e-9)


def main():
    for folder in map(Path, sys.argv[1:]):
        power = {
            name: (sosfiltfilt(PHONE, np.load(folder / f"{name}.npy"), axis=0) ** 2).mean(1)
            for name in LAYERS
        }
        print(f"\n== {folder.name}, through a phone's range\n     s", *(f"{n:>8}" for n in LAYERS))
        for at in range(0, len(power["voices"]), 2 * RATE):
            part = (db(power[n][at : at + 2 * RATE].mean()) for n in LAYERS)
            print(f"{at / RATE:6.0f}", *(f"{v:8.1f}" for v in part))
        size = RATE // 20
        steps = {n: p[: len(p) // size * size].reshape(-1, size).mean(1) for n, p in power.items()}
        voice = steps.pop("voices")
        for name, layer in steps.items():
            both = (voice > voice.max() / 3000) & (layer > 1e-7)
            under = db(voice[both].mean()) - db(layer[both].mean())
            print(f"{name:8} {under:5.1f} dB under the voice, where both sound")


if __name__ == "__main__":
    main()
