"""How well champions stand out from the Plaza's ground, for two pictures of it
(the courts' own measure, court-blender/look/contrast.py).

  python stand_out.py <champions' pictures> <work> <today's ground> <new ground>

The champions' pictures come from court-blender/look/champions.spec.ts, <work>
holds layout.json and the render's window (ground-meta.json). For each kind of
ground: how much its lightness varies within a champion's size ("busy"), the
color distance to the champion closest to it, and to a white word.
"""
import json
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [os.path.join(HERE, "..", "court-blender", "look"), os.path.join(HERE, "..", "plaza-blender")]
from contrast import FIGHTER, bodies, lab  # noqa: E402

BORDER = 300   # px of the picture round the map
FOUNTAIN = 130 # px along the square's long side: the basin hides what is under it
IN = 60        # px inside the window: past where the new ground melts into today's


def grounds(work):
    """Which of the window's px are grass, path, square and track."""
    from plaza.where import Map
    with open(os.path.join(work, "layout.json")) as f:
        where = Map(json.load(f))
    with open(os.path.join(work, "ground-meta.json")) as f:
        x0, x1, y0, y1 = json.load(f)["window"]
    x, y = np.meshgrid(np.arange(x0 + IN, x1 - IN, dtype=np.float32), np.arange(y0 + IN, y1 - IN, dtype=np.float32))
    out, inner = where.track(x, y)
    square = where.layout["square"]
    masks = {"grass": (where.meadow(x, y) > 14) & (inner < 0) & (where.pitch(x, y) > 40), "path": where.path(x, y) < -8,
             "square": (where.square(x, y) < square["rx"] - 20) & (where.square(x, y) > FOUNTAIN), "track": (out < -4) & (inner < -4)}
    masks["path"] &= ~(where.square(x, y) < square["rx"] + 14)
    return (x + BORDER).astype(int), (y + BORDER).astype(int), masks


def main(cast, work, *pictures):
    people = bodies(cast)
    x, y, masks = grounds(work)
    print(f"{'':10}{'busy':>14}{'closest champion':>34}{'white word':>16}   (today, new)")
    looks = [lab(np.asarray(Image.open(p).convert("RGB"), float)[y, x] / 255) for p in pictures]
    for name, mask in masks.items():
        busy, near, word = [], [], []
        for ground in looks:
            busy.append(f"{(ground[..., 0] - nd.gaussian_filter(ground[..., 0], FIGHTER))[mask].std():.1f}")
            apart = lambda c: np.sqrt(((ground[mask] - c) ** 2).sum(-1)).mean()
            who = min(people, key=lambda c: apart(people[c]))
            near.append(f"{apart(people[who]):.1f} {who}")
            word.append(f"{apart(np.array([100.0, 0, 0])):.1f}")
        print(f"{name:10}{' '.join(busy):>14}{', '.join(near):>34}{' '.join(word):>16}")


if __name__ == "__main__":
    main(*sys.argv[1:5])
