"""The bay just after sunset, from Driftdock: the idol where the evening's is
(the glow of its pearl is laid over it, backdrops/shallows.ts), the lighthouse
dark against the last light (shallows-nightfall)."""
from shallows_late import DEEP, LAST_LIGHT_AT, SEA, late
from shallows_sky.bay import Bay, build_bay

BAY = Bay(idol=(1926, 538, 370), rocks=((1445, 517, 26), (1620, 520, 22), (2236, 521, 38), (2450, 516, 22)), sails=(),
          light=late, sea=SEA, deep=DEEP, sun_road=LAST_LIGHT_AT[0])


def build(camera, look_only=False):
    return build_bay(camera, BAY)
