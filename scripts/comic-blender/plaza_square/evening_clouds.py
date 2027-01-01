"""The evening's clouds of fog, high over the roofs, lit from the west."""
from hearth_skies.cumulus import heaps

# Across and down the picture (its foot), how wide, how many puffs, how flat.
CLOUDS = ((210, 215, 3.4, 28, 0.60), (900, 110, 2.1, 17, 0.56), (1420, 190, 2.6, 21, 0.58), (2060, 105, 2.3, 18, 0.56), (2640, 205, 3.3, 27, 0.60), (3380, 130, 2.6, 22, 0.58))


def build(camera, look_only=False):
    return heaps(CLOUDS, 81)
