"""By the wall at the two sides: the rack of wooden swords with two staffs and
a chest of drawers on the left; the paper floor lamp, the great drum, a
bonsai on its table and tea for two on the right; and the training mat."""
import math

import comickit  # noqa: F401
import kit
import nature
import numpy as np
from kinds import LITTLE, THING
from kit import TAU, Shape
from outlines import disc, soft_rect
from pictures import places
from room import FOCAL, MIDDLE, WALL, floor
from rugs import Mat

from . import palette as P

_PLACES = places("dojo")
MAT = _PLACES["mat"]
RACK, CHEST, SANDALS = (-226.0, 480.0), (60.0, 478.0), (60.0, 501.0)
LAMP, DRUM = (_PLACES["andon"]["x"], 484.0), (1820.0, 488.0)
CUPS = (0.10, -0.05), (0.25, -0.02)  # on the tea's board
TABLE, TEA = (1640.0, 484.0), (1926.0, 499.0)


def _put(s, place, turn=0.0, size=1.0):
    x, y = floor(*place)
    return kit.stand(s.mesh(), (x, y, 0), size, turn, THING)


def rack():
    s = Shape("sword-rack", 1)
    for x in (-0.60, 0.60):
        s.use(P.dark()).box((x, 0, 0.48), (0.075, 0.06, 0.92), 0.010)
        s.box((x, 0, 0.03), (0.13, 0.42, 0.06), 0.012)
        s.use(P.cedar())
        for z in (0.30, 0.54, 0.78):
            s.box((x, -0.075, z - 0.035), (0.055, 0.12, 0.030), 0.006)
            s.box((x, -0.125, z), (0.055, 0.022, 0.07), 0.006)
    s.use(P.dark()).box((0, 0.0, 0.14), (1.16, 0.035, 0.05), 0.008)
    for k, z in enumerate((0.30, 0.54, 0.78)):
        t = np.linspace(0, 1, 22)
        blade = [(-0.86 + 1.18 * v, -0.075, z - 0.010 + 0.055 * (1 - v) ** 2) for v in t]
        s.use(P.straw(k)).tube(blade, [0.010 + 0.014 * min(1, v * 6) for v in t], 12)
        s.tube([(0.35, -0.075, z - 0.010), (0.86, -0.075, z + 0.012)], 0.027, 12)
        s.use(P.cloth("#3a3030", "#2c2525")).tube([(0.42, -0.075, z - 0.008), (0.82, -0.075, z + 0.010)], 0.0295, 12)
        s.use(P.lacquer()).tube([(0.335, -0.075, z - 0.010), (0.360, -0.075, z - 0.009)], 0.058, 20)
    _put(s, RACK)


