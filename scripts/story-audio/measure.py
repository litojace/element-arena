"""Mix and count what timeline.ts says each story comic plays.

    python3 scripts/story-audio/measure.py timeline.json out.json

Levels are at the default sliders (Effects 60% x 0.52; Music 50% as its
square), as they leave the game, through a phone's range (300 Hz to 9 kHz).
Its two limiters only add their makeup gain this far under their thresholds:
+4.33 dB on effects, +6.53 dB on music, the same from -50 to -20 dB (measured
in Chromium, 31 Dec 2026).
"""
import json
import subprocess
import sys
from collections import Counter
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

ROOT = Path(__file__).resolve().parents[2] / "apps/client/src"
RATE = 24000
HOP = RATE // 20  # 50 ms
FX, SONG = 0.6 * 0.52 * 10 ** (4.33 / 20), 0.5**2 * 10 ** (6.53 / 20)
PHONE = butter(2, [300, 9000], "bandpass", fs=RATE, output="sos")


@lru_cache(None)
def recording(name):
    path = next(ROOT.rglob(name))
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", str(path), "-ac", "1", "-ar",
         str(RATE), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32)


def rms(x):
    n = len(x) // HOP
    return np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-14)


def db(v):
    return 20 * np.log10(np.maximum(v, 1e-7))


@lru_cache(None)
def heard_for(name):
    """Seconds until it has died away: 26 dB under its loudest 50 ms."""
    level = rms(sosfilt(PHONE, recording(name)))
    loud = np.nonzero(level > level.max() * 0.05)[0]
    return (loud[-1] + 1) * HOP / RATE


def played(s):
    x = recording(s["file"])
    if s["pitch"] != 1:
        x = np.interp(np.arange(0, len(x) - 1, s["pitch"]), np.arange(len(x)), x)
    if s["cut"]:
        x = x[: int(s["cut"] * RATE)].copy()
        n = min(len(x), RATE // 20)
        x[-n:] *= np.linspace(1, 0, n)
    return x * s["level"] * FX


def mix(comic):
    n = int(comic["ms"] / 1000 * RATE) + RATE
    out = {k: np.zeros(n, np.float32) for k in ("beds", "sounds", "songs")}
    for s in comic["sounds"]:
        x, at = played(s), int(s["at"] / 1000 * RATE)
        if at < n:
            out["sounds"][at : at + len(x)] += x[: n - at]
    for b in comic["beds"]:
        a, z = int(b["at"] / 1000 * RATE), int(b["until"] / 1000 * RATE)
        for layer in b["layers"]:
            x = np.resize(recording(layer["file"]), z)[a:z]
            band = butter(2, [layer["above"], min(layer["below"], RATE * 0.49)],
                          "bandpass", fs=RATE, output="sos")
            out["beds"][a:z] += sosfilt(band, x) * layer["level"] * FX
    for s in comic["songs"]:
        a, z = int(s["at"] / 1000 * RATE), min(n, int(s["until"] / 1000 * RATE))
        x = recording(s["file"])[int(s["from"] * RATE) :][: z - a]
        out["songs"][a : a + len(x)] += x * s["level"] * SONG
    return out


def together(comic, spans, steps):
    """How many of `spans` sound at once, every 50 ms."""
    n = np.zeros(steps)
    for a, z in spans:
        n[int(a * 20) : max(int(a * 20) + 1, int(z * 20))] += 1
    return n


def measure(comic):
    stems = mix(comic)
    level = {k: db(rms(sosfilt(PHONE, v))) for k, v in stems.items()}
    steps = len(level["beds"])
    spans = [(s["at"] / 1000, s["at"] / 1000 +
              min(heard_for(s["file"]) / s["pitch"], s["cut"] or 99))
             for s in comic["sounds"]]
    at_once = together(comic, spans, steps)
    layers = np.zeros(steps)
    for b in comic["beds"]:
        if any(l["level"] for l in b["layers"]):
            layers[int(b["at"] / 50) : int(b["until"] / 50)] += len(b["layers"])
    song = level["songs"] > -70
    total = at_once + layers + song
    # (Nobody hears under -60 dB on a phone: silence counts as that.)
    full = np.maximum(-60, db(rms(sosfilt(PHONE, sum(stems.values())))))
    starts = np.array([s["at"] for s in comic["sounds"]]) / 1000
    windows = []
    for t in np.arange(0, comic["ms"] / 1000 - 2, 1):
        inside = [s for s in comic["sounds"] if t * 1000 <= s["at"] < t * 1000 + 4000]
        i, j = int(t * 20), int((t + 4) * 20)
        windows.append(dict(
            at=float(t), starts=len(inside), kinds=len({s["cue"] for s in inside}),
            most=int(total[i:j].max()), jump=float(full[i:j].max() - np.median(full[i:j])),
            cues=Counter(s["cue"] for s in inside).most_common(),
            panel=[p["key"] for p in comic["panels"] if p["at"] <= t * 1000 + 1000][-1]))
    places = [p["place"] for p in comic["panels"]]
    ends = int(comic["ms"] / 50)
    return dict(
        id=comic["id"], seconds=comic["ms"] / 1000, panels=len(comic["panels"]),
        starts=len(starts), kinds=dict(Counter(s["kind"] for s in comic["sounds"])),
        cues=dict(Counter(s["cue"] for s in comic["sounds"])),
        lettered=sum(1 for s in comic["sounds"] if s["lettered"] and s["kind"] in ("cue", "note")),
        three=float((total[:ends] >= 3).mean()), four=float((total[:ends] >= 4).mean()),
        most=int(total[:ends].max()), song=float(song[:ends].mean()),
        places=len(set(places) - {None}),
        changes=sum(a != b for a, b in zip(places, places[1:])),
        hushes=int((np.diff((layers[:ends] == 0).astype(int)) == 1).sum()),
        bed=float(np.median(level["beds"][:ends][layers[:ends] > 0])) if (layers[:ends] > 0).any() else None,
        cue_db=[dict(cue=s["cue"], kind=s["kind"], db=float(db(rms(sosfilt(PHONE, played(s)))).max()))
                for s in comic["sounds"]],
        swing=float(np.percentile(full[:ends], 98) - np.percentile(full[:ends], 25)),
        windows=windows)


def main(source, out):
    comics = json.load(open(source))
    json.dump([measure(c) for c in comics], open(out, "w"))


if __name__ == "__main__":
    main(*sys.argv[1:])
