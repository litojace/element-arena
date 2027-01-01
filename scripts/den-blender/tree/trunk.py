"""The tree the house is built round: its trunk through floor and roof, its
roots, one strong branch that reaches into the room, and the owl asleep on it."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from curves import through
from foliage import leaf_to_us
from kinds import THING
from kit import TAU, Shape
from mathutils import Vector
from room import EYE, FOCAL, HORIZON, MIDDLE

from . import palette as P
from .shell import ROOF, TRUNK

GIRTH = 0.44
ROOTS = ((-2.55, 0.62), (-1.75, 0.42), (-0.62, 0.60), (0.35, 0.40), (2.9, 0.45))  # which way, how far
# The branch in the drawing: across, row, how far from us, how thick.
BRANCH = ((1385, 262, 8.30, 0.150), (1318, 228, 8.36, 0.125), (1240, 203, 8.44, 0.104), (1150, 196, 8.50, 0.088), (1060, 199, 8.54, 0.075), (985, 188, 8.56, 0.052), (940, 172, 8.58, 0.028))
FORK = ((1214, 206, 8.46, 0.066), (1184, 190, 8.46, 0.056), (1158, 170, 8.44, 0.042), (1138, 146, 8.42, 0.026))
# Leaves in clumps: where each grows, which way in the drawing, how long. A
# clump stirs about the bottom middle of its picture (den-from-foot), so its
# leaves grow from there (modeled/tree.json, "leaves-…").
LEAVES = {
    "tip": ((940, 173, 8.56, 2.75, 0.30), (941, 171, 8.52, 2.05, 0.27), (943, 174, 8.50, 3.25, 0.26), (944, 172, 8.50, 1.25, 0.24)),
    "fork": ((1138, 147, 8.40, 2.6, 0.27), (1140, 147, 8.38, 0.6, 0.27), (1141, 149, 8.36, 3.2, 0.22), (1139, 145, 8.38, 1.6, 0.24)),
    "twig": ((1561, 150, 8.20, 0.2, 0.32), (1556, 150, 8.18, -0.35, 0.27), (1553, 148, 8.18, 1.0, 0.25)),
}
OWL = (1035.0, 194.0, 8.53)


def place(u, row, away):
    """The world's point that shows there, so far from us."""
    return Vector(((u - MIDDLE) / FOCAL * away, away, EYE + (HORIZON - row) / FOCAL * away))


