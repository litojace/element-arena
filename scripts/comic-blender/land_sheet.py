"""Ground as one sheet: a grid of points, each with its own color."""
import trailkit  # noqa: F401
import kit
import numpy as np
from kinds import GROUND
from noise import to_linear

from snow_peaks import material


def stand(name, x, y, z, colour, index=GROUND, around=False):
    """`x`, `y`, `z`: rows of points; `around`: each row closes on itself."""
    i = np.arange(x.size).reshape(x.shape)
    j = np.roll(i, -1, 1)
    if not around:
        i, j = i[:, :-1], j[:, :-1]
    faces = np.stack([i[:-1], j[:-1], j[1:], i[1:]], -1).reshape(-1, 4)
    points = np.stack([x, y, z], -1).astype(np.float32).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(name, points, faces, material(), to_linear(np.clip(colour, 0, 1)).reshape(-1, 3)), (0, 0, 0), index=index)
