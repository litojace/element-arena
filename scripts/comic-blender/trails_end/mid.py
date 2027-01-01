"""Trail's End near us: the road the cast stands on, the meadow behind it, the
hills, and what stands along them. Tall things keep outside the span the cast
stands in (vale-frame.ts CAST); behind the cast only what lies low and far.
"""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import LITTLE, THING
from vale import props

from standing import Place, lay_ground, pebbles, pine_half, small_woods, sow

from . import ground, things
from .ground import END, FAR_EDGE, NEAR_EDGE, Lie
from .views import PANEL

CAST = (1000, 2540)  # units across the picture


# Where the grass is nibbled or trodden short: across, away, how far round.
SHORT = ((1350, 18.5, 0.9), (1215, 20.0, 0.9), (2085, 19.0, 0.9), (1470, 23.0, 0.9), (1960, 22, 0.9), (2715, 12.4, 0.9), (895, 12.0, 0.35), (2395, 48, 1.6))


def grit(many=620):
    """Where the road's pebbles lie: most at its edges, where feet push them."""
    r = np.random.default_rng(35)
    for _ in range(many):
        away = float(r.uniform(NEAR_EDGE - 0.1, FAR_EDGE + 0.1))
        if r.random() < 0.6:
            away = float(r.choice((NEAR_EDGE, FAR_EDGE)) + r.normal(0, 0.28))
        yield float(r.uniform(-50, 3650)), away


# What stands where: across the picture, and how far to each side. No tree or
# house of a row covers another (docs/story-trail.md).
STANDING = ((895, 150), (2715, 130), (3205, 170))  # the signpost, the well, the oak

# Pillarfoot, far off: across, away, size, turn.
MILL = (2400, 50, 2.0, 0.25)
FARMS = ((2255, 42, 1.35, -0.35), (2540, 38, 1.35, 0.2))


def plant(p):
    """The pines west and east, the oak by the well, bushes, stones, flowers."""
    r = p.r
    pines = (  # across, away, size
        (45, 13.0, 0.94), (258, 14.4, 1.14), (462, 13.2, 0.84), (655, 15.2, 0.95), (3472, 13.6, 0.98), (3655, 14.8, 1.20),
    )
    for i, (u, away, k) in enumerate(pines):
        p.stand(props.pine, i % 5 + 1, u, away, k, float(r.uniform(-3, 3)), sink=0.02)
    for i, (x, y, k) in enumerate(((-9.6, 14.0, 1.1), (-11.2, 13.1, 1.0), (-12.6, 15.2, 1.25), (-14.6, 13.6, 1.05), (-16.5, 15.5, 1.2), (-12.0, 19.0, 1.3))):
        kit.stand(p.mesh(props.pine, i % 5 + 1), p.on(x, y), k, i * 1.7, THING)  # the wood goes on past the picture's west edge
    taken = list(STANDING) + [(u, pine_half(PANEL, away, k)) for u, away, k in pines]
    small_woods(p, taken, CAST)
    p.stand(things.oak, 4, 3205, 15.4, 0.8, 0.6)
    for i, (u, away, k) in enumerate(((790, 12.7, 1.0), (965, 13.6, 0.7), (2905, 13.0, 0.9), (3040, 12.9, 0.8), (350, 12.4, 0.9), (1210, 24, 1.5), (1690, 31, 1.6), (2080, 26, 1.5), (2330, 21, 1.3), (1600, 19, 0.8), (2400, 33, 1.7), (1010, 34, 2.0))):
        p.stand(props.bush, i % 3 + 1, u, away, k, float(r.uniform(-3, 3)))
    for i, (u, away, k) in enumerate(((840, 12.15, 0.6), (730, 12.2, 0.4), (1575, 14.2, 0.42), (2060, 15.0, 0.5), (2115, 15.2, 0.3), (2870, 12.4, 0.5), (560, 12.3, 0.6), (3380, 12.3, 0.62), (2960, 5.3, 0.36), (420, 5.3, 0.4))):
        p.stand(props.rock, i % 5 + 1, u, away, k, float(r.uniform(-0.9, 0.9)))
    for i in range(150):  # flowers in drifts
        if i % 9 == 0:
            before = r.random() < 0.45
            cu, ca = float(r.uniform(0, 3600)), float(r.uniform(5.0, 5.6) if before else r.uniform(12.4, 17))
        u, away = cu + float(r.normal(0, 110)), ca + float(r.normal(0, 0.16 if before else 0.5))
        x, y = p.camera.spot(u, away)
        k = Lie([[x]], [[y]])
        if k.gap[0, 0] < 0.16 or k.trod[0, 0] < 0.15:
            continue
        p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.34, 0.5) if before else r.uniform(0.5, 0.75)), float(r.uniform(-0.5, 0.5)), LITTLE)


def build_up(p):
    """The signpost and the well by the road, walls and a gate, the farms."""
    p.stand(props.signpost, 1, 895, 12.05, 0.94, 0.05)
    p.stand(things.well, 1, 2715, 12.8, 0.68, -0.12)
    line = lambda pts: [p.at(u, a) for u, a in pts]
    steps = lambda u0, u1, a0, a1, n: [(u0 + (u1 - u0) * i / n, a0 + (a1 - a0) * i / n + 0.10 * math.sin(i * 0.9)) for i in range(n + 1)]
    walls = {
        "wall-east-1": (steps(3000, 3115, 14.1, 13.9, 2), 0.40), "wall-east-2": (steps(3295, 3800, 13.9, 14.6, 7), 0.40),
        "wall-west": (steps(-150, 640, 15.8, 17.0, 11), 0.40),
        "wall-hill-1": (steps(1090, 1600, 38, 32, 18), 0.40), "wall-hill-2": (steps(1960, 2165, 31, 34, 9), 0.40),
    }
    for i, (name, (pts, tall)) in enumerate(walls.items()):
        far = "hill" in name
        kit.stand(things.wall(name, line(pts), tall, size=0.20 if far else 0.15, seed=i), (0, 0, 0), index=THING)
    a, b = p.at(3115, 13.9), p.at(3295, 13.9)
    gate = things.field_gate(math.hypot(b[0] - a[0], b[1] - a[1]) - 0.04)
    kit.stand(gate, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), 1.0, math.atan2(b[1] - a[1], b[0] - a[0]), THING)
    for i, (u, away, k, mirror) in enumerate(((1350, 18.5, 0.95, True), (1215, 20.0, 1.0, False), (2085, 19.0, 0.95, True), (1470, 23.0, 1.0, False), (1960, 22, 1.0, False))):
        p.stand(things.sheep, 2, u, away, k, float(p.r.uniform(-0.35, 0.35)), mirror=mirror) if i % 2 else p.stand(grazing_sheep, 1, u, away, k, float(p.r.uniform(-0.35, 0.35)), mirror=mirror)
    p.stand(things.windmill, 1, *MILL)
    for i, farm in enumerate(FARMS):
        p.stand(things.farmhouse, i, *farm)


def grazing_sheep(seed):
    return things.sheep(seed, grazing=True)


def build(camera, look_only=False):
    p = Place(PANEL, ground)
    lay_ground(camera, (3.6, END), ground)
    sow(camera, ground, SHORT, count=120_000 if look_only else 420_000, placed=PANEL)
    pebbles(p, grit())
    build_up(p)
    plant(p)
    model.sun()
    model.sky()
    return camera
