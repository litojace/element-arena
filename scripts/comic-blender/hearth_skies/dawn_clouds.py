"""The clouds over the Peaks at dawn (peaks-clouds-dawn)."""
from .cumulus import DAWN, heaps


def build(camera, look_only=False):
    return heaps(DAWN, 81)
