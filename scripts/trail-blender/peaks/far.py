"""Candlewax Peaks' far picture: burnt hills to the horizon, and the mountain
that rains embers, its mouth alight."""
import math

import numpy as np

import farland
import kit
import lamps
from camera import FAR, UNIT
from clouds import cloud
from kinds import THING
from kit import Shape, hue
from noise import mix, rgb, smooth

from .light import sundown

BOTTOM = 420
HILLS = ((3.5, 0.34, 1.0, 8.0, 0.3), (7.5, 0.60, 1.3, 9.0, 0.5))
MOUNT = (24.2, 13.2, 3.1, 4.2)   # across, how far off, how tall, how wide at the foot
SUMMITS = (MOUNT, (3.9, 13.0, 2.0, 2.6), (6.2, 13.6, 1.5, 2.0), (12.8, 13.4, 2.2, 3.4), (31.6, 13.0, 1.9, 2.4), (34.4, 13.6, 1.5, 2.2))
CLOUDS = ((9.4, 176, 3.0, 24), (17.2, 140, 3.6, 28), (29.0, 168, 3.2, 26), (1.5, 150, 2.4, 20))


def paint(x, y, noise, z, which):
    earth = mix(rgb("#a4604a"), rgb("#cf8a5c"), smooth(0.35, 0.7, noise["mid"] * 0.6 + noise["fine"] * 0.4))
    rise = z + np.clip(y - 5.0, 0, None) * FAR.sin / FAR.cos * 0.96
    rock = mix(rgb("#54345a"), rgb("#8a5470"), smooth(0.35, 0.65, noise["fine"]))
    return mix(earth, rock, smooth(0.4, 1.0, rise))


def lava(height):
    """What runs down the mountain from its mouth."""
    x0, y0, _, foot = MOUNT
    s = Shape("lava", 4)
    ember, gold = hue("#ff5a24", second="#ff9a2a", glow=1.1, worn=0, vary=0), hue("#ffd050", glow=1.3, worn=0, vary=0)
    for dx, long, wide in ((0.01, 0.60, 0.055), (-0.13, 0.36, 0.036), (0.15, 0.46, 0.040)):
        line = []
        for i in range(15):
            u = i / 14 * long
            x = x0 + dx + dx * 5.0 * u + 0.035 * math.sin(u * 18 + dx * 40)
            y = y0 - 0.12 - u * foot * 0.62
            line.append((x, y, height(x, y) + 0.015))
        for m, k in ((ember, 1.0), (gold, 0.5)):
            s.use(m).tube(line, [wide * k * (1 - 0.7 * i / 14) for i in range(15)], 6)
    s.use(gold).ball((x0 + 0.02, y0 - 0.10, height(x0, y0) - 0.02), 0.13, (1.5, 1.0, 0.35), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build(layout):
    width = layout["farWidth"] / UNIT
    lava(farland.ranges(width, HILLS, paint, 770, plain=5.0, rolling=0.35, summits=SUMMITS))
    for i, (x, row, wide, puffs) in enumerate(CLOUDS):
        cloud(i, x, row, wide, puffs, flat=0.22)
    sundown()
    lamps.kindle()
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
