"""Packs the painted drawings on one sheet and writes down where each lies:
what the game plays (apps/client/src/story/comic/drawn-water.ts).

  python -m shallows_water.sheet <work folder> [--low]   (from scripts/comic-blender)
"""
import argparse
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from shallows_water import breaker, brush, stage  # noqa: E402
from shallows_water.drawings import CLIPS, LOW, STILL  # noqa: E402

F = np.float32
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "..", "apps", "client", "src", "story", "comic", "scenery", "drawn")
WIDE = 2048  # the sheet's width, px
GAP = 2
SEEN = 3 / 255  # paler than this is nothing


def name_of(t):
    return f"t{t:+05d}"


def small(light, k):
    """A render shrunk to the sheet's scale: its colours are already weighed
    by how much they hide."""
    size = round(light.shape[1] * k), round(light.shape[0] * k)
    return cv2.resize(light.astype(F), size, interpolation=cv2.INTER_AREA) if k < 1 else light.astype(F)


def trimmed(picture):
    """What there is of a picture, and where it begins (column, row)."""
    there = picture[..., 3] > SEEN
    rows, cols = np.flatnonzero(there.any(1)), np.flatnonzero(there.any(0))
    r, c = slice(rows[0], rows[-1] + 1), slice(cols[0], cols[-1] + 1)
    return picture[r, c], (int(c.start), int(r.start))


def packed(sizes):
    """Where each (w, h) goes on shelves, tallest first, and how high it all is."""
    spots, x, y, shelf = {}, 0, 0, 0
    for i in sorted(range(len(sizes)), key=lambda i: -sizes[i][1]):
        w, h = sizes[i]
        if x + w > WIDE:
            x, y, shelf = 0, y + shelf + GAP, 0
        spots[i] = x, y
        x, shelf = x + w + GAP, max(shelf, h)
    return [spots[i] for i in range(len(sizes))], y + shelf


def way(t):
    """Where the wave's middle stands at t ms, in the picture's units, and how
    large a champion shows there: what a drawing is carried along by."""
    x, y = stage.place(np.zeros(1), np.array([float(breaker.RUN(t / 1000)) - 0.3]))
    unit, row, away = stage.PANEL.seen(x[0], y[0], 0.0)
    return [round(float(v), 2) for v in (unit, row, stage.PANEL.focal / away)]


def main():
    a = argparse.ArgumentParser()
    a.add_argument("work")
    a.add_argument("--scale", type=float, default=0.64, help="px for each of the picture's units (900 to a panel's height)")
    a.add_argument("--low", action="store_true", help="the sheet of a phone on Low graphics")
    a.add_argument("--quality", type=int, default=80)
    o = a.parse_args()
    with open(os.path.join(o.work, "meta.json")) as f:
        meta = json.load(f)
    x0, _, r0, _ = meta["window"]
    hit_unit, hit_row, _ = stage.PANEL.seen(*stage.HIT, 0.0)
    cels, clips = [], {}
    for clip, it in CLIPS.items():
        times = LOW[clip] if o.low else it.at
        clips[clip] = {"first": len(cels), "count": len(times), "glides": it.glides}
        for t in times:
            picture = brush.painted(small(np.load(os.path.join(o.work, name_of(t) + "-light.npy")), o.scale / meta["scale"]), o.scale)
            cut, (left, top) = trimmed(picture)
            unit, row, big = way(t)
            cels.append(dict(at=t, cut=cut, left=round(left / o.scale + x0 - hit_unit, 2), top=round(top / o.scale + r0 - hit_row, 2),
                             way=[round(unit - hit_unit, 2), round(row - hit_row, 2), big], melts=t >= it.melts_from))
    spots, tall = packed([(c["cut"].shape[1], c["cut"].shape[0]) for c in cels])
    sheet = np.zeros((tall, WIDE, 4), F)
    notes = []
    for c, (x, y) in zip(cels, spots):
        h, w = c["cut"].shape[:2]
        sheet[y:y + h, x:x + w] = c["cut"]
        notes.append(dict(at=c["at"], x=x, y=y, w=w, h=h, left=c["left"], top=c["top"], way=c["way"], **({"melts": True} if c["melts"] else {})))
    os.makedirs(OUT, exist_ok=True)
    name = "shallows-breaker" + ("-low" if o.low else "")
    path = os.path.join(OUT, name + ".webp")
    Image.fromarray((np.clip(sheet, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, quality=o.quality, method=6, alpha_quality=90)
    with open(os.path.join(OUT, name + ".json"), "w") as f:
        json.dump(dict(scale=o.scale, still=[n["at"] for n in notes].index(STILL), clips=clips, drawings=notes), f, indent=1)
        f.write("\n")
    print(f"{name}: {len(notes)} drawings, {WIDE} x {tall}, {os.path.getsize(path) / 1024:.0f} KB, {WIDE * tall * 4 / 1e6:.1f} MB decoded")


if __name__ == "__main__":
    main()
