"""Today's sound against the new one, as a phone plays them.

    python -I compare.py <scene folder>[,<another render of it>...] [<dump.json>]

The folder holds play-match.spec.ts's today.wav and new.wav. Loudness is the
loudest 50 ms through a phone's range (300 Hz-9 kHz), as in
docs/audio/game-sounds.md: for the whole, the middle and the 95th percentile
of what is not silence, and the peak; with a dump, each scene's peak too.

Then the room left between the sounds, which is what makes a hit or a
warning heard: the median and the quietest quarter of every window, and how
often the level jumps by 6 dB from one to the next, against LEAD's targets
(22 Dec): within 1.5 dB, within 5 dB, at least 75% of today's (a raid drops
that one: the noise it lost was dropped on purpose). Several renders of one
scene: the middle value of each number.

With moments.json in the folder (moments.ts), how often what must be heard
stands out: the loudest 50 ms of its first 0.4 s over the median of the 0.5 s
before it. A warning and a hit on you by 6 dB, 9 times in 10; a hit of yours
by 3 dB, 3 times in 4; and none less often than today.
"""
import json
import os
import sys
import wave

import numpy as np
from scipy.signal import butter, sosfilt

PHONE = (300, 9000)
WINDOW = 0.05
SILENCE = -60
JUMP = 6
MEDIAN_OVER, QUARTER_OVER, JUMPS_KEPT = 1.5, 5, 0.75

# What must be heard: dB over what came before, and how often.
STANDS = {"warning": (6, 0.9), "taken": (6, 0.9), "dealt": (3, 0.75)}
BEFORE, FIRST = 0.5, 0.4


def verdict(ok):
    return "ok" if ok else "MISSED"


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
    """How much louder the middle and the quietest quarter are, and the jumps."""
    today, new = np.maximum(today, SILENCE), np.maximum(new, SILENCE)
    jumps = [int((np.diff(db) > JUMP).sum()) for db in (today, new)]
    return [
        np.median(new) - np.median(today),
        np.percentile(new, 25) - np.percentile(today, 25),
        *jumps,
    ]


def stands(db, times):
    """How far each of these moments is over what came just before it (dB)."""
    out = []
    for at in times:
        i = round(at / WINDOW)
        before = db[i - round(BEFORE / WINDOW): i]
        first = db[i: i + round(FIRST / WINDOW)]
        if len(before) == round(BEFORE / WINDOW) and len(first):
            out.append(first.max() - np.median(np.maximum(before, SILENCE)))
    return np.array(out)


def main(folders, dump=None):
    folders = folders.split(",")
    scenes = json.load(open(dump)).get("skills", []) if dump else []
    renders = [{v: loudness(f"{f}/{v}.wav") for v in ("today", "new")} for f in folders]
    middle = lambda of: np.median([of(r) for r in renders], axis=0)
    for v in ("today", "new"):
        heard = lambda r: r[v][0][r[v][0] > SILENCE]
        mid, high, top, peak, share = middle(lambda r: (
            np.median(heard(r)), np.percentile(heard(r), 95), heard(r).max(),
            r[v][1], len(heard(r)) / len(r[v][0]),
        ))
        print(
            f"{v:6} median {mid:6.1f}  p95 {high:6.1f}  max {top:6.1f}"
            f"  sample peak {peak:5.1f}  heard {share:4.0%}"
        )
    median, quarter, before, after = middle(lambda r: gaps(r["today"][0], r["new"][0]))
    kept = after / max(1, before)
    print(f"  median {median:+5.1f} dB {verdict(median <= MEDIAN_OVER)}")
    print(f"  quietest quarter {quarter:+5.1f} dB {verdict(quarter <= QUARTER_OVER)}")
    print(f"  jumps {before:.0f} then {after:.0f}, {kept:.0%} {verdict(kept >= JUMPS_KEPT)}")
    if os.path.exists(f"{folders[0]}/moments.json"):
        moments = json.load(open(f"{folders[0]}/moments.json"))
        for kind, (over, often) in STANDS.items():
            if not moments["new"][kind]:
                continue
            share, by = zip(*[middle(lambda r: (
                (stands(r[v][0], moments[v][kind]) >= over).mean(),
                np.median(stands(r[v][0], moments[v][kind])),
            )) for v in ("today", "new")])
            ok = share[1] >= often and share[1] >= share[0]
            print(
                f"  {kind:8} {len(moments['new'][kind]):3}: over by {over} dB today {share[0]:4.0%}, new {share[1]:4.0%} {verdict(ok)}"
                f"  (middle {by[0]:+.1f} then {by[1]:+.1f} dB)"
            )
    for s in scenes:
        a, b = int(s["from"] / WINDOW), int(s["to"] / WINDOW)
        tops = [middle(lambda r: r[v][0][a:b].max()) for v in ("today", "new")]
        print(f"  {s['name']:28} today {tops[0]:6.1f}  new {tops[1]:6.1f}")


main(*sys.argv[1:])
