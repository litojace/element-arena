"""Inkwell Gardens' far picture: hill behind wooded hill in the mist under a
crescent moon, long thin clouds and the stars."""
import numpy as np

import farland
import kit
import lamps
from camera import FAR, UNIT
from clouds import cloud
from kinds import THING
from kit import Shape, hue
from nature import leafy, leaves
from noise import mix, rgb, smooth

from .inkpurr import crescent
from .light import moonlight

BOTTOM = 420
# How far off, how tall, how thick, how long from crest to crest, how jagged.
HILLS = ((3.0, 0.42, 1.0, 9.0, 0.3), (6.4, 0.62, 1.2, 11.0, 0.3), (10.0, 1.25, 1.4, 12.0, 0.6), (14.5, 2.05, 1.7, 14.0, 0.9))
MOON = (7.2, 122, 0.36)  # across (Blender units), its row, its radius
CLOUDS = ((3.6, 184, 3.4, 26), (12.6, 118, 2.6, 18), (18.8, 196, 4.2, 30), (24.2, 104, 3.0, 20), (30.4, 168, 3.6, 26))


def paint(x, y, noise, z, which):
    low, high = rgb("#4c6a78"), rgb("#7d92a8")
    col = mix(low, high, smooth(0.35, 0.7, noise["mid"] * 0.6 + noise["fine"] * 0.4))
    return mix(col, rgb("#8f7fc0"), np.clip((which + 1) / 5, 0, 1))


def woods(height, width):
    """Round crowns over the nearer hills, thick on their backs."""
    r = np.random.default_rng(490)
    crowns = []
    for i, tones in enumerate((("#2f5d5c", "#44786c", "#5f8f7c"), ("#3a5a78", "#4f7290", "#6d8fa8"), ("#8a5a9c", "#a878b8", "#c79ad4"))):
        s = Shape("crown", i)
        leafy(s, (0, 0, 0.35), 0.42, leaves(tones), (1.0, 0.9, 0.85), 130, (0.06, 0.11))
        leafy(s, (0.28, 0, 0.22), 0.28, leaves(tones), (1.0, 0.9, 0.85), 60, (0.06, 0.11))
        crowns.append(s.mesh())
    for _ in range(1500):
        x, y = float(r.uniform(0, width)), float(r.uniform(-1.4, 7.4))
        kit.stand(crowns[int(r.choice(3, p=(0.55, 0.3, 0.15)))], (x, y, height(x, y) - 0.02), float(r.uniform(0.16, 0.34)), float(r.uniform(0, 6)), THING)


def moon():
    x, row, r = MOON
    y = 70.0
    s = Shape("moon")
    s.use(hue("#fff3cf", second="#f3dca6", glow=1.0, mottle=0.06, worn=0))
    crescent(s, (0, 0, 0), r, 0.05, 2.75, 0.70)
    kit.stand(s.mesh(), (x, y, (400 - row) / UNIT / FAR.cos - y * FAR.sin / FAR.cos), index=THING)


def build(layout):
    width = layout["farWidth"] / UNIT
    woods(farland.ranges(width, HILLS, paint, 470, plain=5.0, rolling=0.3), width)
    moon()
    for i, (x, row, wide, puffs) in enumerate(CLOUDS):
        cloud(i, x, row, wide, puffs, flat=0.28)
    moonlight()
    lamps.kindle()
    return FAR, (0, layout["farWidth"], 0, BOTTOM)
