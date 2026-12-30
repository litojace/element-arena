"""The great gate itself, which rises: old planks behind iron bands, two curls
of golden fleece on them. A flat slab wider than the arch, so its edges stay
behind the wall."""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import THING
from vale import props

from .plan import ARCH_X, DEEP, WALL

HIGH, HALF_WIDE = 3.15, 1.78


def curl(s, x, z, y, r, way):
    turns = np.linspace(0, 2.25 * math.tau, 70)
    at = lambda t: r * (1 - 0.80 * t / turns[-1])
    s.tube([(x + way * at(t) * math.sin(t + 0.5), y, z + at(t) * math.cos(t + 0.5)) for t in turns], 0.042, 9)


def build(camera, look_only=False):
    s = kit.Shape("great-gate", 4)
    y = WALL + DEEP
    s.use(props.wood(1)).box((ARCH_X, y + 0.14, HIGH / 2), (2 * HALF_WIDE, 0.08, HIGH), 0.004)  # no light between the planks
    planks = 11
    wide = 2 * HALF_WIDE / planks
    for i in range(planks):
        s.use(props.wood(i % 2)).box((ARCH_X - HALF_WIDE + (i + 0.5) * wide, y + 0.05 + s.rnd.uniform(-0.012, 0.012), HIGH / 2), (HIGH, 0.10, wide - 0.014), 0.014, (0, math.pi / 2, 0))
    iron = kit.painted("gate-iron", "#575668", second="#6e6470", rough=0.5, metal=0.4, grain=18, bump=0.4, worn=0.35)
    for z in (0.20, 0.46 + 0.92, 2.42):
        s.use(iron).box((ARCH_X, y - 0.025, z), (2 * HALF_WIDE, 0.05, 0.19), 0.014)
        for i in range(9):
            s.ball((ARCH_X - HALF_WIDE + (i + 0.5) * 2 * HALF_WIDE / 9, y - 0.055, z), 0.042, (1, 0.6, 1), 3)
    s.use(iron).box((ARCH_X, y - 0.02, 0.03), (2 * HALF_WIDE, 0.07, 0.10), 0.012)
    s.use(kit.painted("gate-gold", "#eab441", second="#d3902c", rough=0.35, metal=0.45, worn=0.5))
    for way in (-1, 1):
        curl(s, ARCH_X + way * 0.42, 1.92, y - 0.045, 0.27, way)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    model.sun()
    model.sky()
    return camera
