"""What stands about on the boardwalk, and the lanterns that hang there."""
import math

import trailkit  # noqa: F401
import things as kinds_of
from decking import weathered
from kit import TAU, Shape
from things import rope


def lantern(s, at, k=1.0, glow=0.35):
    """A brass lantern hanging by its ring from the point `at`."""
    x, y, z = at
    p = lambda pairs: [(r * k, h * k) for r, h in pairs]
    s.use(kinds_of.iron()).tube([(x, y, z), (x, y, z - 0.07 * k)], 0.006 * k, 6)
    s.use(kinds_of.gold())
    s.lathe(p([(0.066, -0.125), (0.068, -0.115), (0.030, -0.075), (0.010, -0.068)]), 8, at, smooth=False)
    s.lathe(p([(0.060, -0.285), (0.064, -0.275), (0.064, -0.262), (0.050, -0.258)]), 8, at, smooth=False)
    s.use(kinds_of.lantern_glass("#fff0c4", glow=glow)).lathe(p([(0.046, -0.262), (0.050, -0.19), (0.046, -0.122)]), 8, at, smooth=False)
    s.use(kinds_of.gold())
    for i in range(4):
        a = (i + 0.5) * TAU / 4
        s.tube([(x + 0.052 * k * math.cos(a), y + 0.052 * k * math.sin(a), z - h * k) for h in (0.27, 0.115)], 0.006 * k, 5)


def lamp(seed):
    """The lamp's post, through the planks, an arm to its right."""
    s = Shape("dock-lamp", seed)
    s.use(weathered(2)).tube([(0, 0, -0.2), (0.006, 0, 0.8), (0, 0, 1.56)], [0.060, 0.056, 0.052], 16)
    s.box((0.17, 0, 1.36), (0.34, 0.060, 0.060), 0.010)
    s.use(weathered(0)).tube([(0.035, 0, 1.12), (0.235, 0, 1.335)], 0.020, 8)
    s.use(rope())
    for z in (1.085, 1.115, 1.145):
        s.lathe([(0.052, z - 0.015), (0.067, z), (0.052, z + 0.015)], 16, close=False)
    lantern(s, (0.295, 0, 1.335), 1.25, glow=0.5)
    return s.mesh()


def coil(seed):
    """A rope coiled down on the planks, its end tucked in."""
    s = Shape("coil", seed).use(rope("#d2b27c"))
    thick = 0.019
    line = []
    for layer in range(3):
        out = [0.072 + 0.0385 * i / 24 for i in range(49)] if layer % 2 == 0 else [0.149 - 0.0385 * i / 24 for i in range(49)]
        line += [(r * math.cos(i * TAU / 24), r * math.sin(i * TAU / 24), thick + layer * 0.034) for i, r in enumerate(out)]
    s.tube(line, thick, 8)
    return s.mesh()
