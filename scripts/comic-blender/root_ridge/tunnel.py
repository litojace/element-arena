"""The tunnel going back from its mouth, and the hall's wall round it."""
import math

import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND, THING
from kit import Shape
from roots_deep.cave import packed, sheet
from roots_deep.matter import pebble
from roots_deep.views import PANEL

F = np.float32
AWAY = 10.0                                        # the wall the mouth is in
MIDDLE, FOOT, WIDE, TOP = 1440, 760, 1130, 96      # roots-ridge.ts MOUTH
UNIT = AWAY / PANEL.focal
FLOOR = PANEL.eye - (FOOT - PANEL.horizon) * UNIT
HIGH = (FOOT - TOP) * UNIT
X = (MIDDLE - 1800) * UNIT
BEDDED = ((2844, 250, 26), (3024, 330, 15), (198, 210, 20), (3168, 190, 20), (3276, 470, 24))


DEEP = 14.0                                        # how far in it can be seen


def dug():
    """From deep inside out to the mouth, and on over the wall round it. Its
    beds run on into the depth."""
    a = np.linspace(-0.12, math.pi + 0.12, 1100, dtype=F)
    inside, outside = np.linspace(DEEP, 0.0, 330, dtype=F), np.linspace(0.01, 2.6, 300, dtype=F)
    far = np.concatenate([inside, 0 * outside])[:, None]
    out = np.concatenate([1 - 0.035 * inside, 1 + outside])[:, None]
    x = lambda k: X - np.cos(a)[None] * WIDE * UNIT * k
    z = lambda k: FLOOR + (np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.8)[None] * HIGH * k
    within = packed(far * 0.9, a[None] * 3.1, 873)
    wall = packed(x(out), z(out), 875)
    cut, colour = (np.where((far > 0).reshape(-1, *[1] * (p.ndim - 1)), p, q) for p, q in zip(within, wall))
    k = out + np.where(far > 0, cut / HIGH * 0.55, 0)
    sheet("tunnel", x(k), AWAY + far + np.where(far > 0, 0, cut), z(k), colour * np.where(far > 0, 1.0, 0.62)[..., None], THING)
    s = Shape("tunnel-floor", 3).use(kit.painted("dug-tunnel", "#8a6f58", second="#604a3c", mottle=0.24, grain=13, bump=0.8, worn=0.08, vary=0))
    s.box((X, AWAY + DEEP / 2, FLOOR - 0.5), (WIDE * UNIT * 2.3, DEEP + 0.4, 1.0), 0.05)
    s.box((X, AWAY + DEEP, FLOOR + 1), (WIDE * UNIT * 2.3, 0.2, 4), 0.01)
    kit.stand(s.mesh(), (0, 0, 0), index=GROUND)
    below()


def below():
    """The wall goes on under the tunnel's floor."""
    x, z = np.meshgrid(np.arange(-7.5, 7.5, 0.016, F), np.arange(FLOOR - 2.0, FLOOR - 0.01, 0.012, F))
    cut, colour = packed(x, z, 875)
    sheet("under-the-mouth", x, AWAY - 0.04 + cut, z, colour * 0.62, THING)


def stones():
    s = Shape("stones-round-it", 5)
    for i, (unit, row, size) in enumerate(BEDDED):
        d = AWAY - 0.12
        x, y = PANEL.spot(unit, d)
        s.use(pebble(i)).ball((x, y, PANEL.eye - (row - PANEL.horizon) * d / PANEL.focal), size * UNIT, (1.25, 0.9, 0.85), 2, 0.38)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def stand():
    dug()
    stones()
