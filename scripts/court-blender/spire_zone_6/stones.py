"""The sixth zone's cover: a barred furnace, a low wall with coals under a bronze grille
along its top, basalt columns with fire opal between them, a paper lantern on a bronze
stand. Each fills its solid footprint and is nowhere drawn outside it."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from built import Built, at

from spire import stones
from spire.crystal import cluster, crystal
from spire.flat import standing
from spire.stones import TIP, cap, courses, lit_wall, open_wall, wall

from .looks import bronze, coals, iron, paper


def gate(p, name, x, y, w, h, seed):
    """A furnace: coals behind iron bars under a heavy stepped lintel; a bronze
    flame stands on it."""
    s, front, deep = Built(name), y + h - 1, 20
    back, middle = front - deep, x + w / 2
    high = h + TIP - deep - 1 - 19                # the lintel's top; the flame stands on it
    door, inner = high - 15, w * 0.27
    courses(s, p, x + 0.5, x + w - 0.5, back, front, 0, 9, 1, w / 3, seed)
    # The mouth: dark behind, coals on its floor, iron bars before them.
    s.use(kit.hue(p.hollow, mottle=0.05, worn=0, vary=0)).block(middle - inner, middle + inner, back + 1, back + 4, 9, door, 0)
    for k, up in enumerate((24, 19, 14)):      # heaped up toward the back
        coals(s, middle - inner, middle + inner, back + 3.5 + 2.6 * k, back + 6 + 2.6 * k, up, 4.4, seed + k)
    for k in range(4):
        a = middle + inner * (k - 1.5) * 0.5
        s.use(iron()).rod([(a, front - 6.5, 9), (a, front - 6.5, door)], 1.5, 8)
    s.use(bronze()).block(middle - inner, middle + inner, front - 8, front - 5, 9 + (door - 9) * 0.60, 9 + (door - 9) * 0.60 + 3.6, 0.004)
    s.block(middle - inner, middle + inner, front - 10, front - 4.5, 8.5, 11, 0.004)
    for side in (-1, 1):
        # The piers, wider at the foot.
        a, b = (x + 2, middle - inner) if side < 0 else (middle + inner, x + w - 2)
        rows = 3
        for k in range(rows):
            grow = 2.6 * (rows - 1 - k) / (rows - 1)
            s.use((lit_wall(p), wall(p), lit_wall(p))[k]).block(a + (2.6 - grow if side < 0 else 0), b - (2.6 - grow if side > 0 else 0), back + 1, front - 4 + grow, 9 + (door - 9) * k / rows, 9 + (door - 9) * (k + 1) / rows, 0.014)
    for k, (wide, low, top) in enumerate(((w / 2 - 1, door, door + 7), (w / 2 - 6, door + 7, door + 11.5), (w / 2 - 13, door + 11.5, high))):
        s.use((cap(p), wall(p), cap(p))[k]).block(middle - wide, middle + wide, back + 1 + k, front - 2 - 1.5 * k, low, top, 0.014)
    s.use(bronze()).block(middle - w * 0.36, middle + w * 0.36, front - 4, front - 1.3, door + 2.2, door + 4.8, 0.003)
    flame = [(-0.1, 0), (5.6, 1.5), (7.6, 6), (5.8, 10.5), (6.6, 14), (3.4, 11.5), (1.2, 18.5), (-3.2, 12.8), (-5.0, 14.6), (-7.0, 8.0), (-5.0, 1.5)]
    standing(s.use(bronze()), [(middle + a, high - 0.5 + b) for a, b in flame], front - deep / 2 + 1.2, front - deep / 2 - 1.2)
    return s.done()


def grille_wall(p, name, x, y, w, h, seed):
    """A low wall that runs away from us; a bronze grille lies along its top over
    a bed of coals, a bronze band runs round it."""
    s = Built(name)
    a, b, c, d, high = open_wall(s, p, x, y, w, h, seed, bronze())
    s.use(iron()).block(a, b, c, d, high - 10, high - 7, 0)
    coals(s, a, b, c, d, high - 6.5, 4.4, seed)
    s.use(bronze())
    bars = round((d - c) / 11)
    for k in range(1, bars):
        s.block(a, b, c + (d - c) * k / bars - 1.2, c + (d - c) * k / bars + 1.2, high - 4, high - 0.5, 0.003)
    s.block((a + b) / 2 - 1.5, (a + b) / 2 + 1.5, c, d, high - 3.5, high + 0.2, 0.003)
    return s.done()


def columns(p, name, x, y, w, h, seed):
    """Six-sided basalt columns, broken off at their own heights; fire opal grew
    where the tallest split."""
    s, front, turned = Built(name), y + h - 1, seed % 2
    r = np.random.default_rng(seed)
    rows, many, wide = 3, 4, (w - 1.6) / 4
    top = h - 36 - 24                       # how high the tallest may stand
    axis = lambda row: front - 0.8 - wide * 0.35 - row * 12.2
    heart = 1 if turned else 2
    for row in range(rows - 1, -1, -1):
        for k in range(many):
            px = x + 0.8 + wide * (k + 0.5)
            near = math.hypot(k - heart, (row - 1.6) * 0.8)
            high = max(9.0, top * (1 - 0.30 * near) * float(r.uniform(0.86, 1.0)))
            high = min(high, 17.0) if row == 0 else high
            tone = basalt(p, int(r.integers(3)))
            half = wide * 0.5
            corner = [(px + half * a, axis(row) + half * 0.62 * b) for a, b in ((-1, 0.55), (0, 1.12), (1, 0.55), (1, -0.55), (0, -1.12), (-1, -0.55))]
            tip = [(a + (px - a) * 0.10, b + (axis(row) - b) * 0.10) for a, b in corner]
            s.use(tone).solid([(a, b, 0) for a, b in corner], [(a, b, high - 1.6) for a, b in corner])
            s.use(basalt(p, 3)).solid([(a, b, high - 1.7) for a, b in corner], [(a, b, high) for a, b in tip])
    px = x + 0.8 + wide * (heart + 0.5)
    cluster(s, p, px + (wide * 0.5 if turned else -wide * 0.5) * 0.4, axis(1) + 5, top * 0.62, w * 0.66, 42 + TIP, seed, 5, 5)
    side = x + w * (0.80 if turned else 0.20)
    crystal(s, p, side, axis(0) - 5, 10, 4.6, 22, 0.16 if turned else -0.16, lit=True)
    crystal(s, p, side + (-9 if turned else 9), axis(0) - 3, 10, 3.6, 15, 0.04)
    return s.done()


def basalt(p, n):
    """Three tones of it, and (3) where it broke."""
    return kit.hue((*p.rock, p.wall_lit)[n], second=p.rock[2], grain=12, mottle=0.22, bump=0.35, worn=0.55, vary=0)


def lantern(p, name, x, y, w, h, seed):
    """A round paper lantern with a candle in it, held by a bronze stand."""
    s, front, middle = Built(name), y + h - 1, x + w / 2
    axis = front - 16
    courses(s, p, x + 0.5, x + w - 0.5, front - 32, front, 0, 10, 1, w / 3, seed)
    s.use(cap(p)).block(x + 9, x + w - 9, front - 28.5, front - 3.5, 10, 15, 0.02)
    turn = lambda look, line, n=28: s.use(look).round(middle, axis, line, n=n, close=False)
    turn(bronze(), [(0, 15), (19, 15), (17, 18.5), (7, 21.5), (5, 27), (8, 31), (15, 33), (15, 36), (0, 36)])
    heart, r, tall = 60, 25.0, 23.0
    belly = [(r * math.cos(t) ** 0.72 if math.cos(t) > 0 else 0, heart + tall * math.sin(t)) for t in (-1.15 + 2.3 * n / 14 for n in range(15))]
    turn(paper(), belly, 36)
    for n in range(1, 14, 2):
        a, up = belly[n]
        turn(bronze(), [(a - 0.5, up - 0.55), (a + 0.55, up), (a - 0.5, up + 0.55)], 36)
    turn(bronze(), [(0, 78.5), (13.5, 78.5), (14.5, 80.5), (13, 83.5), (6, 86), (2.5, 88), (3.4, 91), (2.2, 94), (0.3, 97.5)])
    for side in (-1, 1):
        # Two arms hold it from the stand to its cap.
        s.use(bronze()).rod([(middle + side * 12, axis, 35), (middle + side * 27, axis, 42), (middle + side * 30, axis, 58), (middle + side * 26, axis, 76), (middle + side * 12, axis, 82)], 1.7, 8)
    return s.done()


def cover(p, layout):
    return stones.cover(p, layout, dict(gates=gate, walls=grille_wall, crystals=columns, captain=columns, pylons=lantern))
