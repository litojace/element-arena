"""The fourth zone's cover: a shut door under a crescent, a low wall with a sky
chart along its top, rose crystal broken out of marble, a star globe on its stand.
Each fills its solid footprint and is nowhere drawn outside it."""
import math

import courtkit  # noqa: F401
import numpy as np
from built import Built, at
from rock import Beds, Cut, block, chipped

from spire import stones
from spire.crystal import cluster, crystal, glass
from spire.flat import crescent_line, lying, standing, star_line
from spire.stones import TIP, cap, column, courses, joined, lit_wall, rock_of, wall

from .looks import enamel, gold


def gate(p, name, x, y, w, h, seed):
    """Two leaves of night-blue enamel between columns, shut; a gold crescent
    stands on the arch."""
    s, front, deep = Built(name), y + h - 1, 20
    back, middle = front - deep, x + w / 2
    inner = w * 0.29
    high = h + TIP - deep - 2 - 19     # the arch's top; the crescent stands on it
    spring = high - inner - 8
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 9, 1, w / 3, seed)
    # The leaves, a star let into each, the seam between them.
    for side in (-1, 1):
        edge = [(middle + side * 0.5, 9), (middle + side * 0.5, spring + inner - 1)]
        edge += [(middle + side * inner * math.sin(t), spring + inner * math.cos(t)) for t in np.linspace(0.12, math.pi / 2, 10)]
        edge.append((middle + side * inner, 9))
        standing(s.use(enamel()), edge if side < 0 else edge[::-1], front - 8, back + 3)
        for up, r in ((spring + 1, 4.6), (9 + (spring - 9) * 0.42, 3.4)):
            standing(s.use(gold()), star_line(middle + side * inner * 0.50, up, r), front - 7, front - 9)
        s.use(gold()).block(middle + side * 2.6 - 0.8, middle + side * 2.6 + 0.8, front - 9, front - 6, 9 + (spring - 9) * 0.5, 9 + (spring - 9) * 0.5 + 9, 0.003)
    s.use(wall(p))
    bow = [(middle - inner * math.cos(t), spring + inner * math.sin(t)) for t in np.linspace(0, math.pi, 25)]
    left, right = x + 7, x + w - 7
    over = [(right - far, up) for far, up in ((0, spring), (0, high - 12), (8, high - 3), (20, high), )]
    around = [*over, *((left + right - a, up) for a, up in over[::-1]), (middle - inner, spring), *bow, (middle + inner, spring)]
    standing(s, around, front - 4, back + 2)
    for k in range(9):
        a, b = (math.pi * (k + e) / 9 for e in (0.03, 0.97))
        ring = [(middle + r * math.cos(t), spring + r * math.sin(t)) for r, t in ((inner - 1, a), (inner + 5.5, a), (inner + 5.5, b), (inner - 1, b))]
        standing(s.use(cap(p)), ring, front - 2, front - 7)
    for a in (x + 9.5, x + w - 9.5):
        column(s, p, a, front - 7, 9, spring + 2, 5.2, gold())
    s.use(cap(p)).round(middle, front - deep / 2, [(0, high - 2), (9, high - 2), (7, high + 3), (0, high + 3)], n=18, close=False)
    standing(s.use(gold()), crescent_line(middle, high + 13, 10.5), front - deep / 2 + 1, front - deep / 2 - 1)
    # A star of rose glass hangs from the upper horn by a gold thread.
    horn, star = middle + 3.6, high + 14.0
    s.use(gold()).rod([(horn, front - deep / 2, high + 22.4), (horn, front - deep / 2, star + 3.4)], 0.7, 6)
    standing(s.use(glass(p, True)), star_line(horn, star, 3.9), front - deep / 2 + 1, front - deep / 2 - 1)
    return s.done()


def chart_wall(p, name, x, y, w, h, seed):
    """A low wall that runs away from us, under one coping; a band of stars on
    its face and a piece of the sky let into its top."""
    s, front, high = Built(name), y + h - 1, 40
    back = y + high + 1
    courses(s, p, x + 2, x + w - 2, back, front - 2, 0, high - 9, 2, 34, seed)
    s.use(enamel()).block(x + 2, x + w - 2, back + 4, front - 1.2, high - 20, high - 10, 0.004)
    for k in range(4):
        standing(s.use(gold()), star_line(x + w * (k + 0.5) / 4, high - 15, 3.8), front - 0.4, front - 2)
    s.use(cap(p)).block(x + 0.5, x + w - 0.5, back, front, high - 9, high, 0.02)
    a, b, c, d = x + 11, x + w - 11, back + 9, front - 9
    s.use(gold()).block(a - 1.6, b + 1.6, c - 1.2, d + 1.2, high - 1, high + 0.5, 0.003)
    s.use(enamel()).block(a, b, c, d, high - 1, high + 1, 0.003)
    r = np.random.default_rng(seed)
    path = [(x + w * float(r.uniform(0.28, 0.72)), c + (d - c) * (k + 0.5) / 6 + float(r.uniform(-6, 6)), (6.4, 4.4)[k % 2]) for k in range(6)]
    for (ax, ay, _), (bx, by, _) in zip(path, path[1:]):
        s.use(gold()).rod([(ax, ay, high + 1), (bx, by, high + 1)], 0.55, 5)
    for a, b, big in path:
        lying(s.use(gold()), a, b, high + 1, big)
    return s.done()


