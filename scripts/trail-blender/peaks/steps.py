"""What rises behind the Peaks' road in basalt columns: the villages' two
benches, the Wish Wall, and the High Steps with their fall of wax."""
import math

import kit
from kinds import LITTLE, THING
from kit import Shape, hue
from noise import smooth
from rocks import columns

from . import palette as P
from .land import DECK, VILLAGES, stone

BENCH = ((3.10, 0.60), (4.75, 1.08))    # each bench: its near edge, how high it is
WALL, WALL_HALF, WALL_HIGH, WALL_FRONT = 20.07, 2.15, 1.66, 3.25
STAIR, STAIR_HALF, STAIR_Y, TREADS = 40.1, 0.88, 2.55, 10
STEP = (0.175, 0.142)                   # how deep and how high each tread is
HIGH = 1.42
FALL = 37.15                            # where the wax runs down


def basalt():
    return [hue(c, second=P.BASALT_LIT, mottle=0.20, grain=9, bump=0.4, worn=0.45, vary=0) for c in (P.BASALT, P.BASALT_DARK, "#73618a", P.BASALT)]


def caps():
    return [hue(c, second=P.CAP_LIT, mottle=0.18, grain=12, worn=0.3, vary=0) for c in (P.CAP, P.CAP_LIT, "#ab9080")]


def wander(x, seed):
    return 0.10 * math.sin(x * 1.9 + seed) + 0.07 * math.sin(x * 4.3 + seed * 2)


def bench_top(x, y, a, b):
    """The village's benches; None before the first."""
    ends = min(1.0 if a < 0 else float(smooth(a - 0.1, a + 0.9, x)), float(smooth(b + 0.1, b - 0.9, x)))
    top = None
    for i, (front, high) in enumerate(BENCH):
        inset = 0.5 * i
        if y > front + wander(x, 3 + i) and (a < 0 or x > a + inset) and x < b - inset:
            top = high * (0.25 + 0.75 * ends)
    return top


def wall_top(x, y):
    u = abs(x - WALL) / WALL_HALF
    if u > 1 or y < WALL_FRONT + 0.5 * u ** 6 + wander(x, 7) * 0.5:
        return None
    return WALL_HIGH * (1 - 0.80 * u ** 5) + 0.05 * math.sin(x * 5)


def steps_top(x, y):
    """The cliff the High Steps climb: low in the west, tall by the stair."""
    if y < 3.25 + wander(x, 9) + 0.9 * float(smooth(DECK - 0.75, DECK - 0.1, x)):
        return None
    high = 0.72 + (HIGH - 0.72) * float(smooth(33.4, 38.2, x)) - 0.55 * float(smooth(33.9, 33.0, x)) - 0.7 * float(smooth(DECK - 0.75, DECK + 0.1, x))
    if abs(x - STAIR) < STAIR_HALF + 0.05:
        high = min(high, STEP[1] * ((y - STAIR_Y) / STEP[0]) - 0.22)
    if abs(x - FALL) < 0.72:  # the wax lies over its edge
        if y < 3.36:
            return None
        high -= 0.16 if y < 3.9 else 0.05
    return high if high > 0.05 else None


def raise_steps():
    for i, (a, b) in enumerate(VILLAGES):
        columns(f"bench{i}", lambda x, y: bench_top(x, y, a, b), (max(a, -0.9) + 0.02, b, BENCH[0][0] - 0.2, 6.5), basalt(), caps(), 0.125, 11 + i)
    columns("wish-wall", wall_top, (WALL - WALL_HALF, WALL + WALL_HALF, WALL_FRONT - 0.1, 5.1), basalt(), caps(), 0.13, 13)
    columns("high-steps", steps_top, (33.1, DECK + 0.1, 3.0, 5.6), basalt(), caps(), 0.135, 14)
    stair()
    wax_fall()


