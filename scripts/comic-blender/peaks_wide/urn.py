"""The offering urn by the road, close by (peaks-urn): bronze gone green in its
hollows, flames cast round its belly, wax run down from its rim, and nobody has
made an offering for so long that a web shuts its mouth."""
import math

import trailkit  # noqa: F401
import kit
from kinds import LITTLE, THING
from kit import Shape, hue
from peaks.props import wax
from peaks.steps import basalt
from peaks_hours import DUSK

from .views import URN, across, high

UNIT, AWAY = 210, 24.0
MOUTH, FOOT = 640, 838       # the rows its rim and its foot show on
K = AWAY / URN.focal
TALL = (FOOT - MOUTH) * K
WIDE = 158 * K               # its belly's radius
# Its outline: out from the middle against its belly, up against its height.
SIDE = ((0.50, 0.0), (0.54, 0.05), (0.80, 0.18), (0.97, 0.34), (1.0, 0.50), (0.95, 0.66), (0.84, 0.80), (0.80, 0.88), (0.90, 0.93), (0.94, 0.965), (0.92, 1.0))
TONGUES = 14


def out(v):
    """Its radius `v` of the way up."""
    for (r0, v0), (r1, v1) in zip(SIDE, SIDE[1:]):
        if v <= v1:
            return WIDE * (r0 + (r1 - r0) * (v - v0) / (v1 - v0))
    return WIDE * SIDE[-1][0]


def round_it(a, v, proud=0.0):
    r = out(v) + proud
    return r * math.cos(a), r * math.sin(a), v * TALL


def body(s):
    bronze = hue("#c07a46", second="#8a8a62", rough=0.46, metal=0.25, mottle=0.24, bump=0.4, worn=0.5, vary=0)
    inside = [(WIDE * 0.80, TALL * 0.985), (WIDE * 0.72, TALL * 0.86), (WIDE * 0.84, TALL * 0.62), (0.004, TALL * 0.55)]
    s.use(bronze).lathe([(WIDE * r, TALL * v) for r, v in SIDE] + inside[:2], 72, close=False)
    s.use(hue("#3a2c34", second="#54424a", worn=0, vary=0)).lathe(inside[1:], 48, close=False)
    for v in (0.34, 0.66):
        s.use(bronze).tube([round_it(a, v, 0.002) for a in (math.tau * i / 72 for i in range(73))], 0.0075, 8)
    gold = hue("#c08a52", second="#a9743f", rough=0.38, metal=0.5, worn=0.5, vary=0)
    for n in range(TONGUES):            # the flames between the two bands
        at = math.tau * n / TONGUES
        rows = []
        for i in range(13):
            t = i / 12
            half, lean = 0.155 * math.sqrt(min(1, 5 * t + 0.15)) * (1 - t) ** 0.75, 0.10 * math.sin(t * 2.6)
            rows.append([round_it(at + lean + side * half, 0.365 + 0.265 * t, 0.007 * (1 - side * side)) for side in (-1, -0.5, 0, 0.5, 1)])
        s.use(gold).sheet(rows, both=True)
    for side in (-1, 1):                # two handles: out of its shoulder, back at its belly
        loop = [(0.78, 0.765), (1.12, 0.80), (1.27, 0.69), (1.28, 0.54), (1.16, 0.42), (0.90, 0.40)]
        path = [(side * WIDE * r, 0, TALL * v) for r, v in smooth_line(loop)]
        s.use(bronze).tube(path, 0.0165, 12)


def smooth_line(points, per=6):
    """Through its points, no corner at any."""
    p = [points[0], *points, points[-1]]
    made = []
    for i in range(1, len(p) - 2):
        for j in range(per):
            t = j / per
            made.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3) for a, b, c, d in zip(*p[i - 1:i + 3])))
    return made + [points[-1]]


def hang(a, v):
    """Where wax runs: off the rim, straight down till the shoulder takes it."""
    return round_it(a, v, max(0.004, WIDE * 0.945 - out(v)))