def staffs():
    """Two of them, leaning on the post."""
    s = Shape("staffs", 2)
    away = WALL - 0.13
    for u, top, k in ((-388, -357, 0), (-374, -345, 1)):
        x, y = floor(u, 472)
        s.use(P.straw(k)).tube([(x, y, 0), ((top - MIDDLE) / FOCAL * away, away, 1.92 - 0.06 * k)], 0.026, 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _daruma(s, x, y, z, k=1.0):
    s.use(P.plain(P.HOT, second="#b92c3a", rough=0.4, worn=0)).ball((x, y, z + 0.105 * k), 0.115 * k, (1, 0.92, 0.95), 4)
    s.use(P.plain(P.PAPER, worn=0)).ball((x, y - 0.052 * k, z + 0.128 * k), 0.072 * k, (1.05, 0.78, 0.82), 4)
    s.use(P.plain("#2b2226", worn=0))
    for side in (-1, 1):
        s.ball((x + side * 0.031 * k, y - 0.106 * k, z + 0.134 * k), 0.0125 * k, (1, 0.6, 1), 2)
        s.tube([(x + side * (0.014 + 0.012 * j) * k, y - (0.104 - 0.004 * j * j) * k, z + (0.158 + 0.006 * math.sin(j * 1.05)) * k) for j in range(4)], 0.0052 * k, 6)
    s.use(P.brass())
    for side in (-1, 1):
        s.tube([(x + side * a * k, y - math.sqrt(max(0.106 ** 2 - a * a, 0)) * k * 0.985, z + q * k) for a, q in ((0.018, 0.055), (0.045, 0.042), (0.070, 0.055), (0.082, 0.080))], 0.0060 * k, 6)


def chest():
    s = Shape("chest", 3)
    w, d, h = 1.24, 0.46, 0.86
    s.use(P.dark()).box((0, 0, h / 2 + 0.02), (w, d, h), 0.014)
    s.use(P.cedar()).box((0, 0, h + 0.035), (w + 0.09, d + 0.06, 0.045), 0.012)
    front = -d / 2
    for x, z, wide, tall in ((-0.30, 0.66, 0.56, 0.30), (0.30, 0.66, 0.56, 0.30), (0, 0.28, 1.16, 0.36)):
        s.use(P.timber("#87583a", "#653e27", worn=0.25, vary=0)).box((x, front - 0.006, z), (wide, 0.03, tall), 0.008)
        for hx in ((0,) if wide < 1 else (-0.30, 0.30)):
            s.use(P.iron()).slab(disc(0.040, x + hx, z + 0.03, 20), front - 0.028, front - 0.020)
            s.use(P.brass()).tube([(x + hx + 0.055 * math.cos(a), front - 0.040, z + 0.025 + 0.050 * math.sin(a)) for a in np.linspace(math.pi, TAU, 12)], 0.0085, 8)
    s.use(P.iron())
    for x in (-1, 1):
        for z in (0.09, h - 0.05):
            s.box((x * (w / 2 - 0.045), front - 0.012, z), (0.095, 0.020, 0.095), 0.004)
    # A folded jacket, its belt tied round it.
    top = h + 0.058
    s.use(P.cloth("#f3ead6", "#e6d9bd"))
    for k in range(3):
        s.move((-0.22, 0.0, top + 0.030 + k * 0.052), (0, 0, 0.02 * (k - 1)))
        s.box((0, 0, 0), (0.62 - 0.03 * k, 0.36, 0.050), 0.020)
    s.move((-0.22, 0, top))
    s.use(P.cloth("#e0a63c", "#c98f2e")).box((0, 0, 0.082), (0.085, 0.385, 0.176), 0.010)
    s.use(P.cloth("#c98f2e", "#b27b22"))
    for side, z in ((-1, 0.088), (1, 0.072)):  # its two ends, from the knot down
        s.box((side * 0.026, -0.202, z), (0.040, 0.010, 0.128), 0.004, (0, -side * 0.16, 0))
    s.use(P.cloth("#e0a63c", "#c98f2e")).box((0, -0.206, 0.150), (0.105, 0.030, 0.044), 0.012)
    s.move()
    _daruma(s, 0.36, -0.02, top, 1.12)
    _put(s, CHEST)


def sandals():
    s = Shape("sandals", 4)
    for x, turn in ((-0.14, 0.12), (0.14, -0.07)):
        s.move((x, 0, 0), (0, 0, turn))
        sole = soft_rect(0.16, 0.34, 0, 0, 0.075)
        s.use(P.cloth("#d9b97c", "#c4a062", grain=30, bump=0.5))
        n = len(sole)
        s.add([(a, b, z) for z in (0.030, 0) for a, b in sole], [tuple(range(n)), *((i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n))])
        s.use(P.cloth(P.HOT))
        for side in (-1, 1):
            s.tube([(0, 0.095, 0.034), (side * 0.045, 0.045, 0.066), (side * 0.070, -0.045, 0.034)], 0.011, 8)
    s.move()
    _put(s, SANDALS)


def paper_lamp():
    s = Shape("paper-lamp", 5)
    w, h = 0.36, 0.70
    s.use(P.dark()).box((0, 0, 0.045), (w + 0.09, w + 0.09, 0.05), 0.010)
    for x in (-1, 1):
        for y in (-1, 1):
            s.box((x * (w / 2 + 0.01), y * (w / 2 + 0.01), 0.012), (0.05, 0.05, 0.03), 0.006)
    s.use(kit.hue("#ffeec4", second="#ffdda0", rough=1.0, glow=0.50, mottle=0.04, bump=0.05, worn=0, vary=0)).box((0, 0, 0.07 + h / 2), (w - 0.02, w - 0.02, h), 0.002)
    s.use(P.cedar())
    for x in (-1, 1):
        for y in (-1, 1):
            s.box((x * w / 2, y * w / 2, 0.07 + h / 2), (0.030, 0.030, h), 0.004)
    for y in (-w / 2,):
        s.box((0, y, 0.07 + h / 2), (0.016, 0.010, h), 0.002)  # behind the two across it
        for z in (0.33, 0.62):
            s.box((0, y, 0.07 + h * z), (w, 0.016, 0.016), 0.002)
    s.use(P.dark()).box((0, 0, 0.07 + h + 0.018), (w + 0.07, w + 0.07, 0.036), 0.008)
    s.tube([(-0.12, 0, h + 0.10), (-0.12, 0, h + 0.21), (0.12, 0, h + 0.21), (0.12, 0, h + 0.10)], 0.014, 8)
    _put(s, LAMP)


def drum():
    """A big drum on a cross stand, tipped to show its skin."""
    s = Shape("drum", 6)
    s.use(P.dark())
    for x in (-0.34, 0.34):
        s.box((x, 0, 0.30), (0.055, 0.075, 0.70), 0.010, (0, 0.30 if x < 0 else -0.30, 0))
        s.box((x * 1.28, 0, 0.022), (0.11, 0.50, 0.045), 0.010)
    s.box((0, 0, 0.16), (0.66, 0.05, 0.055), 0.008)
    lean = 0.98  # its skin toward us and up
    s.move((0, 0, 0.62), (lean, 0, 0))
    body = [(0.300, -0.30), (0.345, -0.20), (0.366, 0.0), (0.345, 0.20), (0.300, 0.30)]
    s.use(P.plain("#b9303d", second="#9c2533", rough=0.35, worn=0.1)).lathe(body, 56, close=False)
    s.use(P.plain("#f4e9cf", second="#eadbb9", worn=0)).lathe([(0.312, 0.262), (0.318, 0.300), (0.306, 0.312), (0.0, 0.318)], 56, close=False)
    s.use(P.plain("#e3d2ab", worn=0)).lathe([(0.205, 0.3165), (0.190, 0.3190), (0.175, 0.3190), (0.160, 0.3165)], 48, close=False)
    s.use(P.iron())
    for i in range(26):
        a = i * TAU / 26
        s.ball((0.322 * math.cos(a), 0.322 * math.sin(a), 0.282), 0.0145, n=2)
    s.move()
    for k, (x0, x1) in enumerate(((-0.70, -0.36), (-0.63, -0.29))):  # the sticks, on its foot
        s.use(P.straw(k)).tube([(x0, -0.31 - 0.06 * k, 0.026), (x1, -0.36 - 0.05 * k, 0.026)], 0.024, 12)
    _put(s, DRUM)


def _little_pine():
    """A bent trunk, a cushion of needles at the end of every bough."""
    s = Shape("little-pine", 11)
    bark, needles = P.timber("#6f4c36", "#4d3324", worn=0.1, vary=0), nature.leaves(("#2f6a3c", "#4c8a4a", "#7fb866"))
    spine = [(0.02, 0, -0.02), (0.05, 0, 0.09), (-0.05, 0, 0.19), (0.03, 0, 0.30), (0.0, 0, 0.42)]
    s.use(bark).tube(spine, [0.055, 0.044, 0.034, 0.024, 0.012], 12)
    for x, y, z, q, start in ((0.0, 0, 0.46, 0.135, 4), (-0.20, -0.02, 0.33, 0.115, 3), (0.21, 0.01, 0.36, 0.120, 3), (-0.27, 0.02, 0.205, 0.110, 2), (0.23, -0.04, 0.215, 0.115, 2), (0.0, 0.08, 0.36, 0.11, 3)):
        a = spine[start]
        s.use(bark).tube([a, ((a[0] + x) / 2, (a[1] + y) / 2, (a[2] + z) / 2 - 0.02), (x, y, z - 0.02)], [0.018, 0.013, 0.007], 8)
        nature.leafy(s, (x, y, z), q, needles, (1.15, 0.85, 0.46), 1100, (0.017, 0.028), -0.7)
    return s.mesh()


def bonsai():
    s = Shape("bonsai-table", 7)
    s.use(P.cedar()).box((0, 0, 0.36), (0.88, 0.44, 0.05), 0.012)
    s.use(P.dark())
    for x in (-0.36, 0.36):
        for y in (-0.15, 0.15):
            s.box((x, y, 0.17), (0.055, 0.055, 0.34), 0.008)
    s.box((0, -0.17, 0.30), (0.70, 0.025, 0.05), 0.004)
    s.use(P.plain("#45699c", second="#36557f", rough=0.25, worn=0.1)).box((-0.12, 0, 0.445), (0.46, 0.28, 0.10), 0.018)
    s.box((-0.12, 0, 0.500), (0.51, 0.33, 0.026), 0.010)
    s.use(P.plain("#6d8f4b", second="#58783c", worn=0, bump=0.6)).ball((-0.12, 0, 0.505), 1, (0.22, 0.13, 0.035), 3, 0.2)
    # The burner on its own small board, two sticks in it.
    s.use(P.plain("#44455f", second="#363750", rough=0.3, worn=0.1)).lathe([(0.045, 0.388), (0.078, 0.415), (0.082, 0.455), (0.066, 0.490), (0.074, 0.505)], 28, at=(0.29, -0.02, 0), close=False)
    s.use(P.plain("#c9bfae", worn=0)).lathe([(0.066, 0.485), (0.004, 0.490)], 24, at=(0.29, -0.02, 0), close=False)
    for x, z in ((0.275, 0.70), (0.310, 0.67)):
        s.use(P.plain("#7a4a35", worn=0)).tube([(0.29 + (x - 0.29) * 0.4, -0.02, 0.48), (x, -0.02, z)], 0.0055, 6)
        s.use(kit.hue("#ff7a3a", glow=1.2, worn=0, vary=0, mottle=0, bump=0)).ball((x, -0.02, z), 0.0105, n=2)
    _put(s, TABLE)
    x, y = floor(*TABLE)
    kit.stand(_little_pine(), (x - 0.12, y, 0.50), index=THING)


def tea():
    """A pot and two bowls on a board on a cushion; their steam is live."""
    s = Shape("tea", 8)
    s.use(P.cloth(P.INDIGO, P.INDIGO_DEEP)).box((0, 0, 0.055), (0.94, 0.56, 0.095), 0.045)
    s.use(P.cloth(P.GOLD))
    for x in (-1, 1):
        for y in (-1, 1):
            s.ball((x * 0.475, y * 0.285, 0.050), 0.028, n=2)
    s.use(P.cedar()).box((0, 0, 0.118), (0.72, 0.40, 0.030), 0.010)
    pot = P.plain("#3d3e4d", second="#30313f", rough=0.35, worn=0.15)
    s.use(pot).lathe([(0.075, 0.133), (0.118, 0.165), (0.128, 0.205), (0.104, 0.250), (0.055, 0.268)], 36, at=(-0.17, 0.02, 0))
    s.lathe([(0.060, 0.266), (0.050, 0.282), (0.010, 0.290)], 28, at=(-0.17, 0.02, 0))
    s.ball((-0.17, 0.02, 0.300), 0.016, n=2)
    s.tube([(-0.06, 0.02, 0.195), (-0.015, 0.02, 0.222), (0.018, 0.02, 0.262)], [0.026, 0.019, 0.013], 10)
    s.use(P.straw()).tube([(-0.17 + 0.105 * math.cos(a), 0.02, 0.262 + 0.115 * math.sin(a)) for a in np.linspace(0.1, math.pi - 0.1, 16)], 0.0095, 8)
    for x, y in CUPS:
        s.use(P.plain("#f4ead6", second="#e6d8ba", rough=0.4, worn=0)).lathe([(0.030, 0.133), (0.034, 0.142), (0.056, 0.170), (0.060, 0.205), (0.055, 0.205), (0.048, 0.180)], 28, at=(x, y, 0), close=False)
        s.use(P.plain("#93b95c", rough=0.2, worn=0)).lathe([(0.052, 0.190), (0.003, 0.190)], 24, at=(x, y, 0), close=False)
    _put(s, TEA)


def mat():
    """Fresh rush inside a broad indigo cloth border with a gold thread."""
    m = Mat(MAT)
    band, thick, thread = 0.24, 0.040, 0.105  # the thread runs this far out from the rush
    s = Shape("mat", 9)
    m.layer(s.use(P.cloth(P.INDIGO, P.INDIGO_DEEP)), 0.0, 0.001, thick, round_=0.03)
    n = 6
    x0, x1, y0, y1 = -m.half + band, m.half - band, m.front + band, m.back - band
    wide = (x1 - x0) / n
    for i in range(n):
        s.use(P.rush(2 + i % 2))
        s.move((x0 + (i + 0.5) * wide, m.middle, thick), (0, 0, math.pi / 2)).box((0, 0, 0), (y1 - y0, wide - 0.010, 0.012), 0.003)
    s.move()
    s.use(P.cloth(P.GOLD))
    long, fine, top = 0.075, 0.016, thick + 0.001
    left, right, near, far = x0 - thread, x1 + thread, y0 - thread, y1 + thread
    for q in np.arange(left, right - long / 2, long * 1.6):
        for y in (near, far):
            s.box((q + long / 2, y, top), (long, fine, 0.004), 0.001)
    for q in np.arange(near, far - long / 2, long * 1.6):
        for x in (left, right):
            s.box((x, q + long / 2, top), (fine, long, 0.004), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def build():
    for thing in (rack, staffs, chest, sandals, paper_lamp, drum, bonsai, tea, mat):
        thing()
