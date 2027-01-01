"""The Plaza's bushes: shoots from the ground with their leaves, some in flower."""
import dataclasses

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UNIT
from kinds import LITTLE
from plants.grove import flowers
from plants.species import HABITS, Tree

from . import palette as P
from .cutting import above

THICK = dataclasses.replace(HABITS["shrub"], twigs=190, light=(0.42, 0.26, 0.62))   # none sees the ground through it; dark at its foot

CHEER = 0.30   # how much of a petal's color shows in the shade too


def bush(key):
    """`bush:<kind>:<seed>:<width>`, its foot at the anchor."""
    _, kind, seed, wide = key.split(":")
    w, blooms = float(wide) / UNIT, {"rose": P.ROSES, "flower": P.FLOWER_MIX}.get(kind)
    shrub = Tree(THICK, int(seed) + 40, P.GREENS["deep" if blooms else kind])
    meshes = [(shrub.wood[0], LITTLE), (shrub.leaves, LITTLE)]
    if blooms:
        meshes.append((flowers("blooms", shrub, blooms, 18, 0.145, int(seed), CHEER, apart=1.7), LITTLE))
    x, _, z = np.array([v.co for v in shrub.leaves.vertices]).T
    left, right = np.percentile(x, (0.2, 99.8))
    # Its near side stands on the foot line: the sprite's box ends just under it.
    size = (0.94 * w / (right - left), 0.42 * w, 0.70 * w / z.max())
    at = (-size[0] * (left + right) / 2, w * 0.27, 0)
    for mesh, index in meshes:
        kit.stand(above(mesh, 0.0), at, size, index=index)
