"""What he works with, as big as he is: the ink stone with its spout, and the
rack his brushes hang from."""
import math

import courtkit  # noqa: F401

from built import Built, at
from . import palette as P
from . import plan


def ink_stone():
    """A slab of ink stone with a pool of ink, filled from a bamboo spout."""
    x, front = plan.INK_STONE
    s = Built("ink-stone")
    s.use(P.stone(True)).block(x - 62, x + 62, front - 24, front + 2, 0, 22, 0.05)
    s.use(P.stone()).block(x - 56, x + 56, front - 22, front, 21, 27, 0.03)
    s.use(P.ink()).block(x - 47, x + 24, front - 19, front - 4, 26.5, 27.8, 0.006)
    s.use(P.bamboo()).rod([(x + 66, front - 20, 0), (x + 66, front - 20, 58)], 4.6, 10)
    s.rod([(x + 70, front - 20, 52), (x + 12, front - 13, 42)], 3.6, 10)
    s.use(P.ink()).rod([(x + 12, front - 13, 42), (x + 10, front - 12, 34), (x + 10, front - 12, 27)], 1.5, 7)
    # His stick of ink, a gold mark on it.
    s.use(P.ink()).block(x + 31, x + 46, front - 17, front - 7, 27, 44, 0.01)
    s.use(P.gilt()).block(x + 34, x + 43, front - 7, front - 6.3, 32, 40, 0.002)
    s.done()


def brush(s, x, y, top, long, fat, inked, k):
    """One brush, hung by its loop, its hair down."""
    low = top - long
    s.use(P.gilt()).rod([(x, y, top + 4), (x, y, top - 3)], 0.9, 6)
    s.use(P.bamboo(k) if k % 2 else P.wood(True)).rod([(x, y, top - 2), (x, y, low + fat * 2.6)], 2.6, 9)
    s.use(P.gilt()).rod([(x, y, low + fat * 2.9), (x, y, low + fat * 2.3)], fat * 0.62, 10)
    px, py, _ = at(x, y)
    up = lambda v: at(0, 0, v)[2]
    skin = [(0.55, 2.4), (0.95, 1.7), (1.0, 1.2), (0.66, 0.5), (0.05, 0.0)]
    s.use(P.hair()).lathe([(r * fat / 100, up(low + h * fat)) for r, h in skin[:3]], 16, (px, py, 0), close=False)
    s.use(P.hair(inked)).lathe([(r * fat / 100, up(low + h * fat)) for r, h in skin[2:]], 16, (px, py, 0), close=False)


def brush_rack():
    x, front = plan.BRUSH_RACK
    y = front - 8
    s = Built("brush-rack")
    for way in (-1, 1):
        s.use(P.wood()).block(x + way * 78 - 11, x + way * 78 + 11, y - 9, y + 8, 0, 9, 0.02)
        s.use(P.wood(True)).rod([(x + way * 78, y, 6), (x + way * 78, y, 78)], 4.2, 10)
    s.use(P.wood()).rod([(x - 92, y, 80), (x - 60, y, 77), (x + 60, y, 77), (x + 92, y, 80)], 4.4, 10)
    for k, (long, fat, inked) in enumerate(((50, 6, True), (58, 8, False), (62, 11, True), (54, 7, False), (47, 6, True))):
        brush(s, x - 56 + 28 * k, y, 72, long, fat, inked, k)
    s.done()


def build():
    ink_stone()
    brush_rack()
