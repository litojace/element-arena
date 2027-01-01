"""The night garden through the teahouse's open door: the lane, a cherry in
the grass, the moon over far trees."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from gardens import palette as P
from gardens.inkpurr import crescent
from gardens.props import shrub
from kinds import LITTLE, THING
from kit import Shape, hue
from nature import cloud_tree

import cobbles

from .views import AWAY, PANEL

LOW = -0.10  # the lane lies a step under the floor
MOON = (2622, 348, 19)


def lane():
    cobbles.street("teahouse-lane", P.COBBLES, ("#4c5a58", "#6a7d64"), lambda x, y: 1.15 < x < 3.4, (1.1, 3.4, AWAY + 0.1, AWAY + 1.6), index=LITTLE)
    for o in kit.D.objects:
        if o.name.startswith("teahouse-lane"):
            o.location.z = LOW
    s = Shape("teahouse-lawn").use(hue(P.GRASS, second=P.GRASS_LOW, mottle=0.4, grain=5, worn=0, vary=0))
    s.box((4, AWAY + 9.6, LOW), (24, 16, 0.02), 0.001)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def green():
    at = lambda unit, y: (unit - 1800) * y / PANEL.focal
    r = np.random.default_rng(71)
    kit.stand(cloud_tree("teahouse-cherry", 21, P.CHERRY, P.BARK, 1.12, 0.95), (at(2470, AWAY + 2.3), AWAY + 2.3, LOW), 0.74, 0.5, THING)
    shapes = [shrub(i) for i in range(3)]
    for unit in range(2380, 2760, 46):
        y = AWAY + float(r.uniform(4.2, 5.2))
        kit.stand(shapes[int(r.integers(3))], (at(unit, y), y, LOW), float(r.uniform(1.0, 1.5)), float(r.uniform(-1, 1)), THING)
    for unit, tones in ((2400, P.EVERGREEN), (2530, P.MAPLE), (2690, P.EVERGREEN)):
        y = AWAY + 8.5
        kit.stand(cloud_tree(f"teahouse-far-{unit}", unit, tones, P.BARK, 1.0, 1.15), (at(unit, y), y, LOW), 0.62, 1.0, THING)


def moon():
    unit, row, r = MOON
    y = 40.0
    k = y / PANEL.focal
    s = Shape("teahouse-moon").use(hue("#fff3cf", second="#f3dca6", glow=1.0, mottle=0.06, worn=0, vary=0))
    crescent(s, (0, 0, 0), r * k, 0.02, math.radians(28), 0.70)
    o = kit.stand(s.mesh(), ((unit - 1800) * k, y, PANEL.eye + (PANEL.horizon - row) * k), index=THING)
    o.visible_shadow = False


def stand():
    lane()
    green()
    moon()
