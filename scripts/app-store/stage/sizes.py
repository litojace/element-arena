"""How tall each figure of an App Store picture is.

Every cut-out is drawn at one scale (cutouts.ts), so one `size` a picture sets
them all: a hat or a sitting pose makes a figure taller or shorter, and how
far off it stands does the rest (view.py). Nobody is sized by hand (owner,
1 Jan 2027: everybody's size by the perspective of where they stand); only a
boss, cut from its own poster, brings its `tall`.
"""
import os

import numpy as np
from cutbox import BODY, measured
from PIL import Image

DRAWING = 1632    # px a champion's whole drawing has in its cut-out (HIGH in cutouts.ts)
SOLE = .06        # the lowest part of a body that touches the ground, of its height


def soles(cut):
    """Where a cut-out touches the ground: the middle of its soles from the
    middle of its body, and half their width, both of its body's height."""
    left, top, right, bottom = cut.body
    tall = bottom - top
    low = np.asarray(cut.art)[round(bottom - SOLE * tall):bottom, left:right, 3] > BODY
    across = np.flatnonzero(low.any(axis=0))
    first, last = int(across[0]), int(across[-1]) + 1
    return ((first + last) / 2 - (right - left) / 2) / tall, (last - first) / 2 / tall


def _figure(f, size, cuts):
    path = os.path.join(cuts, f["cut"] + ".png")
    if not os.path.exists(path):
        raise SystemExit(f"no cut-out {path} (cutouts.ts makes them)")
    cut = measured(Image.open(path).convert("RGBA"), f["cut"])
    left, top, right, bottom = cut.body
    middle, half = soles(cut)
    return {
        "tall": size * (bottom - top) / DRAWING,
        "wide": (right - left) / (bottom - top),
        "soles": (-middle if f.get("flip") else middle, half),
        **f,
    }


def sized(shot, cuts):
    """The picture's data with every figure's `tall` in the world's units, and
    how `wide` it and its `soles` are, in parts of that."""
    return {**shot, "figures": [_figure(f, shot["size"], cuts) for f in shot["figures"]]}