CUT = Cut(profile=((0, 0.02), (0.3, 0.0), (0.8, 0.015), (1, 0.03)), lumps=0.02, beds=0.010, cracks=0.018, apart=0.4, chips=0.012, dust=0.02, round=0.02, fine=0.006, lip=0.6, broken=0.02)


def geode(p, name, x, y, w, h, seed):
    """Two blocks of marble the crystal broke open, rose points out of both."""
    stone = rock_of(p)
    beds, front, turned = Beds(stone), y + h - 1, seed % 2
    a, b = (0.0, 0.72) if turned else (0.28, 1.0)
    low = block(name, chipped(x + 0.8, front - 27, x + w - 0.8, front - 0.5, 11, seed), 14, stone, beds, CUT, seed=seed)
    tall = block(name + "-b", chipped(x + a * w + 1.5, front - 34, x + b * w - 1.5, front - 10, 9, seed + 1), 33, stone, beds, CUT, seed=seed + 1)
    s, middle = Built(name + "-c"), x + w * ((a + b) / 2 * 0.7 + 0.15)
    cluster(s, p, middle, front - 23, 28, w * 0.70, h + TIP - 26 - 32, seed, 7, 7)
    side, way = x + w * (0.84 if turned else 0.16), 1 if turned else -1
    crystal(s, p, side, front - 14, 11, 5.5, 30, 0.14 * way, lit=True)
    crystal(s, p, side - way * 10, front - 8, 11, 4.2, 18, 0.05 * way)
    crystal(s, p, side - way * 30, front - 6, 11, 3.6, 13, -0.08 * way, lit=True)
    return joined([low, tall, s.done()])


def globe(p, name, x, y, w, h, seed):
    """A star globe: a rose sphere inside gold rings, on a marble stand."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    axis = front - 16
    courses(s, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 10, 1, w / 3, seed)
    s.use(cap(p)).block(x + 9, x + w - 9, front - 28.5, front - 3.5, 10, 15, 0.02)
    s.use(lit_wall(p)).round(middle, axis, [(0, 15), (18, 15), (16, 19), (8.5, 26), (7.5, 32), (11, 38), (0, 38)], n=28, close=False)
    s.use(gold()).round(middle, axis, [(8, 26), (10, 27.2), (10, 29), (8, 30)], n=28, close=False)
    heart, r = 65, 30.0
    hoop = lambda far, lean, thick, turn=0.0: s.tube([at(*spot) for spot in round_hoop(middle, axis, heart, far, lean, turn)], thick / 100, 7)
    s.use(glass(p)).ball(at(middle, axis, heart), 0.165, n=4)
    s.use(gold())
    hoop(r, math.radians(90), 2.0)          # upright, facing us
    hoop(r - 3.4, math.radians(12), 1.7)    # the level one, tipped toward us
    hoop(r - 5.2, math.radians(50), 1.2, 0.5)
    for way in (-1, 1):
        s.use(cap(p)).rod([(middle + way * 9, axis, 36), (middle + way * 22, axis, 41), (middle + way * 29, axis, 53)], 2.6, 8)
    s.use(gold()).rod([(middle - 9, axis, heart - 24), (middle + 9, axis, heart + 24)], 1.0, 6)
    return s.done()


def round_hoop(x, y, heart, r, lean, turn, parts=48):
    """A ring of radius `r` px round a heart: lying flat at `lean` 0, upright and
    facing us at a quarter turn; `turn` about the upright."""
    for n in range(parts + 1):
        t = math.tau * n / parts
        a, b, c = r * math.cos(t), r * math.sin(t) * math.cos(lean), r * math.sin(t) * math.sin(lean)
        a, b = a * math.cos(turn) - b * math.sin(turn), a * math.sin(turn) + b * math.cos(turn)
        yield x + a, y - b * 0.65, heart + c * 0.76


def cover(p, layout):
    return stones.cover(p, layout, dict(gates=gate, walls=chart_wall, crystals=geode, captain=geode, pylons=globe))
