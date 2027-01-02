"""Puts the teapot's steam on its sheet, and notes what it was made from.

  python3 -m teapot_steam.sheet   (from scripts/comic-blender)
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import trailkit  # noqa: E402,F401
import made_from  # noqa: E402
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402

from teapot_steam import steam  # noqa: E402
from teapot_steam.pictures import QUALITY, SCALE, SHEET  # noqa: E402


def main():
    all_of_them = np.hstack([steam.drawing(n, SCALE) for n in range(steam.DRAWINGS)])
    file = os.path.join(made_from.GAME, SHEET + ".webp")
    picture = Image.fromarray((np.clip(all_of_them, 0, 1) * 255).round().astype(np.uint8), "RGBA")
    picture.save(file, quality=QUALITY, method=6)
    made_from.note("teapot_steam", made_from.GAME)
    print(f"{SHEET}.webp  {picture.width}x{picture.height}  {os.path.getsize(file) / 1024:.0f} KB")


if __name__ == "__main__":
    main()
