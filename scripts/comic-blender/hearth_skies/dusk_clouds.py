"""The clouds over the Peaks at dusk (peaks-clouds-dusk)."""
from .cumulus import DUSK, heaps


def build(camera, look_only=False):
    return heaps(DUSK, 41)
