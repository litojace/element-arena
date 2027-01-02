"""A cat asleep, curled up: her chin on her paws, her tail round in front."""
import math

import comickit  # noqa: F401
import numpy as np
from curves import through
from kit import TAU
from mathutils import Vector


def asleep(s, at, ginger, deep, cream, ear, nose, dark):
    """`at`: the middle of her underside, in the shape's own units; she is
    about 70 of them wide. Her coat, its stripes, her muzzle and paws, the
    inside of her ears, her nose, her eyes' line."""
    s.use(ginger).ball(at + Vector((6, 4, 16)), 1, (34, 22, 17), 5)
    s.ball(at + Vector((24, 2, 14)), 1, (18, 19, 15), 4)
    for t in (-0.34, 0.0, 0.34, 0.66):  # stripes over her back
        x = 8 + 30 * t
        half = math.sqrt(max(0, 1 - ((x - 6) / 34) ** 2))
        s.use(deep).tube([at + Vector((x + 1.5 * math.cos(a), 4 + 22 * half * math.cos(a) * 1.005, 16 + 17 * half * math.sin(a) * 1.005)) for a in np.linspace(1.0, 2.75, 14)], [0.4] + [1.9] * 12 + [0.4], 7)
    head = at + Vector((-24, -10, 13))
    s.use(ginger).ball(head, 1, (15, 13.5, 12.5), 5)
    for side, x in ((-1, -9), (1, 7)):
        s.tube([head + Vector((x, 1, 8)), head + Vector((x + side * 2.5, 0, 19))], [6, 0.6], 12)
        s.use(ear).tube([head + Vector((x, -2.8, 9)), head + Vector((x + side * 2.1, -2.0, 15.5))], [3.4, 0.4], 10).use(ginger)
    s.use(cream).ball(head + Vector((-1, -9.5, -4)), 1, (7.5, 6, 5), 4)
    s.use(nose).ball(head + Vector((-1, -15.2, -1.6)), 1.5, (1.2, 0.7, 0.9), 3)
    s.use(dark)
    for x in (-7.5, 5.5):  # shut eyes, content
        s.tube([head + Vector((x + 3.3 * math.cos(a), -12.6 + 0.10 * x * x * 0.1, 3.2 + 2.4 * math.sin(a))) for a in np.linspace(math.pi, TAU, 9)], 0.62, 6)
    s.use(deep)
    for x in (-4.5, -1, 2.5):
        s.tube([head + Vector((x, -9.0, 9.0)), head + Vector((x, -5.0, 11.8))], [0.9, 0.5], 6)
    s.use(cream)
    for x in (-32, -17):
        s.ball(at + Vector((x, -22, 3.5)), 1, (6.5, 6, 4), 3)
    tail = [at + Vector(p) for p in ((40, -4, 7), (42, -16, 6), (30, -23, 5.5), (14, -26, 5.5), (0, -27, 5.5), (-9, -28, 6))]
    path = through([tuple(p) for p in tail], 6)
    s.use(ginger).tube(path, [5.6 - 0.7 * i / len(path) for i in range(len(path))], 14)
    s.use(cream).ball(path[-1], 5.1, (1.3, 1, 1), 3)
    for i in (9, 15, 21):
        s.use(deep).tube([path[i], path[i + 1]], 5.6, 14)
