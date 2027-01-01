"""The town's gilt picture frame, on its little marble stand in the road:
stand in it and be photographed."""
import math

import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape, hue
from promenade.props import gilt, sunburst

from . import flowers
from .stone import polished

# In picture units, from the stand's middle and its foot up (the comic's own).
UNIT_ROWS = dict(low=(398, 0, 40), high=(341, 40, 72), posts=(290, 336, 72, 484), beam=(336, 440, 484))


def frame(k):
    """`k` Blender units to one of the picture's."""
    s = Shape("photo-frame", 2)
    half, z0, z1 = UNIT_ROWS["low"]
    s.use(polished(1)).box((0, 0, k * (z0 + z1) / 2), (2 * half * k, 230 * k, (z1 - z0) * k), 0.010)
    half, z0, z1 = UNIT_ROWS["high"]
    s.use(polished(0)).box((0, 0, k * (z0 + z1) / 2), (2 * half * k, 130 * k, (z1 - z0) * k), 0.010)
    a, b, z0, z1 = UNIT_ROWS["posts"]
    bulb = hue("#fff2c4", second="#ffffff", glow=1.0, worn=0, vary=0)
    for side in (-1, 1):
        s.use(gilt()).box((side * k * (a + b) / 2, 0, k * (z0 + z1) / 2), (k * (b - a), 40 * k, k * (z1 - z0)), 0.008)
        s.box((side * k * (a + b) / 2, -20 * k, k * (z0 + z1) / 2), (k * 24, 8 * k, k * (z1 - z0) - 0.02), 0.004)
        s.use(bulb)
        for i in range(17):
            s.ball((side * k * (a + b) / 2, -25 * k, k * (z0 + 14 + i * 22)), 6.5 * k, n=2)
    half, z0, z1 = UNIT_ROWS["beam"]
    s.use(gilt()).box((0, 0, k * (z0 + z1) / 2), (2 * half * k, 44 * k, k * (z1 - z0)), 0.008)
    s.box((0, -22 * k, k * (z0 + z1) / 2), (2 * half * k - 0.02, 8 * k, k * 24), 0.004)
    s.use(bulb)
    for i in range(-10, 11):
        s.ball((k * i * 24, -27 * k, k * (z0 + z1) / 2), 6.5 * k, n=2)
    sunburst(s, 0, -8 * k, k * z1, 92 * k)
    for side in (-1, 1):
        for spread, high in ((62, 34), (30, 58)):
            c = side * k * (half - 8)
            flowers.heap(s, ((c - spread * k, c + spread * k), (-44 * k, -26 * k), (k * (z0 + 14 - high), k * (z0 + 14 + high))), 9, 17 * k, (side * 0.3, -1, 0.2))
    return s.mesh()


def stand(at, k):
    return kit.stand(frame(k), at, index=THING)
