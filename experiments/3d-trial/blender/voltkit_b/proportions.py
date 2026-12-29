"""His proportions, all in one place: how big his head is, how long his body and legs are.

He is sculpted, dressed, painted and weighted at the measures in shape.py; `fit` then
moves everything (skin, clothes, joints) to these, so a change here never opens a seam.
"""
import numpy as np
from scipy.interpolate import PchipInterpolator

from kit.paint import step

HEAD = 1.22  # times as big, growing from the chin
CHIN = (0.83, 0.722)  # its height, as sculpted and as he stands
# Heights up his body: as sculpted, as he stands. The feet keep theirs.
UP = PchipInterpolator(*zip((-0.1, -0.1), (0.0, 0.0), (0.15, 0.15), (0.27, 0.243), (0.42, 0.36), (0.56, 0.47), (0.7, 0.583), CHIN, (1.15, 0.99)))
ROUND = 1.1  # chest, belly and hips
TAIL = 0.94
ON_HEAD = ("head", "ear", "brow", "locksHead", "pad", "rim", "glass", "screw", "bridge", "strap", "buckle", "nose", "eye", "mouth")


def fit(P, name):
    """Where the points of the part or joint called name end up."""
    P = np.asarray(P, float)
    x, y, z = P.T
    if name.startswith(ON_HEAD):
        return np.stack([x * HEAD, 0.02 + (y - 0.02) * HEAD, CHIN[1] + (z - CHIN[0]) * HEAD], axis=-1)
    wide = 1 + (ROUND - 1) * step(0.22, 0.4, z) * step(0.86, 0.7, z)
    tail = step(0.14, 0.36, y)
    return np.stack([x * wide, 0.03 + (y - 0.03) * wide, UP(z) * (1 - tail) + z * TAIL * tail], axis=-1)


def fit_normals(P, N, name, e=1e-4):
    """Which way the skin at P faces once it is fitted: two directions along it, moved with it."""
    a = np.cross(N, np.where(np.abs(N[:, 2:]) < 0.8, [[0.0, 0, 1]], [[1.0, 0, 0]]))
    b = np.cross(N, a)
    at = fit(P, name)
    M = np.cross(fit(P + a * e, name) - at, fit(P + b * e, name) - at)
    return M / np.maximum(np.linalg.norm(M, axis=1, keepdims=True), 1e-15)
