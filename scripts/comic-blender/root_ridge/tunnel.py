"""The tunnel going back from its mouth, and the hall's wall round it."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import Shape
from noise import fbm
from roots.earth import stone
from roots_deep.views import PANEL

F = np.float32
AWAY = 10.0                                        # the wall the mouth is in
MIDDLE, FOOT, WIDE, TOP = 1440, 760, 1130, 96      # roots-ridge.ts MOUTH
UNIT = AWAY / PANEL.focal
FLOOR = PANEL.eye - (FOOT - PANEL.horizon) * UNIT
HIGH = (FOOT - TOP) * UNIT
X = (MIDDLE - 1800) * UNIT
BEDDED = ((2844, 250, 26), (3024, 330, 15), (198, 210, 20), (3168, 190, 20), (3276, 470, 24))


def dug():
    """From deep inside out to the mouth, and on over the wall round it."""
    a = np.linspace(-0.12, math.pi + 0.12, 420, dtype=F)
    inside = np.linspace(9.0, 0.0, 90, dtype=F)
    outside = np.linspace(0.02, 2.6, 60, dtype=F)
    far = np.concatenate([inside, np.zeros(60, F)])
    out = np.concatenate([1 - 0.035 * inside, 1 + outside])
    lump = fbm((150, 420), (26, 34), 873, 5) - 0.5
    spade = fbm((150, 420), (60, 60), 874, 3) - 0.5
    k = out[:, None] + lump * 0.16 + spade * 0.05
    x = X - np.cos(a)[None] * WIDE * UNIT * k
    z = FLOOR + np.sign(np.sin(a))[None] * np.abs(np.sin(a))[None] ** 0.8 * HIGH * k
    y = AWAY + far[:, None] + (lump * 0.35) * (far[:, None] == 0)
    n = len(a)
    i = np.arange(149)[:, None] * n + np.arange(n - 1)[None]
    earth = kit.painted("dug-tunnel", "#7f6150", second="#54392f", strata=("#93705a", 3.0), mottle=0.24, grain=13, bump=0.8, worn=0.08, vary=0)
    kit.stand(kit.raw_mesh("tunnel", np.stack([x, y + 0 * x, z], -1).reshape(-1, 3).astype(F), np.stack([i, i + 1, i + n + 1, i + n], -1).reshape(-1, 4), earth), (0, 0, 0), index=THING)
    s = Shape("tunnel-floor", 3).use(earth)
    s.box((X, AWAY + 4.5, FLOOR - 0.5), (WIDE * UNIT * 2.3, 9.4, 1.0), 0.05)
    s.box((X, AWAY + 9.2, FLOOR + 1), (WIDE * UNIT * 2.3, 0.2, 4), 0.01)
    s.box((0, AWAY - 0.05, FLOOR - 1.5), (26, 0.5, 3.0), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stones():
    s = Shape("stones-round-it", 5)
    for i, (unit, row, size) in enumerate(BEDDED):
        d = AWAY - 0.12
        x, y = PANEL.spot(unit, d)
        s.use(stone(i)).ball((x, y, PANEL.eye - (row - PANEL.horizon) * d / PANEL.focal), size * UNIT, (1.25, 0.9, 0.85), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    dug()
    stones()
