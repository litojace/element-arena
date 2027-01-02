"""What the fire throws on the hearth: gold on the pot's underside, on the
soot behind and on the hearthstone before it. A picture of its own, since it
flickers (story-scenery.css).

  python3 -m soup_hearth.glow <work folder>   (from scripts/comic-blender; then ship.py)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from noise import mix, rgb, smooth  # noqa: E402

BOX = (1030, 520, 600, 260)  # its part of the frame: x, y, width, height
SCALE = 0.8                  # px for each of the frame's units
FIRE = (1330, 690)           # its middle
STONE = 732                  # where the hearthstone begins
# The pot's underside, below its lower band.
BELLY = ((1222, 583), (1230, 592), (1250, 606), (1278, 618), (1330, 624), (1384, 618), (1412, 606), (1434, 592), (1444, 583))


def glow():
    """Its colour and how much it hides, over its own box."""
    left, top, w, h = BOX
    y, x = np.mgrid[0:round(h * SCALE), 0:round(w * SCALE)].astype(np.float32) / SCALE
    x, y = x + left, y + top
    behind = 0.34 * smooth(1, 0, np.hypot((x - FIRE[0]) / 285, (y - FIRE[1]) / 160)) * smooth(STONE + 1, STONE - 1, y)
    stone = 0.42 * smooth(1, 0, np.hypot((x - FIRE[0]) / 260, (y - STONE) / 44)) * smooth(STONE - 1, STONE + 1, y)
    foot = np.interp(x[0], *zip(*BELLY), left=0, right=0)[None]
    under = 0.62 * smooth(1, 0.1, np.hypot((x - FIRE[0]) / 118, (y - 626) / 46)) * smooth(0.5, -1.5, y - foot) * smooth(580, 590, y)
    hides = 1 - (1 - behind) * (1 - stone) * (1 - under)
    return np.dstack([mix(rgb("#ff8a2c"), rgb("#ffc458"), smooth(0.1, 0.6, hides)), hides])


def main():
    work = sys.argv[1]
    frame = np.zeros((round(900 * SCALE), round(3600 * SCALE), 4), np.float32)
    x, y = (round(v * SCALE) for v in BOX[:2])
    art = glow()
    frame[y:y + art.shape[0], x:x + art.shape[1]] = art
    os.makedirs(work, exist_ok=True)
    Image.fromarray((np.clip(frame, 0, 1) * 255 + 0.5).astype(np.uint8)).save(os.path.join(work, "panel-glow.png"))


if __name__ == "__main__":
    main()