RUNS = (((-2.52, 0.68, 0.015), (-2.33, 0.80, 0.011), (-2.12, 0.50, 0.018), (-1.93, 0.76, 0.011)),
        ((-1.36, 0.80, 0.011), (-1.20, 0.56, 0.018), (-1.00, 0.74, 0.013), (-0.80, 0.64, 0.015), (-0.62, 0.84, 0.010)))


def drips(s):
    """Two spills over the rim: a lip of wax along it, and what ran from each,
    wide where it leaves the lip, thin in the middle, a drop at its end."""
    for n, spill in enumerate(RUNS):
        s.use(wax(n))
        first, last = spill[0][0] - 0.10, spill[-1][0] + 0.10
        arc = [first + (last - first) * i / 24 for i in range(25)]
        full = [math.sin(math.pi * i / 24) ** 0.4 for i in range(25)]
        for deep, r in ((0.90, 0.021), (0.945, 0.019)):
            s.tube([(WIDE * deep * math.cos(a), WIDE * deep * math.sin(a), TALL * (1.0 if deep < 0.94 else 0.985)) for a in arc], [r * k + 0.001 for k in full], 12)
        for i, (a, low, r) in enumerate(spill):
            path = [hang(a + 0.012 * math.sin(3 * t + i), 0.99 + (low - 0.99) * t) for t in (k / 18 for k in range(19))]
            girth = [r * (0.72 + 1.1 * math.exp(-6 * k / 18) + 0.30 * max(0, k / 18 - 0.6) ** 1.5 * 4) for k in range(19)]
            s.tube(path, girth, 12).ball(path[-1], girth[-1], (1, 1, 1.35), 3)


def web():
    """Threads from rim to rim, rings slung between them, its maker at home."""
    s = Shape("urn-web", 3).use(hue("#f4f0f4", glow=0.25, worn=0, vary=0))
    n, r, z = 14, WIDE * 0.84, TALL * 0.975
    middle = (0.02, 0.03)
    at = lambda i, t: (middle[0] + (r * math.cos(math.tau * i / n) - middle[0]) * t, middle[1] + (r * math.sin(math.tau * i / n) - middle[1]) * t, z - 0.030 * (1 - t))
    for i in range(n):
        s.tube([at(i, 0.0), at(i, 0.5), at(i, 1.0)], 0.0011, 4)
        for t in (0.18, 0.34, 0.50, 0.66, 0.82):
            a, b = at(i, t), at(i + 1, t)
            s.tube([a, tuple((p + q) / 2 * (0.97 if k < 2 else 1) - (0.004 if k == 2 else 0) for k, (p, q) in enumerate(zip(a, b))), b], 0.0008, 4)
    s.use(hue("#4a3444", second="#6a4c5c", worn=0.2, vary=0))
    x, y, z = at(10.6, 0.52)
    s.ball((x, y, z + 0.012), 0.017, (1, 1.1, 0.85), 2).ball((x, y - 0.018, z + 0.010), 0.010, n=2)
    for side in (-1, 1):
        for k in range(4):
            a = 0.55 * k - 0.85
            s.tube([(x, y, z + 0.012), (x + side * 0.026 * math.cos(a), y + 0.026 * math.sin(a), z + 0.022), (x + side * 0.042 * math.cos(a), y + 0.042 * math.sin(a), z)], 0.0018, 5)
    return s.mesh()


def build(camera, look_only=False):
    at = (across(UNIT, AWAY, URN), AWAY, high(FOOT, AWAY, URN))
    s = Shape("urn", 2)
    body(s)
    drips(s)
    kit.stand(s.mesh(), at, index=THING)
    kit.stand(web(), at, index=LITTLE)
    s = Shape("urn-post", 4).use(basalt()[0])
    s.lathe([(WIDE * 0.92, -0.6), (WIDE * 0.92, -0.016), (WIDE * 0.86, 0.0), (0.004, 0.0)], 6, smooth=False, close=False)
    kit.stand(s.mesh(), at, 1.0, math.pi / 6, index=THING)
    DUSK.light()
    return camera
