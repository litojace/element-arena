"""What is painted on the ground to be read: where to stand for a photo."""
import math

import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb
from PIL import Image, ImageDraw
from scipy import ndimage as nd

# The Photo Spot's ring, as plaza-ground-paint.ts ("photo spot pad") has it.
RING = dict(down=30, rx=74, ry=40, wide=2.6, dashes=23)
OCHRE = "#96703a"
FINE = 4            # drawn so many times larger, then made small


def ring(color, x, y):
    """A dashed oval of ochre paint round the spot at `x`, `y` (the picture's
    px), its middle a little paler, worn where the stones stand up."""
    rx, ry = RING["rx"], RING["ry"]
    w, h = 2 * rx + 12, 2 * ry + 12
    left, top = round(x - w / 2), round(y + RING["down"] - h / 2)
    line, pad = Image.new("L", (w * FINE, h * FINE)), Image.new("L", (w * FINE, h * FINE))
    box = [6 * FINE, 6 * FINE, (w - 6) * FINE, (h - 6) * FINE]
    ImageDraw.Draw(pad).ellipse(box, fill=255)
    at = lambda a: ((w / 2 + rx * math.cos(a)) * FINE, (h / 2 + ry * math.sin(a)) * FINE)
    step = math.tau / RING["dashes"]
    for i in range(RING["dashes"]):
        ImageDraw.Draw(line).line([at((i + k / 20) * step) for k in range(11)], fill=255, width=round(RING["wide"] * FINE))
    line, pad = (np.asarray(m.resize((w, h), Image.LANCZOS), np.float32) / 255 for m in (line, pad))
    here = np.s_[top:top + h, left:left + w]
    light = color[here].mean(-1)
    worn = np.clip(0.86 - 1.6 * np.maximum(light - nd.gaussian_filter(light, 6), 0), 0.5, 1)
    out = color.copy()
    out[here] = mix(mix(color[here], np.float32((1, 1, 1)), pad * 0.10), rgb(OCHRE), line * worn)
    return out
