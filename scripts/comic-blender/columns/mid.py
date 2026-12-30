"""The Old Columns near us: what is left of a colonnade on the way east, some
whole, most snapped off, their drums lying in the grass (columns.ts says where
each stood in the old picture; the floor in backdrops/columns.ts still holds).
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import LITTLE, PAVING, THING
from vale import props

from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow
from trails_end.ground import END
from trails_end.things import field_stone

from .ground import GROUND, HALF, way_x
from .views import PANEL

CAST = (1000, 2540)
# The near colonnade: what, across the picture, how far away, its size.
WHOLE = ((738, 8.05, 0.73), (2520, 8.4, 0.70))
SNAPPED = ((1116, 8.75, 0.70), (2880, 8.05, 0.66))
DRUMS = ((907, 8.15, 0.62, 0.35), (2268, 8.6, 0.80, -0.30))
# The far row, clear of the near ones, which would leave a sliver of it.
FAR_ROW = ((1310, 25.0, 0.80, False), (1455, 26.0, 0.80, True), (2190, 26.0, 0.72, True), (2345, 25.0, 0.80, False), (2700, 25.5, 0.80, False))


def flags(p, seed=5):
    """The way's flagstones: courses across it, worn, tilted, some gone."""
    s = kit.Shape("old-way", seed)
    r = s.rnd
    y = 4.0
    while y < 17:
        deep = r.uniform(0.25, 0.34)
        x = -HALF + r.uniform(-0.45, 0.0)
        while x < HALF:
            wide = r.uniform(0.26, 0.52)
            cx, cy = float(way_x(y)) + x + wide / 2, y + deep / 2
            k = p.ground.Lie([[cx]], [[cy]])
            lost = 0.10 + 0.055 * max(0.0, y - 7.5) + (0.35 if abs(x + wide / 2) > HALF - 0.4 else 0)
            if k.gap[0, 0] < 0.12 and r.random() > lost:
                z = p.on(cx, cy)[2]
                s.use(field_stone() if r.random() < 0.45 else props.stone(r.randrange(3)))
                s.box((cx, cy, z - 0.020 + r.uniform(-0.008, 0.008)), (wide - 0.035, deep - 0.035, 0.07), 0.010, (r.uniform(-0.010, 0.010), r.uniform(-0.010, 0.010), r.uniform(-0.03, 0.03)))
            x += wide
        y += deep
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)


def snapped(seed):
    """A column snapped off at a champion's height, ivy on its foot."""
    s = kit.Shape("snapped", seed)
    props.pillar(s, 1.18 + 0.14 * (seed % 2), broken=True)
    props.ivy(s, [(0.09 + 0.05 * math.sin(i * 1.7 + seed), -0.195, 0.2 + i * 0.08) for i in range(6)])
    s.use(props.stone()).ball((0.36, -0.16, 0.03), 0.075, (1.3, 1, 0.8), 2, 0.5)
    return s.mesh()


def colonnade(p):
    for i, (u, away, k) in enumerate(WHOLE):
        p.stand(props.column, i + 1, u, away, k, 0.10 - 0.2 * i, sink=0.02)
    for i, (u, away, k) in enumerate(SNAPPED):
        p.stand(snapped, i + 1, u, away, k, 0.3 * i, sink=0.02)
    for i, (u, away, k, turn) in enumerate(DRUMS):
        p.stand(props.drum, i + 1, u, away, k * 1.25, turn)
    for i, (u, away, k, broken) in enumerate(FAR_ROW):
        p.stand(snapped if broken else props.column, i % 2 + 1, u, away, k, 0.2 * i, sink=0.02)


def plant(p):
    r = p.r
    pines = ((70, 15.5, 1.05), (330, 17.0, 1.10), (3170, 17.0, 1.05), (3400, 15.8, 1.15), (3590, 17.5, 1.1))
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, float(r.uniform(-3, 3)), sink=0.02)
    small_woods(p, [(u, pine_half(PANEL, a, k)) for u, a, k in pines] + [(u, 40) for u, *_ in FAR_ROW], CAST)
    for i, (u, away, k) in enumerate(((560, 11.0, 0.8), (150, 10.5, 1.0), (1030, 12.5, 0.8), (2660, 12.0, 0.9), (3110, 10.2, 1.0), (3460, 11.5, 0.8), (1700, 29, 1.6), (2060, 24, 1.3))):
        p.stand(props.bush, i % 3 + 1, u, away, k, float(r.uniform(-3, 3)))
    for i, (u, away, k) in enumerate(((955, 6.3, 0.34), (2700, 6.0, 0.36), (640, 7.7, 0.40), (3020, 7.7, 0.46), (1230, 9.6, 0.4), (2420, 9.4, 0.4))):
        p.stand(props.rock, i % 5 + 1, u, away, k, float(r.uniform(-0.9, 0.9)))
    for i in range(170):  # flowers in drifts, off the way
        if i % 9 == 0:
            cu, ca = float(r.uniform(0, 3600)), float(r.uniform(5.0, 16))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.35))
        x, y = p.camera.spot(u, away)
        if away < 4.9 or p.ground.Lie([[x]], [[y]]).gap[0, 0] < 0.2:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.6)), float(r.uniform(-0.5, 0.5)), LITTLE)


def grit(many=420):
    r = np.random.default_rng(36)
    for _ in range(many):
        yield float(r.normal(1800, 620)), float(r.uniform(4.9, 14))


def build(camera, look_only=False):
    p = Place(PANEL, GROUND)
    lay_ground(camera, (3.6, END), GROUND)
    short = [(u, a, 0.42) for u, a, _ in WHOLE + SNAPPED] + [(u, a, 0.5) for u, a, *_ in DRUMS]
    sow(camera, GROUND, short, count=120_000 if look_only else 420_000, placed=PANEL)
    pebbles(p, grit())
    flags(p)
    colonnade(p)
    plant(p)
    model.sun()
    model.sky()
    return camera
