"""The ram's gate in the middle of the north wall: a dark arch with its bars
half up, and over it the two gilt horns and a cluster of amber. No taller than
the seats behind it, so a caption's words keep the sky."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING

from . import ring
from .plan import TOP, bend

GATE_HALF = 1.28           # half the whole front, the piers included
WAY, SPRING = 0.56, 0.72   # half the opening; where its arch springs
OUT = 0.16                 # how far it stands out from the wall


def front(s, y):
    """The piers and what the arch is cut through, in big blocks."""
    n, high = 6, (TOP + 0.02) / 6
    for side in (-1, 1):
        for j in range(n):
            z = (j + 0.5) * high
            over = max(0.0, WAY * WAY - max(0.0, z - high / 2 - SPRING) ** 2)
            near = WAY + 0.20 if z < SPRING else math.sqrt(over) + 0.16
            cut = near + (GATE_HALF - near) * (0.42 if j % 2 else 0.62)
            for a, b in ((near, cut), (cut, GATE_HALF)):
                if b - a > 0.05:
                    s.use(ring.any_block(s, 0.35 if j == 0 else 0.05)).box((side * (a + b) / 2, y + 0.28 - s.rnd.uniform(0, 0.02), z), (b - a - 0.02, 0.56, high - 0.02), 0.03)
    s.use(ring.joint())
    for side in (-1, 1):
        s.box((side * (WAY + GATE_HALF + 0.06) / 2, y + 0.34, TOP / 2), (GATE_HALF - WAY - 0.06, 0.5, TOP), 0.0)
    for side in (-1, 1):  # the arch's shoulders
        s.box((side * 0.72, y + 0.34, (TOP + 1.20) / 2), (0.72, 0.5, TOP - 1.20), 0.0)
    s.box((0, y + 0.34, (SPRING + WAY + TOP) / 2 + 0.06), (2 * GATE_HALF - 0.1, 0.5, TOP - SPRING - WAY), 0.0)


def arch(s, y):
    """Its ring of cut stones, the keystone proud, and the jambs under it."""
    s.use(ring.joint())  # what shows between them
    for k in range(22):
        t0, t1 = math.pi * k / 22, math.pi * (k + 1) / 22
        s.slab([(-q * math.cos(t), SPRING + q * math.sin(t)) for q, t in ((WAY + 0.01, t0), (WAY + 0.24, t0), (WAY + 0.24, t1), (WAY + 0.01, t1))], y + 0.03, y + 0.29)
    for k in range(11):
        t0, t1 = (math.pi * (k + e) / 11 for e in (0.04, 0.96))
        key = k == 5
        far, near = WAY + (0.27 if key else 0.21), y - (0.08 if key else 0.04)
        line = [(-q * math.cos(t), SPRING + q * math.sin(t)) for q, t in ((WAY, t0), (far, t0), (far, t1), (WAY, t1))]
        s.use(ring.tread(k % 3)).slab(line, near, y + 0.30)
    for side in (-1, 1):
        for j in range(3):
            s.use(ring.tread(j)).box((side * (WAY + 0.105), y + 0.13, SPRING * (j + 0.5) / 3), (0.21, 0.36, SPRING / 3 - 0.014), 0.02)


def bars(s, y):
    """Drawn half up: the way was open when they came in."""
    s.use(ring.timber())
    for k in range(6):
        x = -0.45 + 0.18 * k
        s.box((x, y + 0.30, 0.95), (0.065, 0.06, 0.72), 0.008)
    for z in (0.68, 0.98):
        s.box((0, y + 0.26, z), (2 * WAY, 0.05, 0.06), 0.006)


def crown(s, y):
    s.use(ring.tread(1)).box((0, y + 0.24, TOP + 0.10), (2 * GATE_HALF - 0.28, 0.74, 0.14), 0.03)
    for side in (-1, 1):
        ring.horn(s, side * 0.93, y - 0.06, TOP + 0.10, 0.50, side)
    s.use(ring.amber()).crystal((0, y + 0.14, TOP + 0.15), 0.115, 0.44, (0.1, 0, 0.3), 6)
    for side in (-1, 1):
        s.crystal((side * 0.13, y + 0.12, TOP + 0.15), 0.08, 0.29, (0.1, side * 0.5, 0.3), 6)


def gate():
    y = bend(0) - OUT
    s = kit.Shape("ram-gate", 9)
    s.use(ring.hollow()).box((0, y + 0.52, (SPRING + WAY) / 2), (2 * WAY + 0.1, 0.06, SPRING + WAY + 0.06), 0.0)
    front(s, y)
    arch(s, y)
    bars(s, y)
    crown(s, y)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
