"""The clouds of fog that drift over the bay (shallows-clouds): Trail's End's
heaps in the Shallows' light, whiter and lower over the water."""
import trailkit  # noqa: F401
from trails_end.cumulus import Flat, cloud, land

from shallows_light import daylight

# Across and down the picture (its foot), how wide, how many puffs, how flat.
CLOUDS = ((480, 215, 2.5, 22, 0.60), (1130, 160, 3.5, 30, 0.62), (1730, 250, 1.9, 15, 0.56), (2330, 170, 3.7, 32, 0.62), (2900, 220, 2.1, 17, 0.58), (3390, 145, 2.9, 26, 0.62))


def build(camera, look_only=False):
    for i, (x, row, wide, many, flat) in enumerate(CLOUDS):
        cloud(i + 13, x / 100, row, wide, many, flat)
    land()
    daylight()
    return Flat()
