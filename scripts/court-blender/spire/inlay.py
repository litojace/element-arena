"""Thin metal let into a platform's slabs: how far points lie from a line of
straight stretches, whether they lie inside a closed one, and where they lie on
pieces set round the seal."""
import courtkit  # noqa: F401
import numpy as np
from noise import smooth

from .paving import SEAT, SQUASH, noise


def round_the_ring(x, y, many, start=0.0):
    """`many` pieces set evenly round the rune ring, each pointing away from it:
    which one a point belongs to, how far it is off its middle line and how far
    out from the ring (px of ground)."""
    dx, dy = np.broadcast_arrays(x - 800, (y - 450) / SQUASH)
    rho, turn = np.hypot(dx, dy), np.arctan2(dy, dx) - start
    step = 2 * np.pi / many
    k = np.round(turn / step)
    return k.astype(int) % many, (turn - k * step) * rho, rho - SEAT


def left_of(x, y, seed, much=0.5):
    """How much of an old inlay is still there: worn through in patches."""
    return 1 - 0.85 * smooth(much + 0.06, much + 0.16, noise(x, y, 46, seed, 3))


def along(u, v, points):
    """How far each point lies from the line through `points`."""
    far = np.full(np.broadcast(u, v).shape, np.inf)
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        dx, dy = bx - ax, by - ay
        t = np.clip(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy), 0, 1)
        far = np.minimum(far, np.hypot(u - ax - t * dx, v - ay - t * dy))
    return far


def within(u, v, points):
    """Whether each point lies inside the closed line through `points`."""
    inside = np.zeros(np.broadcast(u, v).shape, bool)
    for (ax, ay), (bx, by) in zip(points, points[1:]):
        if ay != by:
            inside ^= ((ay > v) != (by > v)) & (u < ax + (v - ay) * (bx - ax) / (by - ay))
    return inside


def rounded(points, steps=6):
    """A closed curve through `points`, as short straight stretches. A point with
    a third value keeps its corner."""
    n, out = len(points), []
    for k in range(n):
        a, b, c, d = (points[(k + i) % n] for i in (-1, 0, 1, 2))
        p, q = np.array(b[:2], float), np.array(c[:2], float)
        out_of = (q - p) if len(b) > 2 else (q - np.array(a[:2])) / 2
        in_to = (q - p) if len(c) > 2 else (np.array(d[:2]) - p) / 2
        for t in np.arange(steps) / steps:
            out.append((2 * t ** 3 - 3 * t ** 2 + 1) * p + (t ** 3 - 2 * t ** 2 + t) * out_of + (3 * t ** 2 - 2 * t ** 3) * q + (t ** 3 - t ** 2) * in_to)
    return [tuple(p) for p in [*out, out[0]]]
