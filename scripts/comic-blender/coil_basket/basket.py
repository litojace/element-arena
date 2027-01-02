"""Woven of split cane, wider at its mouth, two loops to carry it by; the
washing heaped in it hangs over the rim."""
import math

import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coilworks import palette as P
from kinds import THING
from kit import TAU, Shape, hue

from .views import PANEL

FOOT = 912                                                  # its foot, just out of the picture
BOTTOM, MOUTH, TALL, ROWS, STAKES = 0.52, 0.70, 0.84, 17, 34


def wide(z):
    return BOTTOM + (MOUTH - BOTTOM) * (z / TALL) ** 0.8


def weave(s):
    """Rows of cane, over one stake and under the next."""
    cane = [hue(c, second="#e8c58c", rough=0.6, mottle=0.2, grain=18, bump=0.3, worn=0.3, vary=0) for c in ("#c4935a", "#b98650", "#d0a268")]
    s.use(P.plain("#5b3c2c")).lathe([(wide(z) - 0.030, z) for z in (0.0, 0.2, 0.4, TALL)], 40, close=False)
    n = STAKES * 6
    for j in range(ROWS):
        z = 0.025 + j * (TALL - 0.05) / (ROWS - 1)
        s.use(cane[j % 3])
        ring = []
        for i in range(n + 1):
            a = TAU * i / n
            r = wide(z) + 0.016 * math.cos(STAKES / 2 * a + math.pi * j)
            ring.append((r * math.cos(a), r * math.sin(a), z))
        s.tube(ring, 0.0245, 6)
    s.use(cane[1])
    for i in range(STAKES):
        a = TAU * i / STAKES
        s.tube([(wide(z) * math.cos(a), wide(z) * math.sin(a), z) for z in (0.0, 0.2, 0.42, TALL)], 0.015, 5)


def rim(s):
    s.use(hue("#c99b62", second="#ecc990", rough=0.55, mottle=0.2, worn=0.4, vary=0))
    for turn in (0, math.pi):                               # two canes wound round each other
        s.tube([((MOUTH + 0.012 + 0.024 * math.cos(20 * a + turn)) * math.cos(a), (MOUTH + 0.012 + 0.024 * math.cos(20 * a + turn)) * math.sin(a), TALL + 0.012 + 0.024 * math.sin(20 * a + turn))
                for a in (TAU * i / 240 for i in range(241))], 0.030, 7)
    for side in (-1, 1):
        s.tube([(side * (MOUTH + 0.02 + 0.13 * math.sin(a)), 0.20 * math.cos(a), TALL - 0.02 + 0.10 * math.sin(a)) for a in (math.pi * i / 16 for i in range(17))], 0.030, 9)


def cloth(s, colour, paler, angle, half, hang, high, layer, stripe=None):
    """One piece over the rim: from the heap's top, over the edge, down the
    outside, its folds deeper the lower it hangs. `layer`: how many pieces
    lie under it."""
    rnd = kit.random.Random(layer)
    lift = 0.030 * layer
    f0, f1 = rnd.uniform(0, 6), rnd.uniform(0, 6)
    paths = []
    n, m = 34, 26
    for i in range(n + 1):
        u = i / n * 2 - 1
        a = angle + u * half
        fold = math.sin(u * 7.5 + f0) * 0.5 + math.sin(u * 13 + f1) * 0.25
        line = []
        low = hang * (1 - 0.16 * abs(u) ** 3 + 0.05 * math.sin(3 * u + f1))
        for j in range(m + 1):
            t = j / m
            if t < 0.55:                                    # up on the heap, out to the rim
                w = t / 0.55
                r = 0.10 + (MOUTH + 0.055 - 0.10) * w
                z = TALL + 0.060 + (high - 0.060) * (1 - w ** 2.2) + 0.020 * fold * w
            else:                                           # over it and down
                w = (t - 0.55) / 0.45
                bend = min(1, w / 0.16)
                r = MOUTH + 0.055 + 0.025 * math.sin(bend * math.pi / 2) + 0.030 * fold * (0.4 + w) - 0.085 * w * low / 0.4
                z = TALL + 0.060 - 0.012 * bend - low * max(0, w - 0.06) + 0.030 * fold * (1 - bend)
            line.append(((r + lift) * math.cos(a), (r + lift) * math.sin(a), z + lift))
        paths.append(line)
    s.use(hue(colour, second=paler, rough=0.9, mottle=0.10, grain=22, bump=0.25, worn=0.1, vary=0)).sheet(paths, both=True)
    s.tube([p[-1] for p in paths], 0.011, 6)                # its hem
    if stripe:
        s.use(P.plain(stripe))
        for back in (3, 5):
            s.tube([(p[-back][0] * 1.012, p[-back][1] * 1.012, p[-back][2]) for p in paths], 0.007, 5)


def sock(s, colour, angle):
    """One blue sock over the edge, its toe hanging."""
    r = MOUTH + 0.135
    at = lambda out, turn, z: ((r + out) * math.cos(angle + turn), (r + out) * math.sin(angle + turn), z)
    s.use(hue(colour, second="#8fb4ff", rough=0.9, mottle=0.1, grain=26, bump=0.3, worn=0, vary=0))
    s.tube([at(-0.12, 0, TALL + 0.09), at(-0.02, 0, TALL + 0.085), at(0.02, 0, TALL - 0.02), at(0.0, 0, TALL - 0.17), at(-0.01, 0.05, TALL - 0.225), at(-0.01, 0.17, TALL - 0.245)], [0.050, 0.052, 0.054, 0.052, 0.056, 0.047], 14)
    s.use(P.plain("#fbf4e6")).ball(at(-0.012, 0.185, TALL - 0.246), 0.050, n=3)
    s.ball(at(-0.012, 0.0, TALL - 0.213), 0.053, (1, 1, 0.8), 3)


def heap(s):
    for at, r, colour in (((0, 0.1, TALL + 0.02), 0.46, "#e9e4f0"), ((-0.25, -0.1, TALL + 0.02), 0.30, "#f1e4c8"), ((0.28, 0.0, TALL + 0.03), 0.30, "#a9c0ee")):
        s.use(hue(colour, second="#ffffff", rough=0.9, mottle=0.12, bump=0.3, worn=0, vary=0)).ball(at, r, (1, 1, 0.42), 4)


def build(camera, look_only=False):
    s = Shape("laundry-basket", 3)
    weave(s)
    rim(s)
    heap(s)
    front = -math.pi / 2
    cloth(s, "#e8e2ee", "#ffffff", front + 0.10, 1.05, 0.09, 0.15, 0)
    cloth(s, "#4a7fe0", "#7ba4f4", front - 0.98, 0.42, 0.22, 0.22, 1, "#dfe9ff")
    cloth(s, "#c8473f", "#e2705e", front + 0.78, 0.46, 0.34, 0.23, 2)
    cloth(s, "#e9b93e", "#f7d777", front - 0.24, 0.40, 0.40, 0.23, 3, "#d8493f")
    sock(s, "#5a86ea", front + 0.27)
    away = PANEL.away_at(FOOT)
    k = 350 * away / PANEL.focal / (2 * (MOUTH + 0.16))
    kit.stand(s.mesh(), (0, away + BOTTOM * k, 0), k, index=THING)
    STORM.light()
    return camera
