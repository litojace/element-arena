"""Rock for any land: flat-topped buttes, and basalt in upright columns."""
import math

import kit
from kinds import THING
from noise import smooth


def butte(d):
    """A butte's height, 0 to 1, by how far out a point lies (its own edge is
    at 1): a flat top, sheer sides with a ledge, a skirt of fallen stone."""
    return smooth(1.02, 0.93, d) * 0.55 + smooth(1.22, 1.13, d) * 0.27 + smooth(1.75, 1.15, d) * 0.18


def columns(name, height, box, sides, tops, r=0.13, seed=1, foot=-0.7):
    """Six-sided columns shoulder to shoulder over `box` (x0, x1, y0, y1),
    each as tall as `height(x, y)` says there; none where that is None."""
    s = kit.Shape(name, seed)
    x0, x1, y0, y1 = box
    dx, dy = r * math.sqrt(3), r * 1.5
    ring = lambda x, y, k, z: [(x + r * k * math.sin(i * math.tau / 6), y + r * k * math.cos(i * math.tau / 6), z) for i in range(6)]
    for j in range(int((y1 - y0) / dy) + 1):
        for i in range(int((x1 - x0) / dx) + 1):
            x, y = x0 + (i + 0.5 * (j % 2)) * dx, y0 + j * dy
            top = height(x, y)
            if top is None:
                continue
            top += s.rnd.uniform(-0.055, 0.055)
            v = ring(x, y, 0.985, foot) + ring(x, y, 0.985, top - 0.014) + ring(x, y, 0.88, top)
            s.use(sides[s.rnd.randrange(len(sides))]).add(v, [(k * 6 + (q + 1) % 6, k * 6 + q, k * 6 + 6 + q, k * 6 + 6 + (q + 1) % 6) for k in (0, 1) for q in range(6)])
            s.use(tops[s.rnd.randrange(len(tops))]).add(ring(x, y, 0.88, top), [(5, 4, 3, 2, 1, 0)])
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)
