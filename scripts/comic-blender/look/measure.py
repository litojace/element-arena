"""How strong a backdrop is behind the cast, new beside today's: its lightness
and its fine detail (what a small blur takes away), at body height and at the
feet. New pictures should stay near today's, so that the cast stays clear.

  python3 look/measure.py <x0,x1> <picture,picture,…>    (from scripts/comic-blender)

The pictures are laid one over the other, the furthest first, as the comic
does; across and rows are in the panel's own units (3600x900).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).resolve().parent.parent
FOLDERS = {
    "today": HERE.parent.parent / "apps/client/src/story/comic/scenery/painted",
    "new": HERE / "painted",
}
ROWS = {"body": (480, 740), "feet": (740, 820)}
WHOLE = (2880, 720)
UNIT = WHOLE[0] / 3600


def stacked(folder, names):
    whole = Image.new("RGBA", WHOLE)
    for name in names:
        whole.alpha_composite(Image.open(folder / f"{name}.webp").convert("RGBA").resize(WHOLE))
    return np.asarray(whole.convert("L"), float) / 255


def fine(grey):
    soft = Image.fromarray((grey * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(4))
    return np.abs(grey - np.asarray(soft, float) / 255).mean()


def main(across, names):
    x0, x1 = (int(float(x) * UNIT) for x in across.split(","))
    for which, folder in FOLDERS.items():
        grey = stacked(folder, names.split(","))
        for part, (r0, r1) in ROWS.items():
            strip = grey[int(r0 * UNIT):int(r1 * UNIT), x0:x1]
            print(f"{which:5} {part}  light {strip.mean():.3f}  fine {fine(strip):.4f}")


if __name__ == "__main__":
    main(*sys.argv[1:])
