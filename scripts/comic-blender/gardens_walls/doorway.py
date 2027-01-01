"""A door in Teahouse Row left open on a dark room, paper screens on both sides
(gardens-doorway), and the same with Wick's lantern burning in it."""
import trailkit  # noqa: F401
from gardens.masonry import stone, wood
from kit import Shape, hue

from . import front
from .front import AWAY, UNIT, to, up

X0, X1, TOP = 1530, 2070, 74
BAY = 470
FOOT_OF_BOARDS = 704
DEEP = 2.0  # the room


def screen(s, unit, row, wide, tall, columns=4, rows=4):
    """Paper in its frame, dark behind."""
    x, z, w, h = to(unit + wide / 2), up(row + tall / 2), wide * UNIT, tall * UNIT
    s.use(hue("#c6bde4", second="#dcd5f0", rough=0.8, mottle=0.14, worn=0, vary=0)).box((x, AWAY - 0.012, z), (w, 0.02, h), 0.001)
    s.use(wood(0))
    for i in range(columns + 1):
        thick = 0.045 if i in (0, columns) else 0.020
        s.box((x + (i / columns - 0.5) * w, AWAY - 0.035, z), (thick, 0.035, h), 0.004)
    for j in range(rows + 1):
        thick = 0.045 if j in (0, rows) else 0.020
        s.box((x, AWAY - 0.036, z + (j / rows - 0.5) * h), (w + 0.04, 0.035, thick), 0.004)


def boards(s, unit, row0, row1, wide):
    """The boarded foot under a screen."""
    n = 5
    tall = up(row0) - up(row1)
    for j in range(n):
        s.use(wood(j % 2)).box((to(unit + wide / 2), AWAY - 0.03 + 0.004 * (j % 2), up(row1) + (j + 0.5) * tall / n), (wide * UNIT, 0.05, tall / n - 0.008), 0.006)


def room(s):
    """Dark inside: floorboards, plain walls, one paper window at its back."""
    x0, x1, high = to(X0), to(X1), up(TOP)
    dark = hue("#3a2c48", second="#46365a", mottle=0.2, worn=0, vary=0)
    s.use(dark).box((0, AWAY + DEEP + 0.05, high / 2), (x1 - x0 + 0.2, 0.1, high), 0.002)
    for side, x in ((-1, x0), (1, x1)):
        s.use(dark).box((x + side * 0.05, AWAY + DEEP / 2 + 0.2, high / 2), (0.1, DEEP + 0.2, high), 0.002)
    s.use(dark).box((0, AWAY + DEEP / 2, high + 0.1), (x1 - x0 + 0.2, DEEP + 0.2, 0.05), 0.002)
    n = 8
    for i in range(n):
        s.use(wood(i % 2)).box((x0 + (i + 0.5) * (x1 - x0) / n, AWAY + DEEP / 2, 0.02), ((x1 - x0) / n - 0.010, DEEP + 0.1, 0.05), 0.006)
    z, w, h = high * 0.56, 1.25, 0.85
    s.use(hue("#6d6296", second="#7b70a6", worn=0, vary=0)).box((0, AWAY + DEEP - 0.02, z), (w, 0.02, h), 0.001)
    s.use(wood(0))
    for i in range(4):
        s.box(((i / 3 - 0.5) * w, AWAY + DEEP - 0.045, z), (0.030, 0.03, h), 0.003)
    for j in range(3):
        s.box((0, AWAY + DEEP - 0.045, z + (j / 2 - 0.5) * h), (w + 0.03, 0.03, 0.030), 0.003)


def door(s):
    x0, x1 = to(X0), to(X1)
    front.post(s, X0 - 20, 42)
    front.post(s, X1 + 20, 42)
    for i in range(3):  # its cloth, in three
        w = (x1 - x0) / 3
        s.use(hue("#6a55c8", second="#8370dc", mottle=0.12, worn=0.1, vary=0.02))
        s.sheet([[(x0 + w * (i + u) + 0.010 * (1 - 2 * u) * v, AWAY - 0.02 - 0.03 * v * (1 + 0.8 * (i % 2)) - 0.012 * (1 if u in (0.25, 0.75) else 0) * v - 0.006 * i, up(TOP) - 0.51 * v) for u in (0, 0.25, 0.5, 0.75, 1)] for v in (0, 0.33, 0.66, 1)][::-1])
    s.use(stone(1)).box((0, AWAY - 0.80, 0.05), (x1 - x0 + 0.50, 1.55, 0.20), 0.035)


def wall():
    front.paving()
    s = Shape("doorway-wall", 5)
    front.plaster(s, spans=((-front.EDGE, to(X0) + 0.02), (to(X1) - 0.02, front.EDGE)))
    s.box((0, AWAY + 0.10, up(TOP) + 0.3), (to(X1) - to(X0) + 0.1, 0.20, 0.6), 0.002)
    for i in range(-4, 4):
        unit = X0 - 40 + i * BAY if i < 0 else X1 + 40 + i * BAY
        if -300 < unit < 3600:
            screen(s, unit + 26, 110, 418, 356)
            boards(s, unit + 26, 494, FOOT_OF_BOARDS, 418)
            front.post(s, unit if i < 0 else unit + BAY, 34)
    room(s)
    door(s)
    front.beam(s, TOP - 34, 38)
    front.eaves(s)
    front.paper(s, X0 - 170, 62, 56, "#a9a2d2")
    front.paper(s, X1 + 170, 62, 56, "#a08fd0")
    front.finish(s)


def build(camera, look_only=False):
    wall()
    return camera
