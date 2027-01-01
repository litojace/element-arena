"""The arena's sand: swept pale by the wind, the charge's long furrows dragged
through it from wall to wall, and a ram's cloven prints in walks."""
import math

import trailkit  # noqa: F401
import numpy as np
from noise import mix, rgb, smooth
from vale import palette as P

from meadow_ground import Meadow

from .plan import WALL
from .views import PANEL

FOREGROUND = (3.6, WALL + 0.9)
# From here to there, in the frame's units and rows (scenery/paint/arena.ts).
FURROWS = (((360, 747), (1692, 684)), ((360, 767), (1692, 695)), ((3312, 837), (1980, 693)), ((3312, 857), (1980, 704)))
WALKS = (((1080, 774), 1, 7), ((2556, 846), -1, 8), ((504, 837), 1, 6))


def spot(unit, row):
    return PANEL.spot(unit, PANEL.away_at(row))


def prints():
    """Each toe of each print: where, how long, which way it points."""
    for start, way, n in WALKS:
        x, y = spot(*start)
        for i in range(n):
            px, py = x + way * i * 0.30, y + (0.10 if i % 2 else 0.0) + i * 0.02
            turn = 0.08 * way * math.sin(i * 2.1)
            for toe in (-1, 1):
                yield px, py + toe * 0.030, 0.062, turn + toe * way * 0.16


class Sand(Meadow):
    def __init__(self):
        super().__init__(lambda x, y: np.full_like(x, -3.0), level=60.0, hills=0.0, seed=4)

    def dug(self, k):
        """How deep the sand is pressed in, 0 to 1, and how far it is thrown
        up beside that."""
        deep, thrown = np.zeros_like(k.x), np.zeros_like(k.x)
        for a, b in FURROWS:
            (ax, ay), (bx, by) = spot(*a), spot(*b)
            long = math.hypot(bx - ax, by - ay)
            ux, uy = (bx - ax) / long, (by - ay) / long
            t = ((k.x - ax) * ux + (k.y - ay) * uy) / long
            off = np.abs((k.x - ax) * -uy + (k.y - ay) * ux + (k.mid - 0.5) * 0.10)
            there = np.maximum(np.sin(np.pi * np.clip(t, 0, 1)), 0) ** 0.6 * (0.6 + 0.8 * k.fine)
            deep = np.maximum(deep, there * smooth(0.075, 0.015, off))
            thrown = np.maximum(thrown, there * smooth(0.06, 0.10, off) * smooth(0.20, 0.11, off))
        for x, y, long, turn in prints():
            c, s = math.cos(turn), math.sin(turn)
            u, v = (k.x - x) * c + (k.y - y) * s, (k.y - y) * c - (k.x - x) * s
            far = np.hypot(u / long, v / (long * 0.42))
            deep = np.maximum(deep, smooth(1.05, 0.7, far))
            thrown = np.maximum(thrown, 0.6 * smooth(0.95, 1.15, far) * smooth(1.6, 1.2, far))
        return deep, thrown * (1 - deep)

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        deep, thrown = self.dug(k)
        ripples = 0.006 * np.sin((k.y * 1.0 + k.x * 0.25) * 21 + 7 * k.mid) * smooth(0.45, 0.62, k.wide)
        return super().heights(k.x, k.y, k) + ripples - 0.035 * deep + 0.022 * thrown + 0.05 * smooth(1.2, 0.0, WALL - k.y) * k.mid

    def colours(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        col, bare = super().colours(k.x, k.y, k)
        deep, thrown = self.dug(k)
        col = mix(col, rgb(P.ROAD) * 0.62, deep * 0.62)
        return np.clip(mix(col, rgb(P.ROAD_LIT) * 1.06, thrown * 0.55), 0, 1), bare


GROUND = Sand()
