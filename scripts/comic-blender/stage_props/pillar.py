"""Pillarfoot's pillar, the old stone that sings: worn round, rings carved
round its neck, an amber crack down its front."""
import math

import trailkit  # noqa: F401
import kit
import model
import numpy as np
from kinds import LAMP, THING

from .parts import crack, tufts

AWAY, TALL = 6.5, 1.56
CARVED = (0.92, 1.00, 1.08, 1.16, 1.24, 1.32)


def radius(z, turn=0.0):
    r = 0.200 - 0.030 * z / TALL + 0.006 * math.sin(z * 9 + 2 * math.sin(turn)) + 0.006 * math.sin(turn * 3 + z * 4)
    r *= 1 - 0.9 * max(0.0, (z - 1.46) / 0.12) ** 2.2 if z > 1.46 else 1
    return r - sum(0.012 * math.exp(-(((z - c) / 0.009) ** 2)) for c in CARVED)


def build(camera, look_only=False):
    x0, y0 = camera.spot(1800, AWAY)
    s = kit.Shape("singing-stone", 3)
    s.use(kit.painted("singing-stone", "#ecdab0", second="#ccb48c", moss="#8d9a52", mottle=0.22, grain=12, bump=0.6, worn=0.3, vary=0))
    turns = np.linspace(0, math.tau, 65)
    s.sheet([[(radius(z, t) * math.cos(t), radius(z, t) * math.sin(t), z) for t in turns] for z in np.linspace(0.0, 1.56, 330)])
    kit.stand(s.mesh(), (x0, y0, 0), index=THING)
    seam = [(0.035, 1.53), (0.050, 1.44), (0.020, 1.32), (0.062, 1.17), (0.000, 1.00), (0.034, 0.83), (-0.018, 0.66), (0.004, 0.52)]
    fine = []
    for (xa, za), (xb, zb) in zip(seam, seam[1:]):
        fine += [(xa + (xb - xa) * k / 6, za + (zb - za) * k / 6) for k in range(6)]
    line = [(x, -math.sqrt(max(0.0, (radius(z, -math.pi / 2) + 0.012) ** 2 - x * x)), z) for x, z in fine + [seam[-1]]]
    c = kit.Shape("amber-seam", 4)
    crack(c.use(kit.painted("seam-edge", "#8a5a2c", worn=0)), [(x, y + 0.006, z) for x, y, z in line], 0.012)
    kit.stand(c.mesh(), (x0, y0, 0), index=THING)
    g = kit.Shape("amber-light", 5)
    crack(g.use(kit.painted("seam", "#ffc850", glow=1.6, worn=0, mottle=0)), [(x, y - 0.007, z) for x, y, z in line], 0.0085)
    kit.stand(g.mesh(), (x0, y0, 0), index=LAMP)
    tufts([(x0 + 0.215 * math.cos(a), y0 + 0.235 * math.sin(a)) for a in np.linspace(math.pi * 0.95, math.pi * 2.05, 13)], 0.09)
    model.sun()
    model.sky()
    return camera
