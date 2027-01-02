"""The third zone's cover: a shut moon gate, a garden wall under tiles, a scholar's
rock in its tray with candle-pale crystals, a stone lantern. Each fills its solid
footprint and is nowhere drawn outside it."""
import math

import courtkit  # noqa: F401
import kit
from built import Built, at
from rock import Beds, Cut, Stone, block, chipped

from spire import stones
from spire.crystal import cluster
from spire.stones import TIP, cap, courses, joined, lit_wall, wall

from .looks import brass, candle, plaster, wood
from .palette import LIMESTONE, LIMESTONE_LOW, P
from .roofs import hipped, ridge, saddle


ROCK = Stone(tones=(LIMESTONE, "#9b9ea0", LIMESTONE_LOW, "#a8a7a2"), top="#c4c5c2", dust="#8f938f", crack=P.crack, bed=0.16, seed=23)


def round_wall(s, middle, left, right, low, high, heart, r, front, back):
    """A plaster wall with a round opening in it: two halves that meet over and
    under the circle."""
    for side in (-1, 1):
        edge = left if side < 0 else right
        bow = [(middle + side * r * math.sin(t), heart + r * math.cos(t)) for t in (math.pi * n / 24 for n in range(25))]
        half = [(middle, high), *bow, (middle, low), (edge, low), (edge, high)]
        s.solid(*([(a, d, u) for a, u in (half if side > 0 else half[::-1])][::-1] for d in (front, back)))


def leaves(s, p, middle, heart, r, front, back):
    """The gate's two round leaves, shut: planks, brass studs, and a pale moon
    where they meet."""
    planks = 4
    for side in (-1, 1):
        for k in range(planks):
            a, b = (r * (k + e) / planks for e in (0.03, 0.97))
            b = min(b, r - 0.4)
            arc = [(c, math.sqrt(max(0.0, r * r - c * c))) for c in (a + (b - a) * n / 5 for n in range(6))]
            plank = [(middle + side * c, heart + d) for c, d in arc] + [(middle + side * c, heart - d) for c, d in arc[::-1]]
            s.use(wood(k)).solid(*([(c, d, u) for c, u in (plank if side < 0 else plank[::-1])] for d in (front, back)))
            for up in (-0.45, 0.45):
                if abs(up) * r < math.sqrt(max(0.0, r * r - b * b)) - 2 and k:
                    s.use(brass()).ball(at(middle + side * (a + b) / 2, front, heart + up * r), 0.013, n=1)
    ring = lambda far, d: [(middle + far * math.cos(t), d, heart + far * math.sin(t)) for t in (math.tau * n / 28 for n in range(28))]
    s.use(brass()).solid(ring(r * 0.30, front + 0.7), ring(r * 0.30, front - 1))
    s.use(candle(p, 0.5)).solid(ring(r * 0.22, front + 1.2), ring(r * 0.22, front - 1))


def gate(p, name, x, y, w, h, seed):
    """A moon gate, shut, under a roof of its own."""
    s, front, deep = Built(name), y + h - 1, 22
    back, middle = front - deep, x + w / 2
    high, eave = h - deep / 2 - 6, h - deep / 2 - 23     # its horns stand on that
    r = min(w * 0.31, (eave - 15) / 2 - 2)
    heart = (9 + eave) / 2 - 0.5
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 9, 1, w / 3, seed)
    s.use(plaster())
    round_wall(s, middle, x + 5, x + w - 5, 9, eave, heart, r, front - 3, back + 3)
    for k in range(12):
        a, b = (math.tau * (k + e) / 12 for e in (0.03, 0.97))
        wedge = [(middle + far * math.cos(t), heart + far * math.sin(t)) for far, t in ((r - 1, a), (r + 4.5, a), (r + 4.5, b), (r - 1, b))]
        s.use(cap(p) if k % 2 else lit_wall(p)).solid(*([(a_, d, u) for a_, u in wedge] for d in (front - 1.4, front - 7)))
    leaves(s, p, middle, heart, r - 0.5, front - 7, back + 6)
    for a in (x + 2, x + w - 8):
        s.use(wood(1)).block(a, a + 6, back + 2, front - 1.2, 9, eave, 0.01)
    hipped(s, middle, front - deep / 2, w / 2 - 2.5, deep / 2 - 1.5, (w / 2 - 15, 0.6), eave, high - 2)
    ridge(s, x + 14, x + w - 14, front - deep / 2, high, 7)
    return s.done()


