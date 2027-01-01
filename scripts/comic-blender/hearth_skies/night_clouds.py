"""The clouds over the Peaks by night (peaks-clouds-night)."""
from .cumulus import NIGHT, heaps


def build(camera, look_only=False):
    return heaps(NIGHT, 61)
