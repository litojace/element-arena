"""A marble urn heaped with flowers."""
import trailkit  # noqa: F401

from . import flowers
from .stone import polished


def urn(s, x, y, z):
    s.use(polished(2)).lathe([(0.075, 0.0), (0.078, 0.018), (0.030, 0.035), (0.034, 0.055), (0.105, 0.105), (0.140, 0.165), (0.146, 0.180), (0.120, 0.180)], 36, (x, y, z), close=False)
    flowers.heap(s, ((x - 0.14, x + 0.14), (y - 0.10, y + 0.08), (z + 0.17, z + 0.31)), 24, 0.040, leaves=1.2)
