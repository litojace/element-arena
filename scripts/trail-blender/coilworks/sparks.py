"""Current in the air: bolts between two points, and the small ones that lick
round a live coil."""
import numpy as np

import kit
from kinds import FIRE
from kit import Shape

from . import palette as P

COLOURS = {"west": (P.WEST, P.WEST_CORE), "east": (P.EAST, P.EAST_CORE)}


def jagged(a, b, r, stray=0.16, rounds=5):
    """A crooked line from a to b, its strays halved at each finer round."""
    line, reach = [np.array(a, float), np.array(b, float)], stray * float(np.linalg.norm(np.subtract(b, a)))
    for _ in range(rounds):
        out = [line[0]]
        for p, q in zip(line, line[1:]):
            mid = (p + q) / 2 + r.normal(0, reach * 0.42, 3) * (1, 0.2, 1)
            out += [mid, q]
        line, reach = out, reach * 0.52
    return line


def ways(a, b, seed, branches):
    """A bolt's own line and its branches', each with how thick it is."""
    r = np.random.default_rng(seed)
    main = jagged(a, b, r)
    lines = [(main, 1.0)]
    for i in range(branches):
        k = int(len(main) * r.uniform(0.2, 0.8))
        way = np.subtract(b, a) * r.uniform(0.22, 0.38) + r.normal(0, 0.22, 3) * (1, 0, 1) * np.linalg.norm(np.subtract(b, a))
        lines.append((jagged(main[k], main[k] + way, r, 0.2, 4), 0.5))
    return lines


def bolt(a, b, side, wide=0.022, seed=1, branches=3, born=0.0):
    """A bolt and its branches: a coloured edge round a white-hot core. `born`:
    over how much of its length it grows out of a cloud, from nothing."""
    s = Shape("bolt", seed)
    edge, core = COLOURS[side]
    for n, (line, k) in enumerate(ways(a, b, seed, branches)):
        taper = [wide * k * (1 - 0.65 * i / (len(line) - 1)) for i in range(len(line))]
        if born and n == 0:
            taper = [t * min(1.0, 0.04 + i / (born * (len(line) - 1))) for i, t in enumerate(taper)]
        s.use(P.lit(edge, 0.95)).tube([tuple(p) for p in line], taper, 6)
        s.use(P.lit(core, 1.2)).tube([tuple(p - (0, wide * 0.9, 0)) for p in line], [t * 0.5 for t in taper], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=FIRE).visible_shadow = False


def licks(at, size, side, seed, many=4, start=0.34):
    """Short bolts out of a coil's crown at `at`; `start`: how far out they
    begin, of their size."""
    r = np.random.default_rng(seed)
    for i in range(many):
        a = (-0.5 + (i + r.uniform(0.2, 0.8)) / many * 2.0) * np.pi
        out = np.array((np.cos(a), -0.25, np.sin(a) * 0.62)) * size * r.uniform(0.8, 1.35)
        bolt(np.add(at, out * start), np.add(at, out), side, 0.030 * size, seed * 10 + i, 1)
