"""How a stiff thing lies still by its own weight on something flat, seen from
its side: it touches at the two ends of a stretch of its underside that has its
weight's middle over it."""

from dataclasses import dataclass
from math import atan2, cos, degrees, hypot, radians, sin

import numpy as np


@dataclass
class Rest:
    """`touches`: along it and up, in its own measure, first to last."""

    touches: tuple[tuple[float, float], tuple[float, float]]
    #: How far it is turned to lie so, in degrees: more is its far end up.
    turned: float
    #: Its weight's middle: so far past the first touching point, of how far the
    #: two are apart; and over what it lies on.
    weight: float
    apart: float
    high: float

    def up(self, at: tuple[float, float]) -> float:
        """How high over what it lies on a spot of it is then."""
        (x0, z0), way = self.touches[0], radians(self.turned)
        return (at[0] - x0) * sin(way) + (at[1] - z0) * cos(way)

    def along(self, at: tuple[float, float]) -> float:
        """How far past its first touching point, level."""
        (x0, z0), way = self.touches[0], radians(self.turned)
        return (at[0] - x0) * cos(way) - (at[1] - z0) * sin(way)


def underside(points: np.ndarray) -> list[tuple[float, float]]:
    """What of its side view can touch something flat under it, first to last."""
    line: list[tuple[float, float]] = []
    for x, z in sorted(map(tuple, np.asarray(points, float).tolist())):
        while len(line) > 1:
            (ax, az), (bx, bz) = line[-2:]
            if (bx - ax) * (z - az) - (bz - az) * (x - ax) > 0:
                break
            line.pop()
        line.append((x, z))
    return line


def lies(points: np.ndarray, weight: tuple[float, float]) -> Rest:
    """`points` are its side view's, `weight` the middle of its weight there."""
    for a, b in zip(line := underside(points), line[1:], strict=False):
        apart = hypot(b[0] - a[0], b[1] - a[1])
        ways = (b[0] - a[0]) / apart, (b[1] - a[1]) / apart
        off = weight[0] - a[0], weight[1] - a[1]
        past = off[0] * ways[0] + off[1] * ways[1]
        if 0 <= past <= apart:
            # (Turned back by as much as that stretch leans.)
            turned = -degrees(atan2(b[1] - a[1], b[0] - a[0]))
            return Rest((a, b), turned, past, apart, off[1] * ways[0] - off[0] * ways[1])
    raise ValueError(f"It does not lie on its underside: its weight's middle is at {weight}")
