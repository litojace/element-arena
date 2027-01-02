"""A bank of fog clouds that stands facing us (fog.py): heads shoulder to
shoulder on one level foot, as far away as one row of them. Its place says so
in its air.py: UPRIGHT = {layer}."""
import math
from dataclasses import dataclass

import trailkit  # noqa: F401
import fog
import numpy as np
from trails_end.cumulus import FOOT, puffs, swelling

ACROSS = 4400        # how many of the picture's units a bank's map covers
PIXELS = 1400
FINE = 4.6           # the picture's units a voxel takes
GREAT = 1.55         # its puffs against a lone cloud's: a few great ones
VAPOR = fog.Vapor(thick=30.0)


@dataclass(frozen=True)
class Head:
    """One cloud of the bank, in the picture's units."""
    unit: float
    wide: float
    tall: float
    puffs: int = 16
    seed: int = 0


def heap(head, great=GREAT):
    """Its puffs, as places on the bank's map."""
    flat = head.tall / (0.27 * head.wide)
    for x, up, q in puffs(head.seed, head.wide, head.puffs, flat):
        yield x + head.unit - 1800, up, q * great


def stand(name, camera, away, foot, heads, billow=0.26, vapor=VAPOR, soft=0.42, much=0.42, great=GREAT, fine=FINE):
    """`foot`: the row its level foot lies on; `billow`: how large its bulges
    are, in widths of its middling head; `great`: how large its puffs are
    against a lone cloud's; `fine`: the picture's units a voxel takes."""
    k = away / camera.focal
    wide = float(np.median([h.wide for h in heads]))
    long = billow * wide * k
    side = ACROSS * k
    heights = swelling([(x * k, up * k, q * k) for h in heads for x, up, q in heap(h, great)], side, heads[0].seed, PIXELS) / long
    top = max(h.tall + 0.42 * h.wide for h in heads) * k
    level = side * FOOT
    box = (-side / 2, level - 0.12 * wide * k, 0.0, side / 2, level + top, float(heights.max() + 0.45) * long)
    o = fog.stand(name, fog.picture(name, heights), fog.Room(long=long, reach=side / long), box, round(ACROSS / fine), soft, much, vapor)
    x, y = camera.spot(1800, away)
    o.location = (x, y, camera.eye + (camera.horizon - foot) * k - level)
    o.rotation_euler = (math.pi / 2, 0, camera.turn)
    return o