def garden_wall(p, name, x, y, w, h, seed):
    """A plaster wall that runs away from us under a ridge of tiles; a small
    window in its end, a candle behind it."""
    s, front, high = Built(name), y + h - 1, 42
    back, middle, eave = y + high + 6, x + w / 2, 25
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 8, 1, 36, seed)
    s.use(plaster())
    end = [(x + 7, 8), (x + w - 7, 8), (x + w - 7, eave - 1), (x + w * 0.75, eave + 3), (middle, high - 6), (x + w * 0.25, eave + 3), (x + 7, eave - 1)]
    s.solid(*([(a, d, u) for a, u in end] for d in (front - 3, back)))
    s.use(candle(p, 0.55)).block(middle - 11, middle + 11, front - 6, front - 2.6, 13, 26, 0)
    s.use(wood(1))
    for a in (-11, -3.7, 3.7, 11):
        s.block(middle + a - 0.9, middle + a + 0.9, front - 6, front - 1.6, 12, 27, 0.003)
    for up in (12, 19, 26):
        s.block(middle - 12.5, middle + 12.5, front - 6, front - 1.4, up - 0.9, up + 0.9, 0.003)
    saddle(s, x + 0.5, x + w - 0.5, back, front - 0.5, eave, high - 3)
    return s.done()


CUT = Cut(profile=((0, 0.02), (0.4, 0.0), (1, 0.06)), lumps=0.018, beds=0.008, cracks=0.014, apart=0.35, chips=0.010, dust=0.06, round=0.016, fine=0.007, lip=0.5, broken=0.02)


def scholars_rock(p, name, x, y, w, h, seed):
    """A craggy rock set up in a stone tray, as in a scholar's garden; crystals as
    pale as candles stand in it."""
    front, middle, way = y + h - 1, x + w / 2, 1 if seed % 2 else -1
    tray = Built(name)
    courses(tray, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 9, 1, w / 2, seed)
    tray.use(cap(p)).block(x + 3, x + w - 3, front - 29.5, front - 2.5, 8, 12.5, 0.02)
    tray.use(wall(p)).block(x + 8, x + w - 8, front - 25, front - 7, 12, 13.5, 0.004)
    beds = Beds(ROCK)
    crag = lambda k, a, b, back, near, top: block(f"{name}-{k}", chipped(middle + way * a if way > 0 else middle - b, front - back, middle + way * b if way > 0 else middle - a, front - near, 6, seed + k), top, ROCK, beds, CUT, foot=10, seed=seed + k)
    parts = [crag(0, -29, 3, 26, 10, 40), crag(1, -6, 29, 25, 9, 31), crag(2, -20, 14, 16, 6, 23)]
    s = Built(name + "-c")
    cluster(s, p, middle - way * 6, front - 21, 33, w * 0.74, h + TIP - 17 - 42, seed, 5, 3)
    cluster(s, p, middle + way * 17, front - 11, 26, w * 0.34, 30, seed + 1, 3, 3)
    return joined([tray.done(), *parts, s.done()])


def lantern(p, name, x, y, w, h, seed):
    """A great lantern of stone: a candle in a six-sided house under a hat with
    swept corners."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    axis = front - 16
    six = lambda look, line, smooth=False, n=6: s.use(look).round(middle, axis, line, n=n, smooth=smooth, close=False)
    courses(s, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 10, 1, w / 3, seed)
    s.use(cap(p)).block(x + 9, x + w - 9, front - 28.5, front - 3.5, 10, 15, 0.02)
    six(wall(p), [(0, 15), (16, 15), (13, 20), (10.5, 24)], True, 20)
    six(lit_wall(p), [(10.5, 24), (9.5, 33), (11, 40)], True, 20)
    six(cap(p), [(9.5, 30.5), (12, 31.6), (12, 34), (9.5, 35)], True, 20)
    six(lit_wall(p), [(11, 39), (24, 45), (24, 49.5), (0, 49.5)])
    six(candle(p, 1.1), [(15.5, 49), (15.5, 69)])
    for k in range(6):
        t = math.tau * k / 6
        a, b = middle + 16.5 * math.cos(t), axis - 16.5 * 0.65 * math.sin(t)
        s.use(wall(p)).rod([(a, b, 49), (a, b, 70)], 2.5, 6)
    six(wall(p), [(0, 68.5), (19, 68.5), (34, 71), (33, 74.5), (19, 82), (8, 87), (0, 88)])
    for k in range(6):
        t = math.tau * k / 6
        s.use(cap(p)).tube([at(middle + far * math.cos(t), axis - far * 0.65 * math.sin(t), up) for far, up in ((9, 87), (20, 82.5), (32, 75.5), (37.5, 78.5))], [0.018, 0.022, 0.030, 0.012], 7)
    six(cap(p), [(0, 86), (5.5, 87), (7, 90), (4, 94), (0.4, 97.5)], True, 14)
    return s.done()


def cover(p, layout):
    return stones.cover(p, layout, dict(gates=gate, walls=garden_wall, crystals=scholars_rock, captain=scholars_rock, pylons=lantern))
