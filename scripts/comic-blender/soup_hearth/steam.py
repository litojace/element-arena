"""One puff of the pot's steam, brushed (no model): narrow in the pot's mouth,
wider and softer as it rises. The game lets one out on each note, each a
little higher (backdrops/premiere-places.ts).

  python3 -m soup_hearth.steam <work folder>   (from scripts/comic-blender; then ship.py)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

import world_noise as wn  # noqa: E402
from noise import mix, rgb, smooth  # noqa: E402

BOX = (1400, 80, 240, 400)  # its part of the frame: x, y, width, height
SCALE = 1.6                 # px for each of the frame's units
LIGHT, SHADE, FIRELIT = "#fffaf0", "#cdbfb6", "#f3b98a"


def steam():
    """Its colour and how much it hides, over its own box."""
    _, _, w, h = BOX
    y, x = np.mgrid[0:round(h * SCALE), 0:round(w * SCALE)].astype(np.float32) / SCALE
    t = 1 - y / h  # how far up it is
    sway = 20 * np.sin(t * 4.6 + 0.6) * t
    wide = 15 + 76 * smooth(0.02, 0.80, t) * smooth(1.06, 0.72, t) ** 0.5
    billow = wn.at(x, y, 58, 881, 4) - 0.5
    fine = wn.at(x, y, 20, 882, 3) - 0.5
    off = (x - w / 2 - sway) / wide
    body = smooth(1.02, 0.20, np.abs(off) + billow * (0.5 + 1.1 * t) + fine * 0.35)
    hides = body * smooth(0.0, 0.05, t) * smooth(0.985, 0.66, t + billow * 0.25) * (0.94 - 0.30 * t)
    # light from the window, on its right; the fire's from below
    round_ = smooth(-0.9, 0.7, off + billow * 1.6 + (t - 0.5) * 0.3)
    col = mix(rgb(SHADE), rgb(LIGHT), round_)
    col = mix(col, rgb(FIRELIT), smooth(0.34, 0.0, t) * 0.55)
    return np.dstack([col, hides])


def main():
    work = sys.argv[1]
    frame = np.zeros((round(900 * SCALE), round(3600 * SCALE), 4), np.float32)
    x, y = (round(v * SCALE) for v in BOX[:2])
    art = steam()
    frame[y:y + art.shape[0], x:x + art.shape[1]] = art
    os.makedirs(work, exist_ok=True)
    Image.fromarray((np.clip(frame, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, "panel-steam.png"))


if __name__ == "__main__":
    main()
