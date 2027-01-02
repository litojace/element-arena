"""The night's: fewer, dark, clear of the moon."""
from hearth_skies.cumulus import heaps

CLOUDS = ((260, 190, 3.1, 26, 0.58), (1010, 120, 2.3, 18, 0.56), (1660, 225, 2.9, 24, 0.60), (2850, 215, 3.0, 25, 0.60), (3460, 110, 2.2, 17, 0.55))


def build(camera, look_only=False):
    return heaps(CLOUDS, 91)
