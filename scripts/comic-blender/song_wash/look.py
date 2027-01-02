"""Some drawings over the beach they belong to, as the game puts them.

  python3 -m song_wash.look <work folder> <out.jpg> [ms ...]   (from scripts/comic-blender)
"""
import glob
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import cv2  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from shallows_water import brush  # noqa: E402

PAINTED = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..", "..", "apps", "client", "src", "story", "comic", "scenery", "painted")


def main():
    work, out, *times = sys.argv[1:]
    with open(os.path.join(work, "meta.json")) as f:
        meta = json.load(f)
    x0, x1, r0, r1 = meta["window"]
    beach = Image.open(os.path.join(PAINTED, "song-beach.webp")).convert("RGB")
    k = meta["scale"]
    beach = np.asarray(beach.resize((round(3600 * k), round(900 * k))), np.float32) / 255
    under = beach[round(r0 * k):round(r1 * k), round(x0 * k):round(x1 * k)]
    files = [os.path.join(work, f"t{int(t):+05d}-light.npy") for t in times] or sorted(
        glob.glob(os.path.join(work, "*-light.npy")), key=lambda p: int(os.path.basename(p)[1:-10]))
    cells = []
    for p in files:
        art = brush.painted(np.load(p), k, pen=0)
        h, w = min(art.shape[0], under.shape[0]), min(art.shape[1], under.shape[1])
        a = art[:h, :w, 3:]
        cell = np.ascontiguousarray(np.clip(art[:h, :w, :3] * a + under[:h, :w] * (1 - a), 0, 1) * 255).astype(np.uint8)
        cv2.putText(cell, os.path.basename(p)[1:-10], (8, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (180, 0, 0), 2)
        cells.append(cell)
    if len(cells) % 2:
        cells.append(np.zeros_like(cells[0]))
    sheet = np.vstack([np.hstack(cells[i:i + 2]) for i in range(0, len(cells), 2)])
    Image.fromarray(sheet).save(out, quality=88)


if __name__ == "__main__":
    main()
