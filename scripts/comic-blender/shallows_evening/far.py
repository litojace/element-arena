"""The bay as the sun goes down a little left of the idol: the same islets and
lighthouse as by day, the sails gone home (shallows-dusk)."""
from shallows_dusk import DEEP, SEA, SUN_AT, dusk
from shallows_sky.bay import Bay, build_bay

BAY = Bay(idol=(1926, 547, 486), rocks=((1420, 522, 34), (2255, 524, 50), (1620, 526, 26)), sails=(),
          light=dusk, sea=SEA, deep=DEEP, sun_road=SUN_AT[0])


def build(camera, look_only=False):
    return build_bay(camera, BAY)
