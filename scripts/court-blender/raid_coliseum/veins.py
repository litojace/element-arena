"""Where the ram has charged the pillars, the floor split, and amber welled up
in the cracks: a few thin veins from the foot of some of them, soon run out."""
import math

import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

import world_noise as wn

from . import palette as P

F = np.float32
SQUASH = 0.65
# Which pillars (as the layout lists them), which side was struck (degrees
# round, 0 is right, 90 toward us), and how far the longest vein runs (px).
STRUCK = (0, 155, 150), (1, 20, 170), (3, -30, 130), (4, 65, 120)


def _lines(layout):
    """Every vein as short straight pieces: from, to, and how wide at each end."""
    r, out = np.random.default_rng(12), []

    def grow(x, y, way, long, wide, forks):
        gone = 0.0
        while gone < long:
            step = float(r.uniform(12, 30))
            way += float(r.uniform(-0.55, 0.55))
            nx, ny = x + math.cos(way) * step, y + math.sin(way) * step
            a, b = (wide * max(0.0, 1 - at / long) ** 0.7 for at in (gone, gone + step))
            out.append((x, y, nx, ny, a, b))
            x, y, gone = nx, ny, gone + step
            if forks and r.random() < 0.16:
                grow(x, y, way + float(r.choice((-1, 1)) * r.uniform(0.5, 1.0)), (long - gone) * 0.6, b * 0.75, forks - 1)

    for which, side, far in STRUCK:
        o = layout["cover"][which]
        deep = 34 / SQUASH
        cx, cy = o["x"] + o["w"] / 2, (o["y"] + o["h"]) / SQUASH - deep / 2
        for k in range(4):
            way = math.radians(side + (k - 1.5) * 34 + float(r.uniform(-8, 8)))
            # From inside its foot, so that every vein comes out from under it.
            grow(cx + math.cos(way) * o["w"] * 0.42, cy + math.sin(way) * deep * 0.42, way, far * (0.62, 1, 0.8, 0.5)[k], 2.5, 1)
    return out


_made = {}


def veins(x, y, layout, colour, up):
    """The floor with its veins: the crack, and the amber in it."""
    key = str(layout["cover"])
    if key not in _made:
        _made[key] = _lines(layout)
    deep = y / SQUASH
    inside = np.full(x.shape, -9.0, F)
    x0, x1, y0, y1 = x.min(), x.max(), deep.min(), deep.max()
    for ax, ay, bx, by, a, b in _made[key]:
        if max(ax, bx) < x0 - 9 or min(ax, bx) > x1 + 9 or max(ay, by) < y0 - 9 or min(ay, by) > y1 + 9:
            continue
        # Only the few points round a piece are asked.
        near = np.s_[np.searchsorted(deep[:, 0], min(ay, by) - 9):np.searchsorted(deep[:, 0], max(ay, by) + 9), np.searchsorted(x[0], min(ax, bx) - 9):np.searchsorted(x[0], max(ax, bx) + 9)]
        px, py = x[near] - ax, deep[near] - ay
        t = np.clip((px * (bx - ax) + py * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1)
        inside[near] = np.maximum(inside[near], (a + (b - a) * t) - np.hypot(px - (bx - ax) * t, py - (by - ay) * t))
    # Thick here and thin there, as it ran.
    inside = inside + (wn.at(x, deep, 17, 761, 2) - 0.62) * 3.4
    crack = smooth(-3.4, -0.6, inside)
    colour = mix(colour, rgb(P.CRACK), 0.75 * crack)
    colour = mix(colour, rgb(P.VEIN), smooth(-1.3, 1.1, inside))
    colour = mix(colour, rgb(P.VEIN_LIT), 0.7 * smooth(0.4, 1.7, inside))
    return colour, up - 1.6 * crack + 0.3 * smooth(-1.2, 1.6, inside)
