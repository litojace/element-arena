"""Cumulus in a poster's sky, of the story's soft fog (comic-blender/
trails_end/cumulus.py), each stood in the poster's own world."""
import math

import courtkit  # noqa: F401
import fog
from trails_end.cumulus import BILLOW, FOOT, ROOMY, VAPOR, puffs, swelling

from eye import world

ACROSS = 300  # voxels
SOFT, BULGE = 0.50, 0.75


def stand(view, clouds):
    """Each cloud: the middle of its foot (x, y, z), how wide, how many puffs, how flat."""
    for seed, (spot, wide, many, flat) in enumerate(clouds):
        wide = wide * view["units"]
        side, long = ROOMY * wide, BILLOW * wide
        heights = swelling(puffs(seed + 3, wide, many, flat), side, seed) / long
        foot = side * FOOT
        box = (-0.72 * wide, foot - 0.10 * wide, 0, 0.72 * wide, foot + 0.60 * wide, float(heights.max() + 0.45) * long)
        name = f"cumulus{seed}"
        o = fog.stand(name, fog.picture(name, heights), fog.Room(long=long, reach=side / long), box, ACROSS, SOFT, BULGE, VAPOR)
        x, y, z = world(view, spot)
        o.location, o.rotation_euler = (x, y, z - foot), (math.pi / 2, 0, 0)
