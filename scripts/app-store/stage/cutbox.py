"""The box of a cut-out: all that is painted on it, its softest glow too, and
in it the body, which its size and its place on the floor are measured by."""
from dataclasses import dataclass

import numpy as np
from PIL import Image

BODY = 100       # the alpha a body's own pixels are over, and a glow's are not
AIR = 60         # px round the body that count as its size


@dataclass
class Cut:
    art: Image.Image                     # cropped to everything that is painted
    body: tuple[int, int, int, int]      # left, top, right, bottom of its size in art
    of: tuple[int, int, int, int]        # where that crop is in the picture it came from


def _box(mask):
    rows, cols = np.flatnonzero(mask.any(axis=1)), np.flatnonzero(mask.any(axis=0))
    return int(cols[0]), int(rows[0]), int(cols[-1]) + 1, int(rows[-1]) + 1


def edge_alpha(im):
    """The strongest alpha on a picture's own four edges: 0 when nothing is cut off."""
    a = np.asarray(im)[..., 3]
    return int(max(a[0].max(), a[-1].max(), a[:, 0].max(), a[:, -1].max()))


def measured(im, name):
    """The cut-out cropped with room for all of its glow, and its body's box."""
    a = np.asarray(im)[..., 3]
    if not (a > BODY).any():
        raise SystemExit(f"{name}: an empty cut-out")
    if edge_alpha(im):
        raise SystemExit(f"{name}: painted up to its own edge (alpha {edge_alpha(im)}), so a glow may be cut off: draw it with empty room all round")
    l, t, r, b = _box(a > BODY)
    l, t, r, b = max(0, l - AIR), max(0, t - AIR), min(im.width, r - 1 + AIR), min(im.height, b + 1)
    gl, gt, gr, gb = _box(a > 0)
    # One empty px past the last painted one: the picture ends in nothing.
    left, top, right, bottom = min(l, gl - 1), min(t, gt - 1), max(r, gr + 1), max(b, gb + 1)
    of = left, top, right, bottom
    return Cut(im.crop(of), (l - left, t - top, r - left, b - top), of)
