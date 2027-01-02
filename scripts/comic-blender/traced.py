"""Pictures cut out of another picture of their place along an outline, as the
place's pictures.py lists them (TRACED): the near side of a thing painted in a
backdrop, laid over whoever is in it. Cut from the shipped picture itself, so
what lies over it is that picture, point for point.

ship.py cuts them each time. By hand, after only an outline changed:
  python traced.py <place> ...
"""
import importlib
import os
import sys

from PIL import Image, ImageDraw, ImageFilter

import made_from

# The outline is drawn this many times finer, and softened this much there.
FINE, SOFT = 5, 2.2
QUALITY = 90


def cut_along(im, outline):
    """What of a whole frame's picture is inside the outline (units of
    3600 x 900), and where: its left, top, right and bottom, in its points."""
    k = im.width / 3600
    points = [(x * k, y * k) for x, y in outline]
    left, top = (int(min(p[i] for p in points)) - 3 for i in (0, 1))
    w, h = (int(max(p[i] for p in points)) + 4 - start for i, start in ((0, left), (1, top)))
    mask = Image.new("L", (w * FINE, h * FINE), 0)
    ImageDraw.Draw(mask).polygon([((x - left) * FINE, (y - top) * FINE) for x, y in points], fill=255)
    out = im.convert("RGBA").crop((left, top, left + w, top + h))
    out.putalpha(mask.filter(ImageFilter.GaussianBlur(SOFT)).resize((w, h), Image.LANCZOS))
    box = out.getbbox()
    return out.crop(box), (left + box[0], top + box[1], left + box[2], top + box[3])


def trace(place, out=made_from.GAME):
    """Cuts and saves a place's traced pictures, and tells their spots."""
    pictures = importlib.import_module(place + ".pictures")
    for name, (source, outline) in getattr(pictures, "TRACED", {}).items():
        path = os.path.join(out, source + ".webp")
        if not os.path.exists(path):
            print(f"{name}: no {source}.webp to cut it from, left out")
            continue
        whole = Image.open(path)
        im, (left, top, right, bottom) = cut_along(whole, outline)
        im.save(os.path.join(out, name + ".webp"), quality=QUALITY, method=6)
        high = bottom - top
        aside = ((left + right) / 2 - whole.width / 2) / high
        print(f"{name}.webp  {im.width}x{im.height}  spot: x 50, aside {aside:.3f}, bottom {100 * (1 - bottom / whole.height):.3f}, height {100 * high / whole.height:.3f}")


if __name__ == "__main__":
    for name in sys.argv[1:]:
        trace(name)
        made_from.note(name)
