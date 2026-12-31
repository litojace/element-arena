"""The sea of cloud a comic's place in the Heights floats over: heaps of puffs
laid row behind row as the picture shows them, great near us, small far out,
in long banks with troughs between."""
import math

import trailkit  # noqa: F401
import cloudsea
import fog_sea
import kit
import numpy as np
from kinds import CLOUDSEA

import world_noise as wn

EYE = 5.0           # how high the eye is over the clouds
CLEAR = 1.4         # their floor under their tops, in heaps
HOLLOW = "#8d84a4"  # the floor's color: the shade between two heaps
OF_FOG = False       # render.py --clouds: the sea as fog (fog_sea.py), not as balls
NEARER = 0.87        # its far edge, before the last heaps


BUDS = ((6, 0.56), (4, 0.50))      # how many grow out of each puff, how big against it; then out of those


def heap(seed, tall, buds=BUDS):
    """About two units wide: a few great puffs, lesser ones budding from them,
    small ones from those; `tall` ones tower in the middle."""
    s = kit.Shape("cotton-heap", seed).use(cloudsea.cotton())
    r, level = s.rnd, []
    for _ in range(11):
        a, d = r.uniform(0, math.tau), math.sqrt(r.random())
        level.append(((0.78 * d * math.cos(a), 0.50 * d * math.sin(a), tall * (1 - d * d) * r.uniform(0.35, 1.0)), 0.36 * (1 - 0.4 * d) * r.uniform(0.8, 1.15)))
    for many, much in ((0, 0), *buds):
        if many:
            level = [bud(r, *p, much) for p in level for _ in range(many)]
        for at, big in level:
            s.ball(at, big, (1.08, 1.0, 0.92), 3 if big > 0.2 else 2, 0.10)
    return s.mesh()


def bud(r, at, big, much):
    """A smaller puff grown out of one, on its upper side."""
    turn, up = r.uniform(0, math.tau), r.uniform(-0.1, 0.95)
    out, small = math.sqrt(1 - up * up), big * much * r.uniform(0.8, 1.2)
    k = big * 0.86
    return (at[0] + k * out * math.cos(turn), at[1] + k * out * math.sin(turn), at[2] + k * up), small


def heap_wide(row, horizon):
    """How wide a heap looks, by its row: the picture's units."""
    down = (row - horizon) / 400.0
    return 24 + 250 * down ** 0.9


def half_a_heap(camera, row, wide=heap_wide):
    """How far the row lies, and half a heap's width there."""
    away = camera.focal * camera.eye / (row - camera.horizon)
    return away, wide(row, camera.horizon) / 2 * away / camera.focal


def floor(camera, first, bottom, wide=heap_wide):
    """Cloud under the clouds, so that no hole opens between two heaps."""
    rows = []
    for row in np.geomspace(first * NEARER, bottom - camera.horizon + 60, 24) + camera.horizon:
        away, k = half_a_heap(camera, row, wide)
        rows.append([(*camera.spot(unit, away), -CLEAR * k) for unit in (-1500, 1800, 5100)])
    away, _ = half_a_heap(camera, camera.horizon + first * NEARER)  # its far edge stands up to the eye line
    edge = [[(*camera.spot(unit, away), camera.eye * 0.75) for unit in (-1500, 1800, 5100)], rows[0]]
    s = kit.Shape("cloud-floor", 1).use(cloudsea.cotton()).sheet([r[::-1] for r in edge])
    s.use(kit.hue(HOLLOW, rough=1, worn=0, vary=0)).sheet([r[::-1] for r in rows])
    kit.stand(s.mesh(), (0, 0, 0), index=CLOUDSEA)


def lay(camera, bottom=985, first=9, seed=700, wide_at=heap_wide, fog=None):
    """`first`: how many units under the horizon the farthest row lies;
    `wide_at(row, horizon)`: how wide a heap looks there; `fog`: what
    fog_sea.lay takes instead."""
    if OF_FOG:
        return fog_sea.lay(camera, **(fog or {}))
    r = np.random.default_rng(seed)
    heaps = [heap(seed + i, 0.18 + 0.11 * (i % 4)) for i in range(8)]
    row = camera.horizon + first
    while row < bottom:
        wide = wide_at(row, camera.horizon)
        away, k = half_a_heap(camera, row, wide_at)
        unit = -wide + float(r.uniform(0, wide))
        while unit < 3600 + wide:
            x, y = camera.spot(unit, away)
            swell = float(wn.at(np.array([unit / 620.0]), np.array([20 * math.log(row - camera.horizon) / 7]), 1.0, seed, 3)[0]) - 0.5
            swell = max(swell, -0.10)
            size = k * float(r.choice((0.62, 0.85, 1.0, 1.35))) * (1 + 0.5 * swell)
            kit.stand(heaps[int(r.integers(8))], (x, y, -0.62 * size + 3.4 * k * swell), size, float(r.uniform(-0.6, 0.6)), CLOUDSEA, bool(r.integers(2)))
            unit += wide * float(r.uniform(0.30, 0.52))
        row += max(2.2, 0.15 * wide)
    floor(camera, first, bottom, wide_at)
