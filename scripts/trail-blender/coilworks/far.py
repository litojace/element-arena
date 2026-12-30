"""Coilworks' far picture: the town going down to the horizon under the storm,
the Conductor Ring on its rise, a bolt on either side."""
import numpy as np

import farland
import kit
from camera import FAR, UNIT
from clouds import cloud
from kinds import THING
from kit import Shape
from lamps import kindle
from noise import mix, rgb, smooth

from . import palette as P
from .light import stormlight
from .machines import CROWN, coil
from .sparks import bolt, licks
from .town import street

BOTTOM = 420
HILLS = ((9.0, 0.55, 1.6, 9.0, 0.3),)
RISE = (10.85, 9.2, 0.95, 4.6)     # what the Ring stands on: across, how far off, how tall, how wide
# The town's rows: how far off, how large.
ROWS = ((6.6, 0.50), (5.5, 0.56), (4.3, 0.62), (3.1, 0.68), (1.8, 0.75), (0.5, 0.82))
STORM = ((14, 4.6, 30), (70, 4.2, 30), (130, 3.6, 26), (185, 2.9, 22), (232, 2.2, 16))   # the heaps: row, how wide, how many puffs


def paint(x, y, noise, z, which):
    ground = mix(rgb("#454a72"), rgb("#5c638e"), smooth(0.35, 0.7, noise["mid"] * 0.6 + noise["fine"] * 0.4))
    return mix(ground, rgb("#4a5688"), smooth(6.5, 9.0, y))


def town(height, width):
    lit, dark = street(True), street(False)
    r = np.random.default_rng(860)
    for i, (y, k) in enumerate(ROWS):
        x, n = -0.4 + 0.17 * i, i
        while x < width + 0.6:
            size, py = k * float(r.uniform(0.9, 1.12)), y + float(r.uniform(-0.16, 0.16))
            west = x < width * 0.45
            kit.stand((lit if r.random() < (0.72 if west else 0.5) else dark)[n % 8], (x, py, height(x, py) - 0.03), size, 0, THING)
            x += size * float(r.uniform(1.02, 1.14))
            n += int(r.integers(1, 4))


def ring(height):
    """The Conductor Ring from afar: two terraces, its barrier, two coils."""
    x, y = RISE[:2]
    z = height(x, y - 0.4) - 0.10
    s = Shape("ringAfar", 2)
    s.use(P.steel(2)).box((0, 0, 0.14), (2.2, 0.9, 0.34), 0.02)
    s.use(P.steel(0)).box((0, 0.05, 0.38), (1.8, 0.7, 0.20), 0.02)
    s.use(P.steel(1)).box((0, 0.05, 0.49), (1.86, 0.74, 0.03), 0.008)
    s.use(P.copper()).tube([(-0.9, -0.28, 0.58), (0.9, -0.28, 0.58)], 0.025, 8)
    for i in range(7):
        s.use(P.lit(P.EAST_CORE, 1.2)).ball((-0.9 + i * 0.3, -0.46, 0.20), 0.022, n=1)
    s.use(P.lit("#ffd884", 0.95)).slab([(-0.16, 0.0), (0.16, 0.0), (0.11, 0.48), (-0.11, 0.48)], -0.50, -0.46)
    kit.stand(s.mesh(), (x, y, z), index=THING)
    for i, dx in enumerate((-0.62, 0.62)):
        kit.stand(coil(2), (x + dx, y, z + 0.49), 0.42, 0, THING)
        licks((x + dx, y - 0.1, z + 0.49 + 0.42 * CROWN), 0.32, "west", 90 + i, 4)


def storm(width):
    r = np.random.default_rng(870)
    n = 0
    for j, (row, wide, puffs) in enumerate(STORM):
        x = -1.0 + 0.9 * (j % 2)
        while x < width + 1.5:
            cloud(n, x, row + float(r.uniform(-14, 14)), wide * float(r.uniform(0.7, 1.25)), puffs, flat=0.62)
            x += wide * float(r.uniform(0.62, 0.95))
            n += 1


def build(layout):
    width = layout["farWidth"] / UNIT
    height = farland.ranges(width, HILLS, paint, 880, plain=6.5, rolling=0.10, summits=(RISE,))
    storm(width)
    town(height, width)
    ring(height)
    at = lambda x, row, y=11.0: (x, y, (400 - row - 15.6 * y) / 98.7)
    bolt(at(5.6, 70), at(5.0, 292), "west", 0.034, 31, 4)
    bolt(at(27.9, 80), at(28.7, 290), "east", 0.034, 36, 4)
    stormlight()
    kindle()
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
