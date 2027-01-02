"""How well champions stand out from the Plaza's ground, for two pictures of it
(the courts' own measure, court-blender/look/contrast.py).

  python stand_out.py <champions' pictures> <work> <today's ground> <new ground> <part> [<part> ...]

The champions' pictures come from court-blender/look/champions.spec.ts, <work>
holds layout.json and each modeled part's window (<part>-meta.json). For each
kind of ground: how much its lightness varies within a champion's size ("busy"), the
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
IN = 60        # px inside a part: past where it melts into the ground round it
CURB = 12      # px the pitch's numbers keep from its curb and its strips


def grounds(work, part):
    """Which of the part's px are grass, path, square, track, pitch and stage."""
    from plaza.where import Map
    with open(os.path.join(work, "layout.json")) as f:
        where = Map(json.load(f))
    with open(os.path.join(work, part + "-meta.json")) as f:
        x0, x1, y0, y1 = json.load(f)["window"]
    x, y = np.meshgrid(np.arange(x0 + IN, x1 - IN, dtype=np.float32), np.arange(y0 + IN, y1 - IN, dtype=np.float32))
    out, inner = where.track(x, y)
    square = where.layout["square"]
    masks = {"grass": (where.meadow(x, y) > 14) & (inner < 0) & (where.pitch(x, y) > 40), "path": where.path(x, y) < -8,
             "square": (where.square(x, y) < square["rx"] - 20) & (where.square(x, y) > FOUNTAIN), "track": (out < -4) & (inner < -4),
             "pitch": where.pitch(x, y) < -28 - CURB, "stage": where.stage(x, y) < -4}
    masks["path"] &= ~(where.square(x, y) < square["rx"] + 14)
    return (x + BORDER).astype(int), (y + BORDER).astype(int), masks


def together(parts):
    """Every part's px in one list, each kind's mask beside them."""
    flat = lambda pick: np.concatenate([pick(p).ravel() for p in parts])
    return flat(lambda p: p[0]), flat(lambda p: p[1]), {k: flat(lambda p: p[2][k]) for k in parts[0][2]}


def seen(picture, x, y):
    """The picture's colors at these px, and how far each one's lightness is
    from what lies round it."""
    whole = lab(np.asarray(Image.open(picture).convert("RGB"), float) / 255).astype(np.float32)
    return whole[y, x], (whole[..., 0] - nd.gaussian_filter(whole[..., 0], FIGHTER))[y, x]


def main(cast, work, today, new, *parts):
    people = bodies(cast)
    x, y, masks = together([grounds(work, part) for part in parts])
    print(f"{'':10}{'busy':>14}{'closest champion':>34}{'white word':>16}   (today, new)")
    looks = [seen(picture, x, y) for picture in (today, new)]
    for name, mask in ((name, mask) for name, mask in masks.items() if mask.any()):
        busy, near, word = [], [], []
        for color, rough in looks:
            busy.append(f"{rough[mask].std():.1f}")
            apart = lambda c: np.sqrt(((color[mask] - c) ** 2).sum(-1)).mean()
            who = min(people, key=lambda c: apart(people[c]))
            near.append(f"{apart(people[who]):.1f} {who}")
            word.append(f"{apart(np.array([100.0, 0, 0])):.1f}")
        print(f"{name:10}{' '.join(busy):>14}{', '.join(near):>34}{' '.join(word):>16}")


if __name__ == "__main__":
    main(*sys.argv[1:])
