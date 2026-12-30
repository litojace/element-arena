"""Gives every act's tail to the soft chain:

    python scripts/series/tails/swing.py <folder> [act...]

reads <folder>/<act>.track.json (track.mts) and writes <act>.tail.json.
"""

import json
import sys
from pathlib import Path

import numpy as np
from soft_tail import FPS, Feel, Moment, SoftTail

HERE = Path(__file__).parent
DRAWN = json.loads((HERE / "drawn.json").read_text())
FEELS = json.loads((HERE / "feels.json").read_text())


def swung(track: dict) -> dict:
    who, view = track["drawn"].split()
    drawn = DRAWN["tails"][track["drawn"]]
    feel = dict(FEELS[who])
    if view == "up":
        # (From behind it hangs before its head, and hides nothing.)
        feel.pop("clear", None)
    tail = SoftTail(drawn, Feel(**feel), drawn["still"])
    moments = [
        Moment(it["x"], it["up"], np.array(it["told"]), it.get("hangs")) for it in track["roots"]
    ]
    return {
        "who": who,
        "view": view,
        "fps": FPS,
        "long": round(float(tail.long.sum()), 1),
        "half": [round(it, 2) for it in tail.half.tolist()],
        "frames": [as_told(it) for it in tail.play(moments)],
    }


def as_told(held) -> dict:
    """One frame as soft-tail.ts takes it, about the tail's root."""
    root = held.points[0]
    x = (held.points[:, 0] - root[0]).round(1).tolist()
    return {
        "bends": held.bends.round(1).tolist(),
        "points": (held.points - root).round(1).tolist(),
        "under": round(float(root[1]), 1),
        "touches": [[x[a], x[b]] for a, b in held.lies],
        "goes": [round(it, 1) for it in held.goes],
    }


def main(folder: str, *asked: str):
    tracks = sorted(Path(folder).glob("*.track.json"))
    if not tracks:
        raise SystemExit(f"{folder}: no *.track.json there; run track.mts first")
    for path in tracks:
        name = path.name.removesuffix(".track.json")
        if asked and name not in asked:
            continue
        out = swung(json.loads(path.read_text()))
        (path.parent / f"{name}.tail.json").write_text(json.dumps(out, separators=(",", ":")))
        print(f"{name}: {len(out['frames'])} frames")


if __name__ == "__main__":
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    main(*sys.argv[1:])