def trunk():
    s = Shape("trunk", 8).use(P.bark())
    x, y = TRUNK
    turn = lambda a, b: math.cos(a - b)

    def out(a, z):
        ridge = 0.020 * math.sin(a * 13 + 0.9 * math.sin(z * 2.1)) + 0.012 * math.sin(a * 23 + z * 1.7)
        flare = 0.10 * math.exp(-z / 0.30) + 0.05 * max(0.0, (z - 2.2)) ** 2
        roots = sum(far * max(0.0, turn(a, way)) ** 26 * math.exp(-z / 0.14) + 0.13 * max(0.0, turn(a, way)) ** 10 * math.exp(-z / 0.34) for way, far in ROOTS)
        return GIRTH + ridge + flare + roots

    zs = np.concatenate([np.linspace(0, 0.5, 26) ** 1.0, np.linspace(0.56, ROOF + 0.55, 40)])
    s.sheet([[(x + out(a, z) * math.cos(a), y + out(a, z) * math.sin(a), z) for a in np.linspace(0, TAU, 241)] for z in zs])
    s.use(P.moss())
    for a0, z0, big in ((-2.28, 0.15, 0.13), (-0.72, 0.19, 0.11), (-1.66, 0.10, 0.075)):
        _moss(s, x, y, out, a0, z0, big)
    s.use(P.plain("#d9ae78", worn=0))  # the heart somebody cut into it
    heart = [(0.062 * math.sin(t) ** 3, 0.062 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t)) / 16) for t in np.linspace(0, TAU, 40)]
    on = lambda dx, dz: (lambda a, z: (x + (out(a, z) + 0.002) * math.cos(a), y + (out(a, z) + 0.002) * math.sin(a), z))(-math.pi / 2 - 0.22 + dx / GIRTH, 0.52 + dz)
    s.tube([on(*p) for p in heart], 0.009, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _moss(s, x, y, out, a0, z0, big):
    """One patch of moss: a low, uneven cushion that lies on the bark."""
    rows = []
    for q in np.linspace(1, 0, 10):
        row = []
        for t in np.linspace(0, TAU, 49):
            far = q * big * (1 + 0.16 * math.sin(3 * t + a0 * 5) + 0.09 * math.sin(7 * t + 1))
            a, z = a0 + far * math.cos(t) / out(a0, z0), max(0.004, z0 + 0.55 * far * math.sin(t))
            up = out(a, z) - 0.004 + 0.030 * math.sqrt(1 - q * q) * (1 + 0.22 * math.sin(4 * t) * q)
            row.append((x + up * math.cos(a), y + up * math.sin(a), z))
        rows.append(row)
    s.sheet(rows, both=True)


def _limb(s, points, knots=0.06):
    """Bark drawn out along a curve, a little knotted."""
    line = through([(*place(u, row, away), thick) for u, row, away, thick in points], 9)
    s.tube([p[:3] for p in line], [p[3] * (1 + knots * math.sin(i * 1.7) + 0.5 * knots * math.sin(i * 4.1)) for i, p in enumerate(line)], 18)
    return line


def branch():
    s = Shape("branch", 9).use(P.bark())
    _limb(s, BRANCH)
    _limb(s, FORK)
    _limb(s, ((1470, 150, 8.30, 0.055), (1520, 142, 8.25, 0.038), (1562, 150, 8.22, 0.022)), 0.03)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def leaves(name):
    """One of its three clumps. They stir, so each is a picture of its own."""
    s = Shape("leaves-" + name, 10)
    for i, (u, row, away, way, long) in enumerate(LEAVES[name]):
        leaf_to_us(s.use(P.leaf(i)), place(u, row, away), way, long)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def owl():
    """Asleep, its feet round the branch."""
    s = Shape("owl", 11)
    fur, pale, dark = P.cloth("#a8845d", "#92704c"), P.cloth("#ead9b8", "#dcc79f"), P.cloth("#7d5d3f", "#6c4e33")
    s.use(fur).ball((0, 0, 0.205), 0.150, (0.98, 0.86, 1.18), 5)
    s.ball((0, -0.012, 0.355), 0.132, (1.08, 0.90, 0.86), 5)
    for side in (-1, 1):
        s.use(fur).lathe([(0.040, 0), (0.026, 0.045), (0.002, 0.095)], 16, at=(side * 0.088, -0.005, 0.425))
        s.use(dark).ball((side * 0.135, -0.005, 0.20), 0.115, (0.42, 0.80, 1.18), 4)
        s.use(pale).ball((side * 0.052, -0.098, 0.362), 0.056, (1, 0.45, 1), 4)
        s.use(P.plain("#4a3326", worn=0)).tube([(side * 0.052 + 0.032 * math.cos(a), -0.126 + 0.012 * abs(math.cos(a)), 0.362 - 0.018 * math.sin(a)) for a in np.linspace(0.1, math.pi - 0.1, 12)], 0.0055, 6)
        s.use(P.plain(P.GOLD, worn=0))
        for k in (-0.024, 0, 0.024):
            s.ball((side * 0.055 + k, -0.095, 0.030), 0.017, (0.8, 1.5, 1.0), 2)
    s.use(pale).ball((0, -0.075, 0.185), 0.105, (0.92, 0.62, 1.15), 4)
    s.use(fur)
    for z, n in ((0.235, 3), (0.195, 4), (0.155, 3)):  # its breast's feathers
        for k in range(n):
            s.ball(((k - (n - 1) / 2) * 0.042, -0.137 + 0.012 * abs(k - (n - 1) / 2), z), 0.012, (1.2, 0.5, 0.8), 2)
    s.use(P.plain(P.GOLD, worn=0)).ball((0, -0.142, 0.336), 0.020, (0.75, 0.9, 1.25), 3)
    kit.stand(s.mesh(), tuple(place(*OWL)), 1.0, 0.0, index=THING)


def build():
    trunk()
    branch()
    owl()