def stair():
    s = Shape("high-stair")
    deep, high = STEP
    for i in range(TREADS):
        y, z = STAIR_Y + i * deep, (i + 1) * high
        x = -STAIR_HALF
        while x < STAIR_HALF - 0.05:
            w = min(s.rnd.uniform(0.34, 0.52), STAIR_HALF - x)
            if STAIR_HALF - x - w < 0.15:
                w = STAIR_HALF - x
            s.use(stone(s.rnd.randrange(3))).box((STAIR + x + w / 2, y + 0.30, z - high / 2 - 0.02), (w - 0.012, 0.62, high + 0.04), 0.014)
            x += w
    for sx in (-1, 1):  # the walls it runs between
        for i in range(5):
            y, z = STAIR_Y + 0.02 + i * 2 * deep, (i * 2 + 2) * high + 0.10
            s.use(stone(1)).box((STAIR + sx * (STAIR_HALF + 0.12), y + deep, z / 2 - 0.1), (0.22, 2 * deep + 0.02, z + 0.2), 0.014)
            s.use(stone(2)).box((STAIR + sx * (STAIR_HALF + 0.12), y + deep, z + 0.02), (0.27, 2 * deep + 0.04, 0.05), 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def wax():
    return hue(P.WAX, second=P.WAX_LIT, rough=0.45, mottle=0.10, worn=0.1, vary=0.02)


def wax_fall():
    """Years of candle wax come down over the cliff in folds, and pool."""
    s = Shape("wax-fall", 5)
    half, front = 0.52, 3.02
    top = steps_top(FALL, 3.6) + 0.13
    rows = []
    for v in [i / 26 for i in range(27)]:
        row = []
        for u in [j / 60 * 2 - 1 for j in range(61)]:
            w = half * (1 - 0.16 * math.sin(math.pi * min(1, v * 1.15)) + 0.35 * max(0, v - 0.85) / 0.15)
            fold = 0.045 * abs(math.sin(u * 9 + 0.6 * math.sin(v * 5 + u * 3))) + 0.03 * math.sin(u * 23)
            y = front - fold * (0.4 + 0.6 * v) - 0.16 * max(0, v - 0.82) / 0.18 + 0.55 * max(0, 0.10 - v) / 0.10 + 0.10 * u * u
            row.append((FALL + u * w, y, top * (1 - v) - 0.02))
        rows.append(row)
    s.use(wax()).sheet(rows[::-1])
    for i in range(15):
        a = math.pi * (1.0 + (i + 0.5) / 15)
        r = s.rnd.uniform(0.16, 0.26)
        s.ball((FALL + 0.60 * math.cos(a), front - 0.10 + 0.34 * math.sin(a), 0.0), r, (1.3, 1.0, 0.22), 3)
    s.ball((FALL, front - 0.12, 0.0), 0.62, (1.05, 0.55, 0.10), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


# ---- the Wish Wall's lanterns
def lantern(i):
    """A paper lantern the size of two hands, unlit."""
    s = Shape("wish-lantern", i)
    r, h = (0.052, 0.10) if i % 2 else (0.045, 0.12)
    s.use(hue(P.PAPERS[i % 4], second="#f0d6a0", mottle=0.10, worn=0, vary=0.03)).lathe([(r * 0.55, -h), (r * 0.95, -h * 0.85), (r * 1.05, -h * 0.5), (r * 0.95, -h * 0.15), (r * 0.55, 0)], 14)
    s.use(hue(P.WOOD_DARK, worn=0.1, vary=0)).lathe([(r * 0.62, -0.006), (r * 0.62, 0.012)], 12).lathe([(r * 0.62, -h - 0.012), (r * 0.62, -h + 0.006)], 12)
    s.tube([(0, 0, 0), (0, 0, 0.035)], 0.004, 5)
    return s.mesh()


def hang_wishes():
    made = [lantern(i) for i in range(8)]
    s = Shape("cords", 3)
    cord, peg = hue("#8a6a4a", worn=0, vary=0), hue(P.WOOD_DARK, worn=0.1, vary=0)
    y, n = WALL_FRONT - 0.22, 0
    for row, z in enumerate((0.52, 0.74, 0.96, 1.18, 1.38)):
        x = WALL - WALL_HALF + 0.12 + 0.2 * (row % 2)
        while x < WALL + WALL_HALF - 0.6:
            long = s.rnd.uniform(0.60, 0.80)
            ends = [(u, z + s.rnd.uniform(-0.03, 0.03)) for u in (x, x + long)]
            if all((wall_top(u, WALL_FRONT + 1.2) or 0) > v + 0.16 for u, v in ends):
                line = [(x + long * u, y, ends[0][1] * (1 - u) + ends[1][1] * u - 0.28 * u * (1 - u)) for u in [k / 12 for k in range(13)]]
                s.use(cord).tube(line, 0.006, 5)
                for u, v in ends:
                    s.use(peg).tube([(u, y - 0.03, v + 0.01), (u, y + 0.34, v - 0.03)], 0.014, 6)
                for k in (2, 5, 8, 10)[: 3 + n % 2]:
                    px, py, pz = line[k]
                    kit.stand(made[n % 8], (px, py - 0.004, pz - 0.035), s.rnd.uniform(0.95, 1.2), s.rnd.uniform(-0.6, 0.6), THING)
                    n += 1
            x += long + 0.02
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
