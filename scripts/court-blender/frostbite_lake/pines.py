"""Pines under snow: tier on tier of drooping boughs, their dark green tips
showing below the white that lies on each."""
import math

import courtkit  # noqa: F401
import numpy as np
from kit import Shape

from game_view import UP

from . import palette as P
from . import skins

TAU = math.tau


def _needles():
    return [skins.skin(a, b, rough=0.95, grain=30, mottle=0.24, bump=0.6, worn=0.0, crease=0.5) for a, b in ((P.NEEDLES, P.NEEDLES_DARK), (P.NEEDLES_LIT, P.NEEDLES))]


def _tier(s, top, reach, drop, arms, turn, needles, snow):
    """One ring of boughs: needles out to their tips, snow on most of it."""
    r, N = s.rnd, arms * 8
    long = [r.uniform(0.84, 1.08) for _ in range(arms)]
    heavy = [r.uniform(0.66, 0.90) for _ in range(arms)]

    def at(k, u, lift, share):
        arm, part = divmod(k % N, 8)
        off = abs(part / 8 - 0.5) * 2                     # 0 in a bough's middle, 1 between two
        size = long[arm] * (1 - 0.36 * off ** 1.5)
        # Snow lies in a cushion on each bough, its edge uneven.
        u = u * (1 if not lift else (heavy[arm] - 0.20 * off ** 2) * share)
        a = turn + k * TAU / N
        d = reach * size * u
        z = top - drop * size * u ** 1.25 - 0.10 * drop * off ** 2 * u + 0.05 * drop * (u > 0.97)
        edge = math.sqrt(max(0.0, 1 - ((lift and u / max(heavy[arm], 0.1)) or 0) ** 4)) if lift else 0
        return (d * math.cos(a), d * math.sin(a), z + lift * edge)

    s.use(needles).sheet([[at(k, u, 0, 1) for k in range(N + 1)] for u in (0.02, 0.35, 0.62, 0.84, 1.0)][::-1])
    # Underneath it is dark.
    s.use(skins.skin(P.NEEDLES_DARK, worn=0, rough=1)).sheet([[(x * 0.97, y * 0.97, z - 0.02) for x, y, z in (at(k, u, 0, 1) for k in range(N + 1))] for u in (0.2, 0.7, 1.0)])
    if snow:
        s.use(skins.snow()).sheet([[at(k, u, 0.26 * drop * snow + 0.012, 1) for k in range(N + 1)] for u in (0.02, 0.35, 0.6, 0.8, 0.93, 1.0)][::-1])


def pine(seed, up, wide, tiers=5, snow=1.0, arms=9):
    """A pine `up` drawn px tall and `wide` px across, standing on z = 0."""
    s = Shape("snow-pine", seed)
    r, tall, half = s.rnd, up / UP, wide / 200
    s.use(skins.skin(P.BARK, P.WOOD_DARK, wood="z", worn=0.1)).tube([(0, 0, -0.08), (0, 0, tall * 0.5), (0, 0, tall * 0.92)], [half * 0.17, half * 0.11, 0.008], 8)
    light = _needles()
    for t in range(tiers):
        u = t / max(tiers - 1, 1)
        reach = half * (1 - 0.74 * u ** 0.92)
        top = tall * (0.42 + 0.53 * u ** 0.94)
        drop = tall * (0.26 - 0.08 * u) * (1.15 if t == 0 else 1)
        _tier(s, top, reach, drop, max(5, round(arms - 3 * u)), r.uniform(0, TAU), light[t % 2], snow)
    s.use(skins.snow()).ball((0, 0, tall * 0.965), half * 0.13, (1, 1, 1.5), 2, 0.1)
    return s.mesh()
