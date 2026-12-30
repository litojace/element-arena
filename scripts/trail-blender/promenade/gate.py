"""The West Arch: a wall of marble slanting away over the road, a tall
opening in it for the runway, a gilt sun over that."""
import math

from kit import Shape, hue

from . import palette as P
from .land import marble
from .props import gilt, sunburst

NEAR, FAR_END = (1.08, -1.18), (2.32, 2.34)   # where its two piers' outer ends stand
HIGH, THICK = 2.50, 0.42
OPEN, OPEN_HIGH = 1.16, 1.92                   # half the opening, and how high it is


def west_gate():
    dx, dy = FAR_END[0] - NEAR[0], FAR_END[1] - NEAR[1]
    long, turn = math.hypot(dx, dy), math.atan2(dy, dx)
    s = Shape("westGate")
    s.move(((NEAR[0] + FAR_END[0]) / 2, (NEAR[1] + FAR_END[1]) / 2, -0.05), (0, 0, turn))
    h, t = long / 2, THICK / 2
    stone = hue(P.MARBLE, second=P.MARBLE_LIT, blocks=(0.46, 0.23, P.VEIN, 0), mottle=0.09, worn=0.35, vary=0)
    for sx in (-1, 1):  # each pier, and what of the wall stands over it
        curve = [(sx * OPEN * math.cos(a), OPEN_HIGH - OPEN + OPEN * math.sin(a)) for a in [math.pi / 2 * i / 14 for i in range(15)]]
        ring = [(sx * OPEN, 0), (sx * h, 0), (sx * h, HIGH), (0, HIGH)] + curve[::-1]
        s.use(stone).slab(ring[::sx], -t, t)
        x = sx * (OPEN + h) / 2
        w = h - OPEN
        s.use(marble(1)).box((x, 0, 0.09), (w + 0.12, THICK + 0.14, 0.22), 0.016)
        s.use(marble(0)).box((x, 0, OPEN_HIGH - OPEN), (w + 0.06, THICK + 0.10, 0.08), 0.012)
        s.use(gilt()).box((x, 0, OPEN_HIGH - OPEN - 0.055), (w + 0.03, THICK + 0.05, 0.022), 0.004)
        s.use(marble(2)).box((x, -t - 0.012, (OPEN_HIGH - OPEN) * 0.55), (w * 0.52, 0.03, (OPEN_HIGH - OPEN) * 0.52), 0.010)
    for i in range(15):  # the arch's own stones
        a0, a1 = math.pi * i / 15 + 0.012, math.pi * (i + 1) / 15 - 0.012
        s.use(marble(i % 2)).slab([(k * math.cos(a), OPEN_HIGH - OPEN + k * math.sin(a)) for k, a in ((OPEN, a0), (OPEN + 0.17, a0), (OPEN + 0.17, a1), (OPEN, a1))], -t - 0.030, t + 0.03)
    s.use(gilt()).box((0, 0, HIGH - 0.14), (long + 0.03, THICK + 0.05, 0.026), 0.005)
    s.use(marble(0)).box((0, 0, HIGH + 0.03), (long + 0.16, THICK + 0.16, 0.10), 0.016)
    s.use(marble(1)).box((0, 0, HIGH + 0.11), (long + 0.06, THICK + 0.06, 0.07), 0.012)
    for sx in (-1, 1):
        s.use(marble(0)).box((sx * (h - 0.12), 0, HIGH + 0.18), (0.20, 0.20, 0.09), 0.010)
        s.use(gilt()).ball((sx * (h - 0.12), 0, HIGH + 0.29), 0.085, n=3)
    sunburst(s, 0, -t - 0.02, OPEN_HIGH + 0.18, 0.36, whole=False)
    s.move()
    return s.mesh()
