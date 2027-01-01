"""Woven cloth: a sheet of points that carries its own color, so that checks
follow its folds."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from noise import mix, rgb, to_linear

from .built import at

F = np.float32


def gingham(u, v, wide, tone, ground="#fbf4ea"):
    """Checks `wide` px across: pale, half and full where the stripes cross."""
    a, b = (np.floor(q / wide) % 2 for q in (u, v))
    return mix(rgb(ground), rgb(tone), (0.48 * (a + b)).astype(F))


def hang(name, x, y, up, colour, thick=0.0):
    """A sheet through a grid of spots (px), a color for each."""
    points = np.array([[at(*p) for p in zip(*row)] for row in zip(x, y, up)], F)
    rows, cols = x.shape
    i = np.arange(rows * cols).reshape(rows, cols)
    faces = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    mesh = kit.raw_mesh(name, points.reshape(-1, 3), faces, kit.tinted("cloth", rough=0.95), to_linear(colour).reshape(-1, 3).astype(F))
    return kit.stand(mesh, (0, 0, 0), index=THING)
