"""The slide of ice Glacelle promised in chapter 2, from the orange roof down
into the pond (plaza-ice-slide: what it changes of the square with the pond)."""
import math

import ice
import kit
import numpy as np
from kinds import THING
from plaza_hours import EVENING

from . import pond, square
from .views import PANEL

# Its bed's middle: across, its row, how far off, as a curve of four points.
BED = np.array(((2640, 350, 7.02), (2900, 380, 6.45), (3000, 560, 5.30), (2884, 690, 4.62)))
HALF, WALL = (0.15, 0.20), 0.115      # half its width at the top and the foot, how high its sides
POSTS = (0.20, 0.44, 0.66)


def at(t):
    """A point of the bed in the world."""
    s = 1 - t
    x, row, away = s ** 3 * BED[0] + 3 * s * s * t * BED[1] + 3 * s * t * t * BED[2] + t ** 3 * BED[3]
    return np.array((*PANEL.spot(x, away), max(pond.WET, PANEL.eye - (row - PANEL.horizon) * away / PANEL.focal)))


def across(t, low=1e-3):
    """Level, to the right of the way down."""
    way = at(min(1, t + low)) - at(max(0, t - low))
    side = np.array((-way[1], way[0], 0.0))
    return side / np.linalg.norm(side)


def trough():
    """A thick channel, round inside, its rims frosted."""
    s = kit.Shape("ice-slide", 4).use(ice.ice())
    inside, outside = [], []
    turns = np.linspace(-1, 1, 15)
    for t in np.linspace(0, 1, 90):
        p, side, half = at(t), across(t), HALF[0] + (HALF[1] - HALF[0]) * t
        up = np.array((0, 0, 1.0))
        inside.append([tuple(p + side * half * u + up * WALL * abs(u) ** 3) for u in turns])
        outside.append([tuple(p + side * (half + 0.035) * u + up * (WALL * abs(u) ** 3 - 0.055 * (1 - abs(u) ** 6))) for u in turns])
    s.sheet(inside, both=True)
    s.sheet([row[::-1] for row in outside], both=True)
    s.use(ice.frost())
    for end in (0, -1):
        s.tube([(np.array(a[end]) + np.array(b[end])) / 2 for a, b in zip(inside, outside)], 0.024, 8)
    s.sheet([inside[0], outside[0]], both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def posts():
    """What holds it up: pillars of ice, two and two, from the grass."""
    s = kit.Shape("ice-posts", 5)
    for t in POSTS:
        p, side = at(t), across(t)
        for hand in (-1, 1):
            x, y, _ = p + side * hand * 0.10
            s.use(ice.ice()).lathe([(0.062, 0.0), (0.050, 0.05), (0.036, p[2] * 0.5), (0.046, p[2] - 0.03)], 9, (x, y, 0))
            s.use(ice.frost())
            for k in range(6):   # the frost it stands in
                a = k * math.tau / 6 + t
                s.ball((x + 0.06 * math.cos(a), y + 0.06 * math.sin(a), 0.006), 0.028 * s.rnd.uniform(0.7, 1.2), (1.2, 1, 0.6), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(camera, look_only=False):
    pond.lay()
    square.stand(True, look_only, but=(ice.ice(), ice.frost()), hollow=pond.hollow)
    trough()
    posts()
    EVENING.light()
    return camera
