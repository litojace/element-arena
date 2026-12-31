"""Glacelle's ice near us at dusk: pale blue, holding a little of the sky's
rose, white where it cracked and along its rims."""
import math

import trailkit  # noqa: F401
from kit import hue

BLUE, DEEP, WHITE = "#cfe8f4", "#96c0e0", "#f6fbff"


def ice():
    return hue(BLUE, second=DEEP, rough=0.16, mottle=0.18, grain=5, bump=0.12, worn=0.7, glow=0.20, vary=0)


def frost():
    return hue(WHITE, worn=0, mottle=0.04, glow=0.05, vary=0)


def crack(s, at, way, long, z, thick=0.004):
    """A white crack that runs off from a point, turning as it goes; its end."""
    x, y = at
    points = [(x, y, z)]
    for _ in range(5):
        way += s.rnd.uniform(-0.5, 0.5)
        x, y = x + math.cos(way) * long / 5, y + math.sin(way) * long / 5
        points.append((x, y, z))
    s.tube(points, [thick, thick, thick * 0.8, thick * 0.7, thick * 0.5, thick * 0.2], 4)
    return x, y
