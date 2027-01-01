"""The evening bay from the Lagoon Court: the idol nearer, the sun to its
left, sea rocks close behind the wall (shallows-dusk-court)."""
from shallows_dusk import DEEP, SEA, dusk
from shallows_sky.bay import Bay, build_bay

SUN_ACROSS = 1505
BAY = Bay(idol=(1924, 552, 600), islets=((2380, 516, 60, 32, "palms"), (3330, 517, 70, 40, "lighthouse")),
          rocks=((221, 552, 110, 62), (615, 553, 82, 82), (1085, 552, 115, 30), (2312, 551, 78, 24), (2740, 553, 115, 68), (3140, 553, 76, 98), (3467, 552, 110, 36)),
          sails=(), light=dusk, sea=SEA, deep=DEEP, sun_road=SUN_ACROSS)


def build(camera, look_only=False):
    return build_bay(camera, BAY)
