"""The far side of the pond: the wooded hills, the park before them, its shore."""
import numpy as np

import plazakit  # noqa: F401
from plants.grove import Grove

from . import park, shore, woods


def build():
    r, grove = np.random.default_rng(23), Grove()
    woods.build(grove, r)
    park.build(grove, r)
    shore.build(r)
