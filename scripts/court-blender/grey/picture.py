"""A grey render as a picture, and the same with the layout's own numbers drawn
over it, to see that both agree.

  python picture.py <work folder>   ->  <work>/grey.png, <work>/grey-lines.png
"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
from game_view import GROUND_Y  # noqa: E402

LINES = dict(solid="#ff5a36", reach="#2ad1ff", rests="#ffd23a", seen="#7dff6a", court="#ffffff")


def main():
    work = sys.argv[1]
    with open(os.path.join(work, "layout.json")) as f:
        layout = json.load(f)
    with open(os.path.join(work, "grey-meta.json")) as f:
        meta = json.load(f)
    light = np.load(os.path.join(work, "grey-light.npy")).astype(np.float32)[..., :3].clip(0, 1)
    srgb = np.where(light <= 0.0031308, light * 12.92, 1.055 * light ** (1 / 2.4) - 0.055)
    picture = Image.fromarray((srgb * 255).round().astype(np.uint8))
    picture.save(os.path.join(work, "grey.png"))
    (x0, _, y0, _), k = meta["window"], meta["scale"]
    at = lambda x, y: ((x - x0) * k, (y - y0) * k)
    d = ImageDraw.Draw(picture)
    window = lambda w, tone, wide=2: d.rectangle((*at(w[0], w[2]), *at(w[1], w[3])), outline=LINES[tone], width=wide)

    def circle(s, r, tone):
        down = r * (GROUND_Y if s.get("flat") else 1)
        d.ellipse((*at(s["x"] - r, s["y"] - down), *at(s["x"] + r, s["y"] + down)), outline=LINES[tone], width=2)

    window(layout["windows"]["court"], "court")
    window(layout["seen"], "seen")
    for o in layout["cover"]:
        window((o["x"], o["x"] + o["w"], o["y"], o["y"] + o["h"]), "solid")
    for s in layout["marks"]:
        for r in {s.get("r") or 14, s.get("most") or s.get("r") or 14}:
            circle(s, r, "reach")
    for w in layout["rests"]:
        window(w, "rests")
    picture.save(os.path.join(work, "grey-lines.png"))


if __name__ == "__main__":
    main()
