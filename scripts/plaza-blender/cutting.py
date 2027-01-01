"""What both cuts use: a painted thing in its box with its edges clean, and
the shade under it."""
import os

import plazakit  # noqa: F401
import numpy as np
from PIL import Image
from render_plaza import file_name
from scipy import ndimage as nd

from plaza import seam

PER_PX = 2          # a sprite's pixels to one of the world's
FAINT = 2            # of 255: a point with no more cover than this is empty
RIM, RIM_TONE = 0.80, 0.42   # a crown's edge: how much it covers, how bright beside the leaves
SHADE = 0.28        # hub-art/ground-shadow.ts PLAZA_SHADOW_ALPHA


def halved(image, size):
    """Smaller, its color weighed by its cover, so no dark rim comes in."""
    a = np.asarray(image, np.float32) / 255
    a[..., :3] *= a[..., 3:]
    small = np.dstack([np.asarray(Image.fromarray(a[..., i]).resize(size, Image.LANCZOS)) for i in range(4)])
    small[..., :3] /= np.maximum(small[..., 3:], 1e-3)
    return np.clip(small, 0, 1)


def picture(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))


def oval_shade(shape, scale, x, y, rx, ry, soft):
    """How much of the light an overhead thing takes from the ground: a full
    middle whose rim eases out over `soft` px."""
    h, w = shape
    v, u = np.mgrid[0:h, 0:w].astype(np.float32) / scale
    inside = (1 - np.hypot((u - x) / rx, (v - y) / ry)) * min(rx, ry)
    t = np.clip(inside / soft + 0.5, 0, 1)
    return t * t * (3 - 2 * t)


def rimmed(a):
    """Leaves on a lawn: the whole crown, not each leaf, gets a soft edge in
    its own deep color, which also closes the pinholes in it."""
    whole = nd.gaussian_filter(a[..., 3], 2.0)
    under = np.clip((whole - 0.10) / 0.22, 0, 1) * RIM
    weight = np.maximum(nd.gaussian_filter(a[..., 3], 3.0), 1e-3)[..., None]
    deep = nd.gaussian_filter(a[..., :3] * a[..., 3:], (3.0, 3.0, 0)) / weight * RIM_TONE
    cover = a[..., 3] + under * (1 - a[..., 3])
    color = (a[..., :3] * a[..., 3:] + deep * (under * (1 - a[..., 3]))[..., None]) / np.maximum(cover, 1e-3)[..., None]
    return np.dstack([np.clip(color, 0, 1), cover])


def under_water(a):
    """The pond's bed as water shows it: sharp at the edge, softer and with
    less between light and dark the deeper it lies."""
    h, w = a.shape[:2]
    y, x = np.mgrid[:h, :w].astype(np.float32)
    deep = np.clip((0.95 - np.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2))) / 0.15, 0, 1)[..., None]
    lay = lambda soft: nd.gaussian_filter(a[..., :3] * a[..., 3:], (soft, soft, 0)) / np.maximum(nd.gaussian_filter(a[..., 3], soft), 1e-3)[..., None]
    dim = 0.45 * lay(1.5) + 0.55 * lay(9)
    return np.concatenate([a[..., :3] * (1 - deep) + dim * deep, a[..., 3:]], -1)


def sprite(layout, work, key):
    """A painted sprite in its box, `PER_PX` pixels to a px of the world."""
    s = layout["sprites"][key]
    size = round(s["w"] * PER_PX), round(s["h"] * PER_PX)
    a = halved(Image.open(os.path.join(work, file_name(key) + ".png")).convert("RGBA"), size)
    if key.startswith(("can:", "bush:")):
        a = rimmed(a)
    if key.startswith("pond-water:"):
        a = under_water(a)
    if key.startswith("can:"):
        a[..., 3] = seam.let_go(a[..., 3], s["ay"], s["ax"], PER_PX)
    return a


def trimmed(image, box):
    """A sprite's picture without the empty margin its box leaves round it,
    which a phone would keep in memory and draw with the rest, and where that
    part lies in the box: x, y, w, h in px of the world. One clear px stays
    round it, so its edge is as soft as it was when drawn smaller."""
    inked = image.getchannel("A").point(lambda v: 255 * (v > FAINT)).getbbox()
    left, top = (max(0, (at // PER_PX - 1) * PER_PX) for at in inked[:2])
    right, bottom = (min(end, (-(-at // PER_PX) + 1) * PER_PX) for at, end in zip(inked[2:], image.size))
    across, down = box["w"] / image.width, box["h"] / image.height
    place = (left * across, top * down, (right - left) * across, (bottom - top) * down)
    return image.crop((left, top, right, bottom)), [round(side, 3) for side in place]
