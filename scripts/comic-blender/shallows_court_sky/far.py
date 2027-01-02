"""The evening bay from the Lagoon Court: the idol nearer, the sun to its
left, and what stands high enough to show over his sand wall, clear of its
towers (shallows-dusk-court)."""
from shallows_dusk import DEEP, SEA, dusk
from shallows_sky.bay import Bay, build_bay

SUN_ACROSS = 1505
BAY = Bay(idol=(1924, 552, 600), islets=((2570, 516, 60, 32, "palms"), (3330, 517, 70, 40, "lighthouse")),
          rocks=((615, 553, 82, 82), (3140, 553, 76, 98)),
          sails=(), light=dusk, sea=SEA, deep=DEEP, sun_road=SUN_ACROSS)


def build(camera, look_only=False):
    return build_bay(camera, BAY)
