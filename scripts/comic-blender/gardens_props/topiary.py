"""A hedge clipped into a sitting cat, asleep, round enough to pat; its
clippings on the ground (paint/gardens-topiary.ts: the same balls)."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from gardens_moon import moonlight
from kinds import THING
from kit import Shape, hue

from .leafage import DARK, fallen, over_balls
from .views import EASELS

E = EASELS["topiary"]
U = E.px()
FOOT = 778
HEAD = (332, 282, 142)
# Across, down, radius, and how far toward us, all in the picture's pixels.
BODY = ((360, 560, 168, 0), (350, 470, 138, 0), (470, 640, 138, 0), (250, 650, 128, 0), (498, 676, 104, 60))
PAWS = tuple((x, y, r, 110) for x, y, r in ((286, 640, 58), (282, 700, 54), (272, 730, 48), (388, 646, 58), (388, 704, 54), (380, 730, 48)))
FACE = ((*HEAD, 60), (262, 318, 88, 100), (402, 318, 88, 100))
TAIL = tuple((610 + math.sin(t * 2.6) * 62 - t * 26, FOOT - 52 - t * 268, 50 - t * 14, 20) for t in (i / 11 for i in range(12)))
EARS = ((254, 226, -34), (410, 226, 34))


def ball(x, y, r, near):
    wx, wy, wz = E.at(x, y)
    return wx, wy - near * U, wz, r * U


def skin(px, py, balls=FACE):
    """Where on those balls a place of the picture lies."""
    x, y, z = E.at(px, py)
    front = []
    for bx, by, bz, q in (ball(*b) for b in balls):
        left = q * q - (x - bx) ** 2 - (z - bz) ** 2
        if left > 0:
            front.append(by - math.sqrt(left))
    return x, min(front), z


def smile():
    """Shut eyes and a small smile, as lines of the picture."""
    cx, cy = HEAD[0], HEAD[1] + 18
    arc = lambda x, y, r: [(x + r * math.cos(a), y + r * math.sin(a)) for a in np.linspace(math.pi * 0.10, math.pi * 0.90, 12)]
    curl = lambda s: [(cx + s * (42 - 42 * t), cy + 40 + 20 * math.sin(math.pi * t) + 4 * t) for t in np.linspace(0, 1, 10)]
    return [(arc(cx - 66, cy - 24, 30), 9), (arc(cx + 66, cy - 24, 30), 9), (curl(-1), 7), (curl(1), 7)]


def between_legs():
    """The gaps between its front legs and its body."""
    return [([(x + lean * t, 628 + 115 * t) for t in np.linspace(0, 1, 12)], 9) for x, lean in ((336, -10), (226, -4), (448, -12))]


def carve(lines, balls):
    """The lines cut into it: each one's points on it, and how wide."""
    return [([skin(*p, balls) for p in line], wide * U) for line, wide in lines]


def in_a_groove(cuts):
    def bare(places):
        gone = np.zeros(len(places), bool)
        for points, wide in cuts:
            for x, y, z in points:
                gone |= (np.hypot(places[:, 0] - x, places[:, 2] - z) < wide * 1.25) & (places[:, 1] < y + 0.05)
        return gone
    return bare


def ear(i, x, y, lean):
    """Two cuts of the shears to a point, dark inside."""
    n, tall, half = 9, 150, 62
    fat = [ball(x + lean * t, y + 26 - (tall + 12) * t, half * (1 - t) * 0.86 + 3, 40) for t in np.linspace(0, 0.96, n)]
    a, b = ball(x + lean * 0.25, y - 14, 1, 40), ball(x + lean * 0.75, y - 92, 1, 40)

    def bare(places):
        t = np.clip((places[:, 2] - a[2]) / (b[2] - a[2]), 0, 1)
        off = np.abs(places[:, 0] - (a[0] + (b[0] - a[0]) * t))
        return (off < 30 * U * (1 - t) ** 0.8) & (places[:, 2] > a[2]) & (places[:, 2] < b[2]) & (places[:, 1] < a[1])
    over_balls(f"cat-ear-{i}", fat, 13 * U, 60 + i, bare, 0.8)


def stand():
    face, legs = carve(smile(), FACE), carve(between_legs(), BODY + PAWS)
    over_balls("cat-tail", [ball(*b) for b in TAIL], 22 * U, 11)
    over_balls("cat-body", [ball(*b) for b in BODY], 22 * U, 21, in_a_groove(legs))
    over_balls("cat-paws", [ball(*b) for b in PAWS], 16 * U, 41, in_a_groove(legs))
    for i, e in enumerate(EARS):
        ear(i, *e)
    over_balls("cat-head", [ball(*b) for b in FACE], 15 * U, 51, in_a_groove(face))
    s = Shape("cat-lines").use(hue("#0c1a1c", worn=0, vary=0))
    for points, wide in face + legs:
        s.tube([(x, y - wide * 2.3, z) for x, y, z in points], wide * 0.72, 8)
    x, y, z = skin(HEAD[0], HEAD[1] + 44)
    s.use(hue("#93c98c", worn=0)).ball((x, y - 16 * U, z), 12 * U, (1.35, 0.6, 0.85), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    x0, y, z = E.at(30, FOOT)
    x1 = E.at(730, FOOT)[0]
    fallen("cat-clippings", x0, x1, y - 0.16, y + 0.05, 130, 19 * U, 33, z)


def night():
    moonlight(way=(0.42, 0.62, -0.66), strong=3.0, sky_strong=0.95)


def build(camera, look_only=False):
    stand()
    night()
    return E.camera
