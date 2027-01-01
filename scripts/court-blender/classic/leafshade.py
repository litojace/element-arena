"""The shade bamboo throws on the boards: arching twigs, their leaves hanging
in threes, soft because they hang high. It comes in over the deck's corners
and leaves the middle nearly bare. Painted once, lying on the world's px."""
import math
from functools import lru_cache

import courtkit  # noqa: F401
import cv2
import numpy as np

F = np.float32
ROOM, FINE = 120, 1          # px round the court, picture px to a px
WIDE, DEEP = 1600 + 2 * ROOM, 900 + 2 * ROOM
SQUASH = 0.65
# Where a twig's shade begins (px), which way it goes (degrees, the ground's
# own, 0 to the right), how long, and how dark (0 to 1).
TWIGS = (
    (-60, 20, 24, 430, 1.0), (-70, 150, 8, 360, 0.9), (40, -40, 52, 330, 0.9), (-60, 330, -14, 250, 0.7),
    (1670, 560, 196, 430, 0.9), (1680, 700, 174, 470, 1.0), (1660, 860, 204, 380, 0.9), (1500, 960, 236, 330, 0.8),
    (1180, -30, 66, 300, 0.55), (1340, -40, 48, 270, 0.6), (360, 950, -58, 290, 0.55), (180, 960, -40, 330, 0.6),
    # Further in, where people fight: higher up, so fainter.
    (330, 250, 20, 300, 0.42), (1290, 640, 200, 320, 0.42), (640, 760, -20, 280, 0.36), (980, 130, 160, 280, 0.36),
)


def _leaf(sheet, x, y, way, long, dark):
    c, n = math.cos(way), math.sin(way)
    ring = [(0, 0), (0.25, -0.085), (0.55, -0.075), (1, 0), (0.55, 0.075), (0.25, 0.085)]
    pts = [((x + long * (c * t - n * h) + ROOM) * 8, (y + long * (n * t + c * h) * SQUASH + ROOM) * 8) for t, h in ring]
    cv2.fillPoly(sheet, [np.round(pts).astype(np.int32)], dark, cv2.LINE_AA, 3)


def _line(sheet, x0, y0, x1, y1, wide):
    a, b = (tuple(int(round((v + ROOM) * 8)) for v in p) for p in ((x0, y0), (x1, y1)))
    cv2.line(sheet, a, b, 1.0, wide, cv2.LINE_AA, 3)


@lru_cache(maxsize=1)
def _sheet():
    r = np.random.default_rng(71)
    out = np.zeros((DEEP, WIDE), F)
    for x, y, way, long, dark in TWIGS:
        sheet = np.zeros_like(out)
        way, bend = math.radians(way), float(r.uniform(-0.5, 0.5))
        step = 46
        n = round(long / step)
        px, py = x, y
        for k in range(n):
            a = way + bend * k / n
            qx, qy = px + step * math.cos(a), py + step * math.sin(a) * SQUASH
            _line(sheet, px, py, qx, qy, 2)
            out_way = a + (1 if k % 2 else -1) * float(r.uniform(0.35, 0.8)) * (k < n - 1)
            reach = float(r.uniform(16, 44))
            lx, ly = qx + reach * math.cos(out_way), qy + reach * math.sin(out_way) * SQUASH
            _line(sheet, qx, qy, lx, ly, 1)
            # A fan of leaves from one joint, the middle one the longest.
            turns = (-0.95, -0.42, 0.04, 0.55) if k % 3 else (-0.55, 0.0, 0.62)
            for turn in turns:
                _leaf(sheet, lx, ly, out_way + turn + float(r.uniform(-0.14, 0.14)), float(r.uniform(78, 104)) * (1 - 0.32 * abs(turn)), 1.0)
            px, py = qx, qy
        out = np.maximum(out, cv2.GaussianBlur(sheet, (0, 0), 2.6) * dark)
    return out


def shade(x, y):
    """How much of the sun the leaves take at each point, 0 to 1."""
    return cv2.remap(_sheet(), (x + ROOM).astype(F), (y + ROOM).astype(F), cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
