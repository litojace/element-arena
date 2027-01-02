"""His garden round the yard: bent pines on moss, bamboo, stones, and his ink
pots, lids on, somebody looking out of each."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS
from nature import cloud_tree, leafy, leaves, stone

from built import Built, at
from . import palette as P
from . import plan


def pot(x, y, size, k):
    """A china ink pot with a moon on it, its lid a little up, two eyes."""
    s, r = Built(f"pot-{k}"), 27 * size
    h = lambda v: v * size
    s.use(P.gilt()).round(x, y, ((r * 0.62, 0), (r * 0.64, h(5))), close=False)
    s.use(P.china()).round(x, y, ((r * 0.62, h(4)), (r * 0.95, h(13)), (r, h(21)), (r * 0.9, h(31)), (r * 0.7, h(36))), close=False)
    s.use(P.ink()).round(x, y, ((r * 0.68, h(35)), (r * 0.66, h(43)), (0.1, h(44))))
    s.use(P.gilt()).round(x, y, ((r * 0.80, h(42)), (r * 0.82, h(45))), close=False)
    s.use(P.tile(1)).round(x, y, ((r * 0.80, h(45)), (r * 0.5, h(51)), (0.1, h(53))))
    s.use(P.gilt()).ball(at(x, y, h(56)), 0.04 * size)
    s.use(kit.hue("#ffd24d", glow=0.5, worn=0, vary=0, mottle=0))
    for way in (-1, 1):
        s.ball(at(x + way * r * 0.24, y + r * 0.42, h(39)), 0.030 * size, (1.3, 0.6, 1.0))
    s.use(P.tile())
    front = y + r * 0.66
    moon = [(8 * math.cos(a), 8 * math.sin(a)) for a in (math.radians(40 + 28 * n) for n in range(11))]
    inner = [(3.4 + 6 * math.cos(a), 6 * math.sin(a)) for a in (math.radians(320 - 28 * n) for n in range(11))]
    line = [*moon, *inner]
    for n in range(10):
        quad = line[n], line[n + 1], line[20 - n], line[21 - n]
        s.face([(x + dx * size, front - 0.3, h(20 + dz)) for dx, dz in quad])
    s.done()


def bamboo(k, x, y):
    s, r = kit.Shape(f"bamboo-{k}", 40 + k), np.random.default_rng(60 + k)
    leaf = leaves(P.PINE)
    for n in range(7):
        bx, by = x + r.uniform(-46, 46), y + r.uniform(-16, 16)
        lean, tall = r.uniform(-16, 16), r.uniform(92, 150)
        s.use(P.bamboo(n))
        joints = int(tall / 17)
        for j in range(joints):
            a, b = j / joints, (j + 0.95) / joints
            s.tube([at(bx + lean * a * a, by, tall * a), at(bx + lean * b * b, by, tall * b)], 0.026, 7)
        for u in (0.55, 0.75, 0.95):
            leafy(s, at(bx + lean * u * u + r.uniform(-9, 9), by, tall * u), 0.15, leaf, (1.3, 1, 0.7), 26, (0.055, 0.09), -0.6)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def build(all_round):
    for k, (x, y, size) in enumerate(plan.POTS):
        pot(x, y, size, k)
    for k, (x, y, wide, tall) in enumerate(plan.ROCKS):
        if all_round or -420 < x < 2020:
            kit.stand(stone(f"rock-{k}", k, P.stone(k % 2 == 0), wide / 100, tall / 100), at(x, y, 8), index=3)
    s = Built("stepping-stones")
    for k, (x, y) in enumerate(plan.STEPS):
        s.use(P.stone(k % 2 == 1)).round(x, y, ((25, 0), (25, 5), (22, 7), (0.1, 7.4)), n=12)
    s.done()
    for k, (x, y, size, seed) in enumerate(plan.TREES):
        kit.stand(cloud_tree(f"bent-pine-{k}", seed, P.PINE, "#5b4655"), at(x, y, 16), size, index=GRASS)
    for k, (x, y) in enumerate(plan.BAMBOO):
        bamboo(k, x, y)
