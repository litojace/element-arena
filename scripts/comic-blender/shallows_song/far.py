"""The open bay, with no idol in it."""
from dataclasses import replace

from shallows_sky.bay import Bay, build_bay

BAY = Bay(idol=None, islets=((1010, 517, 150, 74, "palms"), (2590, 514, 74, 42, "lighthouse"), (3440, 517, 78, 40, "palms"), (180, 518, 90, 46, "palms")),
          sails=((1500, 516, 36), (2020, 514, 24), (3080, 514, 26)))


def build(camera, look_only=False):
    return build_bay(camera, replace(BAY))
