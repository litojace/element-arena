"""The big screen's own dots, and the shed's light on its glass: they lie over
whoever is on it, so they go under the picture that stands before them."""
from PIL import Image, ImageDraw, ImageFilter

from .big_screen import GLASS

NIGHT, CREAM = (20, 22, 48), (241, 228, 200)


def dots(size):
    k = size[0] / 3600 * 2                                   # drawn twice as large
    x, y, w, h = GLASS
    full = (size[0] * 2, size[1] * 2)
    grid = Image.new("L", full, 0)
    d = ImageDraw.Draw(grid)
    for row in range(y, y + h, 8):
        d.rectangle((x * k, row * k, (x + w) * k, (row + 2.6) * k), fill=50)
    for unit in range(x, x + w, 8):
        d.rectangle((unit * k, y * k, (unit + 2.6) * k, (y + h) * k), fill=42)
    sheen = Image.new("L", full, 0)
    d = ImageDraw.Draw(sheen)
    for near, wide, much in ((0.06, 0.16, 34), (0.26, 0.05, 24)):
        a, b = x + near * w, x + (near + wide) * w
        d.polygon([(a * k, y * k), (b * k, y * k), ((b - 0.16 * w) * k, (y + h) * k), ((a - 0.16 * w) * k, (y + h) * k)], fill=much)
    sheen = sheen.filter(ImageFilter.GaussianBlur(5 * k))
    pane = Image.new("L", full, 0)
    ImageDraw.Draw(pane).rounded_rectangle((x * k, y * k, (x + w) * k, (y + h) * k), 8 * k, fill=255)
    out = Image.new("RGBA", full, (0, 0, 0, 0))
    for colour, mask in ((NIGHT, grid), (CREAM, sheen)):
        layer = Image.new("RGBA", full, (*colour, 0))
        layer.putalpha(Image.composite(mask, Image.new("L", full, 0), pane))
        out.alpha_composite(layer)
    return out.resize(size, Image.LANCZOS)
