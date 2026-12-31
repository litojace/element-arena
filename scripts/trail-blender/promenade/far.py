"""Prism Promenade's far picture: a range of snowy peaks beyond the park, a
few round clouds, and the hour's sky."""
import numpy as np

import farland
import lamps
from camera import FAR, UNIT
from clouds import cloud
from noise import mix, rgb, smooth

from .light import shine

BOTTOM = 420
HILLS = ((4.0, 0.30, 1.2, 9.0, 0.2), (8.0, 0.45, 1.4, 11.0, 0.3))
# Each peak: across, how far off, how tall, how wide at the foot.
SUMMITS = ((0.8, 13.0, 1.64, 2.4), (3.9, 13.5, 2.38, 3.0), (6.4, 12.5, 1.46, 1.9), (8.1, 13.0, 1.81, 2.2), (11.5, 13.6, 2.59, 3.4), (14.9, 12.8, 1.81, 2.4), (18.6, 13.4, 2.42, 2.8),
           (22.4, 13.8, 2.89, 3.5), (26.2, 12.8, 1.9, 2.6), (29.6, 13.5, 2.59, 3.0), (33.9, 13.2, 2.33, 3.0), (36.6, 13.4, 2.08, 2.4))
CLOUDS = ((16.9, 196, 2.0, 22), (20.5, 188, 2.2, 24), (24.4, 198, 1.9, 20), (28.0, 180, 2.4, 26), (12.2, 170, 2.0, 20))


def paint(x, y, noise, z, which):
    meadow = mix(rgb("#8fae7c"), rgb("#a9c48c"), smooth(0.4, 0.7, noise["mid"]))
    rock = mix(rgb("#7c86b0"), rgb("#a9aecb"), smooth(0.35, 0.65, noise["fine"] * 0.6 + noise["mid"] * 0.4))
    rise = z + np.clip(y - 5.0, 0, None) * FAR.sin / FAR.cos * 0.96
    col = mix(meadow, rock, smooth(0.25, 0.60, rise))
    snow = smooth(0.95, 1.25, rise + (noise["mid"] - 0.5) * 1.3 + (noise["fine"] - 0.5) * 0.5)
    return mix(col, rgb("#f6f7ff"), snow)


def build(layout):
    width = layout["farWidth"] / UNIT
    farland.ranges(width, HILLS, paint, 630, plain=5.0, rolling=0.25, summits=SUMMITS)
    for i, (x, row, wide, puffs) in enumerate(CLOUDS):
        cloud(i, x, row, wide, puffs, flat=0.75)
    shine(layout["before"])
    lamps.kindle()
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
