"""Teahouse Row: its cobbles, its kerb, what grows between the houses, the
strings from eaves to eaves (paint/gardens-row.ts says where each stands)."""
import trailkit  # noqa: F401
import kit
import numpy as np
from gardens import palette as P
from gardens.masonry import paper_lanterns, stone
from gardens.props import lantern, shrub
from kinds import LITTLE, PAVING, THING
from kit import Shape, hue
from nature import cloud_tree

import cobbles
from gardens_moon import moonlight

from . import homes, lamps
from .views import KERB, PANEL, UNIT, across

JOINT = ("#4c5a58", "#6a7d64")
TONES = {"cherry": P.CHERRY, "maple": P.MAPLE, "evergreen": P.EVERGREEN}
TREES = ((640, 430, "cherry"), (1420, 400, "evergreen"), (1600, 330, "maple"), (2255, 450, "cherry"), (3035, 410, "maple"))
STONES = (628, 2262, 3046)
STRINGS = ((1, 2, 5), (2, 3, 2), (3, 4, 2))  # from house, to house, how many
MOON_AT = (1440, 135)


def paving():
    seen = lambda x, y: abs(x) < y * 0.63 + 0.3
    cobbles.street("row-near", P.COBBLES, JOINT, seen, (-6.4, 6.4, 4.0, 7.0), index=PAVING)
    cobbles.street("row-far", P.COBBLES, JOINT, seen, (-7.2, 7.2, 7.0, KERB - 0.05), index=LITTLE)
    s = Shape("row-kerb", 6)
    x = -7.4
    while x < 7.4:
        long = s.rnd.uniform(0.40, 0.70)
        s.use(stone(s.rnd.randrange(2))).box((x + long / 2, KERB + 0.10, 0.005), (long - 0.012, 0.30, 0.09), 0.016)
        x += long
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def green():
    """The gardens behind the row: grass, trees, a line of shrubs."""
    s = Shape("row-lawn").use(hue(P.GRASS, second=P.GRASS_LOW, mottle=0.4, grain=5, worn=0, vary=0))
    s.box((0, KERB + 15.2, 0.0), (60, 30, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    r = np.random.default_rng(661)
    shapes = [shrub(i) for i in range(4)]
    away = KERB + 1.9
    for i, (unit, tall, kind) in enumerate(TREES):
        kit.stand(cloud_tree(f"row-{kind}-{i}", 80 + i, TONES[kind], P.BARK, 1.12, 1.05), (across(unit, away), away, 0), (tall + 28) * away / PANEL.focal / 1.12, 0.9 * i, THING)
    for unit in range(-40, 3700, 62):
        y = KERB + float(r.uniform(2.6, 3.6))
        kit.stand(shapes[int(r.integers(4))], (across(unit, y), y, 0), float(r.uniform(1.2, 2.1)), float(r.uniform(-1, 1)), THING)
    for unit in (1330, 1514, 1655, 2210, 2300, 600, 3075):
        kit.stand(shapes[unit % 4], (across(unit, KERB + 0.55), KERB + 0.55, 0.02), 0.95, 0.4, THING)
    crowns = [cloud_tree(f"row-beyond-{k}", 90, TONES[k], P.BARK, 1.0, 1.1) for k in TONES]
    for unit in range(-60, 3700, 150):
        y = KERB + float(r.uniform(6.5, 9.0))
        kit.stand(crowns[int(r.integers(3))], (across(unit + float(r.uniform(-40, 40)), y), y, 0), float(r.uniform(1.0, 1.35)), float(r.uniform(0, 6)), THING)


def petals():
    r = np.random.default_rng(662)
    s = Shape("row-petals", 1)
    tones = [hue(c, worn=0, mottle=0.04) for c in P.CHERRY[1:]]
    for unit, many in ((700, 60), (2280, 70)):
        for _ in range(many):
            y = KERB - abs(float(r.normal(0.9, 0.55))) - 0.05
            x = across(unit, KERB) + float(r.normal(0, 0.75))
            s.use(tones[int(r.integers(2))]).ball((x, y, 0.035), float(r.uniform(0.010, 0.017)), (1.2, 1.0, 0.3), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def lanterns(lit):
    k = 136 * (KERB - 0.55) / PANEL.focal / 0.665
    for i, unit in enumerate(STONES):
        y = KERB - 0.55
        x = across(unit, y)
        kit.stand(lantern(lit("t", i, 0), 60 + i), (x, y, 0.02), k, 0.3 * i, THING)
        if lit("t", i, 0):
            lamps.burn((x, y - 0.46 * k, 0.46 * k), 9)
    for i, (a, b, many) in enumerate(STRINGS):
        left, right = homes.HOUSES[a], homes.HOUSES[b]
        y = homes.FRONT - 0.17
        ends = [(across(left.x1 + 40, y), y, left.tall * UNIT + 0.02), (across(right.x0 - 40, y), y, right.tall * UNIT + 0.02)]
        s = Shape(f"row-string-{i}", i)
        on = lit("g", i, 0)
        paper_lanterns(s, *ends, 0.10, many, 0.046, on)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
        for j in range(many if on else 0):
            u = (j + 0.7) / (many + 0.4)
            lamps.burn((ends[0][0] + (ends[1][0] - ends[0][0]) * u, y - 0.2, ends[0][2] - 0.22), 3.5)


def night(lit=lambda kind, i, j: False, gap=None):
    paving()
    green()
    petals()
    homes.row(lit, gap)
    lanterns(lit)
    moonlight(strong=1.35, sky_strong=0.70)
    lamps.from_the_street()
    lamps.amber()
