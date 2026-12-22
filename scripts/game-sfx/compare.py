"""Today's sound against the new one, as a phone plays them.

    python -I compare.py <scene folder> [<dump.json>]

The folder holds play-match.spec.ts's today.wav and new.wav. Loudness is the
loudest 50 ms through a phone's range (300 Hz-9 kHz), as in
docs/audio/game-sounds.md: for the whole, the middle and the 95th percentile
of what is not silence, and the peak; with a dump, each scene's peak too.

Then the room left between the sounds, which is what makes a hit or a
warning heard: the median and the quietest quarter of every window, and how
often the level jumps by 6 dB from one to the next, against LEAD's targets
(22 Dec): within 1.5 dB, within 5 dB, at least 75% of today's.
"""
import json
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

PHONE = (300, 9000)
WINDOW = 0.05
SILENCE = -60
JUMP = 6
MEDIAN_OVER, QUARTER_OVER, JUMPS_KEPT = 1.5, 5, 0.75


def read(path):
    with wave.open(path) as w:
        rate = w.getframerate()
        data = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
        return rate, data.reshape(-1, w.getnchannels()).astype(float) / 32768


def loudness(path):
    """dB in each window, both sides' power together, and the sample peak."""
    rate, x = read(path)
    sos = butter(4, PHONE, "bandpass", fs=rate, output="sos")
    power = (sosfilt(sos, x, axis=0) ** 2).mean(axis=1)
    n = int(rate * WINDOW)
    windows = power[: len(power) // n * n].reshape(-1, n).mean(axis=1)
    return 10 * np.log10(windows + 1e-12), 20 * np.log10(np.abs(x).max() + 1e-9)


def gaps(today, new):
    floor = lambda db: np.maximum(db, SILENCE)
    today, new = floor(today), floor(new)
    jumps = lambda db: int((np.diff(db) > JUMP).sum())
    median = np.median(new) - np.median(today)
    quarter = np.percentile(new, 25) - np.percentile(today, 25)
    kept = jumps(new) / max(1, jumps(today))
    verdict = lambda ok: "ok" if ok else "MISSED"
    print(f"  median {median:+5.1f} dB {verdict(median <= MEDIAN_OVER)}")
    print(f"  quietest quarter {quarter:+5.1f} dB {verdict(quarter <= QUARTER_OVER)}")
    print(f"  jumps {jumps(today)} then {jumps(new)}, {kept:.0%} {verdict(kept >= JUMPS_KEPT)}")


def main(folder, dump=None):
    scenes = json.load(open(dump)).get("skills", []) if dump else []
    levels = {v: loudness(f"{folder}/{v}.wav") for v in ("today", "new")}
    for version, (db, peak) in levels.items():
        heard = db[db > SILENCE]
        print(
            f"{version:6} median {np.median(heard):6.1f}  p95 {np.percentile(heard, 95):6.1f}"
            f"  max {heard.max():6.1f}  sample peak {peak:5.1f}  heard {len(heard) / len(db):4.0%}"
        )
    gaps(levels["today"][0], levels["new"][0])
    for s in scenes:
        a, b = int(s["from"] / WINDOW), int(s["to"] / WINDOW)
        tops = [levels[v][0][a:b].max() for v in ("today", "new")]
        print(f"  {s['name']:28} today {tops[0]:6.1f}  new {tops[1]:6.1f}")


main(*sys.argv[1:])
