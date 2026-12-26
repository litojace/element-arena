"""Measures a folder of rendered sounds (measure.spec.ts), one row each.

  python3 scripts/game-sfx/spectrum.py <folder of .wav>

phone: loudest 50 ms through a phone's range, 300 Hz to 9 kHz (dBFS), as
docs/music.md measures. lost: how much of the sound a phone cannot play (dB
between the full and the phone's loudest 50 ms). length: until it is 30 dB
under its loudest. centre: the spectral centroid (Hz). low / mid / high: the
shares of its energy under 300 Hz, up to 3 kHz, and over."""
import glob
import os
import sys

import numpy as np
import soundfile as sf
from scipy.signal import resample_poly

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "../sounds"))
from skill_sheet import phone_db  # noqa: E402
from sound_cut import SR  # noqa: E402


def loudest(y, window=0.05):
    w = int(window * SR)
    return 10 * np.log10(np.convolve(y**2, np.ones(w) / w).max() + 1e-12)


def length(y):
    w = int(0.01 * SR)
    level = np.convolve(y**2, np.ones(w) / w, "same")
    heard = np.nonzero(level > level.max() * 1e-3)[0]
    return (heard[-1] - heard[0]) / SR


print(f"{'sound':28} phone  peak  lost length centre  low mid high")
for path in sorted(glob.glob(f"{sys.argv[1]}/*.wav")):
    y, rate = sf.read(path)
    y = resample_poly(y if y.ndim == 1 else y.mean(1), SR, rate)
    if np.max(np.abs(y)) < 1e-5:
        print(f"{os.path.basename(path)[:-4]:28} silent")
        continue
    power = np.abs(np.fft.rfft(y)) ** 2
    f = np.fft.rfftfreq(len(y), 1 / SR)
    share = [power[(f >= a) & (f < b)].sum() / power.sum() for a, b in ((0, 300), (300, 3000), (3000, SR))]
    phone = phone_db(y)
    print(
        f"{os.path.basename(path)[:-4]:28} {phone:5.1f} {20 * np.log10(np.abs(y).max()):5.1f} "
        f"{loudest(y) - phone:5.1f} {length(y):6.2f} {(power * f).sum() / power.sum():6.0f} "
        + " ".join(f"{100 * s:3.0f}" for s in share)
    )
