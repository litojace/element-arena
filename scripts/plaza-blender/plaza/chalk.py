"""The ball pitch's lines: chalk on the grass, and the ball in its ring of the
elements' colors faint in the middle (plaza-pitch-art.ts has their measures).
Laid on the finished ground, so they run crisp: the grass shows through them."""
import math

import plazakit  # noqa: F401
import numpy as np
from noise import mix, rgb
from PIL import Image, ImageDraw
from scipy import ndimage as nd

from . import palette as P

WIDE, THIN = 5, 4          # a line, an arc
BOX, SMALL = (96, 50), (36, 14)   # the boxes before a goal: how deep, how far past its posts
CIRCLE, SPOT, ARC, CORNER = (78, 52), 70, (54, 36), (14, 10)
FLAT = 0.66                # the emblem lies on the ground
FINE = 4                   # drawn so many times larger, then made small
PAD = 8
EVEN = 0.6                 # how much of the turf's grain is eased: a ball and ten players are followed on it


class Sheet:
    """A mask over the pitch, drawn in the map's px."""

    def __init__(self, pitch):
        self.at = pitch["x0"] - PAD, pitch["y0"] - PAD
        self.size = pitch["x1"] - pitch["x0"] + 2 * PAD, pitch["y1"] - pitch["y0"] + 2 * PAD
        self.image = Image.new("L", tuple(v * FINE for v in self.size))
        self.pen = ImageDraw.Draw(self.image)

    def points(self, points):
        return [((x - self.at[0]) * FINE, (y - self.at[1]) * FINE) for x, y in points]

    def fill(self, points):
        self.pen.polygon(self.points(points), fill=255)

    def line(self, points, wide):
        self.pen.line(self.points(points), fill=255, width=round(wide * FINE), joint="curve")

    def frame(self, x0, y0, x1, y1, wide=WIDE):
        h = wide / 2
        for a, b, c, d in ((x0 - h, y0 - h, x1 + h, y0 + h), (x0 - h, y1 - h, x1 + h, y1 + h), (x0 - h, y0, x0 + h, y1), (x1 - h, y0, x1 + h, y1)):
            self.fill([(a, b), (c, b), (c, d), (a, d)])

    def oval(self, x, y, rx, ry, wide=None, turn=(0, math.tau)):
        """An oval's line, `wide` px; its whole face without one."""
        a = np.linspace(*turn, 241)
        ring = lambda by: list(zip(x + (rx + by) * np.cos(a), y + (ry + by) * np.sin(a)))
        self.fill(ring(0) if wide is None else ring(wide / 2) + ring(-wide / 2)[::-1])

    def mask(self):
        return np.asarray(self.image.resize(self.size, Image.LANCZOS), np.float32) / 255


def lines(pitch):
    s = Sheet(pitch)
    x0, x1, y0, y1, g0, g1 = (pitch[k] for k in ("x0", "x1", "y0", "y1", "gy0", "gy1"))
    cx, cy, mid = (x0 + x1) / 2, (y0 + y1) / 2, (g0 + g1) / 2
    s.frame(x0, y0, x1, y1)
    s.line([(cx, y0), (cx, y1)], WIDE)
    s.oval(cx, cy, *CIRCLE, WIDE)
    s.oval(cx, cy, 5, 3.8)
    for side, face in ((x0, 0.0), (x1, math.pi)):
        way = 1 if side == x0 else -1
        for deep, past in (BOX, SMALL):
            near, far = sorted((side, side + way * deep))
            s.frame(near, g0 - past, far, g1 + past)
        # The arc past the box alone: the rest would lie inside it.
        open_ = math.acos((BOX[0] - SPOT) / ARC[0])
        s.oval(side + way * SPOT, mid, *ARC, THIN, (face - open_, face + open_))
        s.oval(side + way * SPOT, mid, 3.5, 2.6)
    for x, y, a in ((x0, y0, 0), (x1, y0, 1), (x1, y1, 2), (x0, y1, 3)):
        s.oval(x, y, *CORNER, THIN, (a * math.pi / 2, (a + 1) * math.pi / 2))
    return s


def emblem(pitch):
    """(mask, color, how strong) for each part of the ball in its ring."""
    cx, cy = (pitch["x0"] + pitch["x1"]) / 2, (pitch["y0"] + pitch["y1"]) / 2
    for i, color in enumerate(P.ELEMENTS):
        s = Sheet(pitch)
        s.oval(cx, cy, 40, 40 * FLAT, 6, ((i / 8) * math.tau + 0.05, ((i + 1) / 8) * math.tau - 0.05))
        yield s, color, 0.42
    ball = Sheet(pitch)
    ball.oval(cx, cy, 26, 26 * FLAT)
    yield ball, "#ffffff", 0.24
    spots = Sheet(pitch)
    for i in range(5):
        a = -math.pi / 2 + i * math.tau / 5
        spots.oval(cx + math.cos(a) * 15, cy + math.sin(a) * 15 * FLAT, 5, 5 * FLAT)
    yield spots, "#2f6238", 0.26


def mark(color, pitch, margin):
    """Chalks the ground picture `color`, the map's corner `margin` px in it."""
    out = color.copy()
    sheet = lines(pitch)
    left, top = sheet.at[0] + margin, sheet.at[1] + margin
    here = np.s_[top:top + sheet.size[1], left:left + sheet.size[0]]
    grass = color[here] * (1 - EVEN) + nd.gaussian_filter(color[here], (1.6, 1.6, 0)) * EVEN
    light = grass.mean(-1)
    blade = light - nd.gaussian_filter(light, 5)
    under = nd.shift(nd.gaussian_filter(sheet.mask(), 0.8), (1.6, 0.8), order=1)
    part = mix(grass, grass * 0.72, under * 0.55)
    for s, tone, strong in emblem(pitch):
        part = mix(part, rgb(tone), s.mask() * strong)
    chalk = rgb(P.CHALK) * (1 + 0.6 * np.minimum(blade, 0.04))[..., None]
    out[here] = mix(part, np.clip(chalk, 0, 1), sheet.mask() * np.clip(0.94 + 1.0 * np.minimum(blade, 0), 0.80, 1))
    return out
