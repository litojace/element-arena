"""What lies flat in the roof: drains, bolted hatches, and the cables that feed
the rails. Nothing here stands up: people walk over all of it."""
import courtkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P

SQUASH = 0.65
# Drains and hatches by the middle of each: x, y, how wide (px).
DRAINS = (238, 236, 34), (1372, 634, 34), (566, 716, 34), (1206, 338, 34)
HATCHES = (150, 470, 74), (1452, 408, 74), (800, 742, 74)
# Each cable from point to point.
CABLES = ((-30, 268), (150, 262), (330, 268), (506, 250)), ((-30, 684), (170, 676), (350, 658), (506, 650)), ((1094, 250), (1280, 262), (1430, 292), (1630, 290)), ((1094, 650), (1290, 688), (1450, 692), (1630, 704))


def box(x, y, cx, cy, half, deep):
    """How far inside a rectangle a point lies (px across)."""
    return np.minimum(half - np.abs(x - cx), (deep - np.abs(y - cy)) / SQUASH)


def framed(x, y, colour, inside):
    """A steel frame sunk in the slab: dark round it, light on its near lip."""
    colour = mix(colour, rgb(P.JOINT), 0.55 * smooth(-5, 0, inside) * (inside < 0))
    return mix(colour, rgb(P.PLATE), smooth(-0.6, 0.6, inside))


def drain(x, y, colour, cx, cy, wide):
    """A square grate, its slots dark, the wet that runs to it."""
    away = np.hypot(x - cx, (y - cy) / SQUASH)
    colour = mix(colour, rgb(P.DAMP), 0.45 * smooth(wide * 2.1, wide * 0.6, away))
    inside = box(x, y, cx, cy, wide / 2, wide / 2 * SQUASH)
    colour = framed(x, y, colour, inside)
    slot = np.abs(((x - cx) / 5.2 + 0.5) % 1 - 0.5)
    return mix(colour, rgb(P.CHANNEL), 0.92 * smooth(3.0, 3.8, inside) * smooth(0.30, 0.20, slot))


def hatch(x, y, colour, cx, cy, wide):
    """A steel lid: raised bars in a weave, four bolts, a grip at one side."""
    half, deep = wide / 2, wide / 2 * SQUASH * 0.72
    inside = box(x, y, cx, cy, half, deep)
    colour = framed(x, y, colour, inside)
    u, v = (x - cx) / 7.5, (y - cy) / (7.5 * SQUASH)
    i, j = np.floor(u), np.floor(v)
    a, b = u - i - 0.5, v - j - 0.5
    way = np.where((i + j) % 2 == 0, 1, -1)
    bar = smooth(0.17, 0.09, np.abs(a - way * b) * 0.7) * smooth(0.36, 0.28, np.abs(a + way * b) * 0.7)
    lid = smooth(5, 6, inside)
    colour = mix(colour, rgb(P.PLATE_LIT), 0.42 * lid * bar)
    colour = mix(colour, rgb(P.CHANNEL), 0.75 * smooth(1.1, 0.3, np.abs(inside - 4.2)))
    for side in (-1, 1):
        for end in (-1, 1):
            r = np.hypot(x - cx - side * (half - 9), (y - cy - end * (deep - 6)) / SQUASH)
            colour = mix(mix(colour, rgb(P.CHANNEL), smooth(3.6, 2.8, r)), rgb(P.LIP), smooth(2.4, 1.6, r) * 0.8)
    grip = np.maximum(np.abs(x - cx) - 9, np.abs(y - cy) / SQUASH - 2.6)
    return mix(colour, rgb(P.CHANNEL), 0.85 * smooth(1.2, 0, grip))


def cable(x, y, colour, points):
    """A thick rubber cable, held down by a taped strap here and there."""
    near, along = np.full(x.shape, 1e3, np.float32), np.zeros(x.shape, np.float32)
    done = 0.0
    points = smoothed(points)
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        dx, dy = bx - ax, (by - ay) / SQUASH
        long = np.hypot(dx, dy)
        px, py = x - ax, (y - ay) / SQUASH
        t = np.clip((px * dx + py * dy) / long ** 2, 0, 1)
        side = np.hypot(px - t * dx, py - t * dy) * np.sign(px * dy - py * dx)
        nearer = np.abs(side) < np.abs(near)
        near, along = np.where(nearer, side, near), np.where(nearer, done + t * long, along)
        done += long
    colour = mix(colour, rgb(P.JOINT), 0.42 * smooth(9, 4, np.abs(near - 2)))
    colour = mix(colour, rgb(P.RUBBER), smooth(5.4, 4.0, np.abs(near)))
    colour = mix(colour, rgb(P.LIP), 0.45 * smooth(2.4, 0.5, np.abs(near - 1.4)))
    strap = smooth(5, 4, np.abs((along + 40) % 96 - 48)) * smooth(9, 8, np.abs(near))
    return mix(colour, rgb(P.YELLOW), 0.62 * strap)


def smoothed(points, n=8):
    """The same way with its corners rounded (Catmull-Rom)."""
    p = [points[0], *points, points[-1]]
    out = []
    for i in range(len(points) - 1):
        for t in (k / n for k in range(n)):
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(*p[i:i + 4])))
    return [*out, points[-1]]


def laid(x, y, colour, up):
    for points in CABLES:
        colour = cable(x, y, colour, points)
    for one in DRAINS:
        colour = drain(x, y, colour, *one)
    for one in HATCHES:
        colour = hatch(x, y, colour, *one)
    return colour, up
