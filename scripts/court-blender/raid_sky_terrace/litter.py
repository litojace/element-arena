"""What a camp leaves on the floor's outer course: ash blown into the joints,
dry grass and tiny flowers in them, a few prints. Small, pale and flat; the
middle, where people fight, stays clear."""
import math
from functools import lru_cache

import courtkit  # noqa: F401
import cv2
import numpy as np
from noise import mix, rgb, smooth

from . import palette as P
from .columns import SQUASH, cells

F = np.float32
WIDE, DEEP = 1600, 900
# Drawn this much bigger, then shrunk: smooth edges.
FINE = 5
# How far in from the floor's edge it may lie (px).
COURSE = 140
# Who walked here: what left the print, from where, which way (degrees), how many steps.
WALKS = (("boot", 92, 96, 62, 3), ("paw", 52, 330, 78, 5), ("boot", 1512, 700, 250, 3), ("paw", 1100, 56, 8, 5), ("paw", 420, 850, 184, 4))


def inward(x, y):
    """Px in from the nearest of the floor's four edges."""
    return np.minimum.reduce([x, WIDE - x, y, DEEP - y])


def joints(apart=96, behind=240):
    """Spots in the outer course on a seam, where a seed would catch; `behind`,
    against the camp, they lie further `apart`, and never in a row."""
    r = np.random.default_rng(8)
    x, y = r.uniform(8, WIDE - 8, 9000), r.uniform(20, DEEP - 6, 9000)
    good = (cells(x, y)[0] < 2.5) & (inward(x, y) < r.uniform(8, COURSE, x.size))
    out = []
    for a, b in zip(x[good], y[good]):
        if all(math.hypot(a - c, b - d) > (behind if b < COURSE else apart) for c, d in out):
            out.append((a, b))
    return out


class Sheet:
    """Paint on the floor: its color, and how much of it covers."""

    def __init__(self):
        self.img, self.on = np.zeros((DEEP * FINE, WIDE * FINE, 3), np.uint8), np.zeros((DEEP * FINE, WIDE * FINE), np.uint8)

    def _both(self, colour, much, draw):
        draw(self.img, tuple(float(255 * v) for v in rgb(colour)))
        draw(self.on, 255 * much)

    def line(self, points, thick, colour, much=1.0):
        pts = np.round(np.array(points) * FINE).astype(np.int32)
        self._both(colour, much, lambda m, c: cv2.polylines(m, [pts], False, c, max(1, round(thick * FINE))))

    def spot(self, x, y, a, b, turn, colour, much=1.0):
        where, size = (round(x * FINE), round(y * FINE)), (max(1, round(a * FINE)), max(1, round(b * FINE)))
        self._both(colour, much, lambda m, c: cv2.ellipse(m, where, size, turn, 0, 360, c, -1))

    def done(self):
        """Color (already times how much) and how much, one for each px."""
        k = self.on.astype(F)[..., None] / 255
        both = np.concatenate([self.img.astype(F) / 255 * k, k], -1)
        return cv2.resize(both, (WIDE, DEEP), interpolation=cv2.INTER_AREA)


def tuft(sheet, r, x, y, blooms):
    """Dry blades from one joint, leaning apart, over the shade they stand in;
    two or three flowers among them where it `blooms`."""
    for k, much in enumerate((0.12, 0.24, 0.38, 0.52)):
        sheet.spot(x + 1.5, y, 15 - 3.2 * k, 5.4 - 1.1 * k, 0, P.SEAM, much)
    for k in range(r.integers(6, 10)):
        lean, tall = r.uniform(-0.9, 0.9), r.uniform(10, 21)
        foot = x + r.uniform(-4, 4)
        points = [(foot + lean * tall * t ** 1.6, y - tall * (1 - 0.3 * abs(lean) * t) * t) for t in np.linspace(0, 1, 6)]
        sheet.line(points, r.uniform(1.0, 1.7), P.GRASS[k % 3], 0.85)
    if blooms:
        petal = P.PETALS[r.integers(3)]
        for _ in range(r.integers(2, 4)):
            a, b = x + r.uniform(-13, 13), y - r.uniform(8, 18)
            sheet.line([(x, y), (a, b)], 0.7, P.GRASS[1], 0.85)
            for t in np.arange(5) * 2 * math.pi / 5:
                sheet.spot(a + 2.5 * math.cos(t), b + 2.1 * math.sin(t), 1.8, 1.5, 0, petal, 0.95)
            sheet.spot(a, b, 1.3, 1.1, 0, P.PETALS[2], 1)


def walk(sheet, kind, x, y, way, steps):
    """Prints left and right of a way, each turned along it."""
    way = math.radians(way)
    go, side = np.array((math.cos(way), math.sin(way) * SQUASH)), np.array((-math.sin(way), math.cos(way) * SQUASH))
    stride, apart = (34, 9) if kind == "boot" else (21, 6)
    turn = math.degrees(math.atan2(go[1], go[0]))
    for k in range(steps):
        spot = np.array((x, y)) + go * stride * k + side * apart * (1 if k % 2 else -1)
        def part(ahead, beside, a, b):
            at = spot + go * ahead + side * beside
            sheet.spot(*at, a, b * (0.72 if abs(go[0]) > 0.7 else 1), turn, P.PRINT, 0.34)
        if kind == "boot":
            part(4, 0, 8.5, 5)
            part(-9, 0, 4.5, 4)
        else:
            part(0, 0, 4, 4)
            for beside, ahead in ((-4.5, 4.5), (0, 6.5), (4.5, 4.5)):
                part(ahead, beside, 1.7, 1.6)


@lru_cache(maxsize=1)
def drawn():
    r, sheet = np.random.default_rng(3), Sheet()
    for one in WALKS:
        walk(sheet, *one)
    for x, y in joints():
        # A clump: two to four tufts together, the one furthest off first.
        near = sorted((float(y + r.uniform(-7, 7)), float(x + r.uniform(-17, 17))) for _ in range(r.integers(2, 5)))
        for k, (b, a) in enumerate(near):
            tuft(sheet, r, a, b, blooms=k == 1 and r.random() < 0.6)
    return sheet.done()


def ash(x, y, edge, cloud):
    """How much ash lies at a spot: blown in from the camp in drifts against the
    floor's edge, a little more where a joint caught it. Never a line along a joint."""
    drift = smooth(0.80 * COURSE, 0, inward(x, y) + 260 * (0.52 - cloud))
    return drift * (0.24 + 0.10 * smooth(12, 2, edge))


def over(x, y, colour, edge, cloud):
    """The floor's color with all of it on top."""
    colour = mix(colour, rgb(P.ASH), ash(x, y, edge, cloud))
    bits = cv2.remap(drawn(), x.astype(F) - 0.5, y.astype(F) - 0.5, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
    return colour * (1 - bits[..., 3:]) + bits[..., :3]
