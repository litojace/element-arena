"""A sheet of points with a colour at each: ice, or what lies still in a pool."""
import trailkit  # noqa: F401
import kit
import numpy as np
import water
from noise import to_linear

from standing import faces_of


def lay(name, x, y, z, colour, *, index, foam=None, rough=0.2, glint="#dffaf0", nets=(2, 4), still=1.0, stuff=None):
    """`x`, `y`, `z` (and `foam`, 0 to 1) are tables of points, ring by ring
    outward and counter-clockwise. `stuff`: a material of its own."""
    foam = np.zeros(x.shape) if foam is None else foam
    tint = np.concatenate([to_linear(np.clip(colour, 0, 1)), foam[..., None]], -1).reshape(-1, 4).astype(np.float32)
    stuff = stuff or water._material(name, nets, glint, rough, still)
    points = np.stack([x, y, z], -1).reshape(-1, 3)
    return kit.stand(kit.raw_mesh(name, points, faces_of(x.shape)[:, ::-1], stuff, tint), (0, 0, 0), index=index)
