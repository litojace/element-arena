"""The bay by night, the moon's road on it and the Gardens on the far shore
(shallows-night)."""
from shallows_moon import DEEP, MOON_AT, SEA, moonlight
from shallows_sky.bay import SMALL, Bay, build_bay

from . import garden
from .views import PANEL

BAY = Bay(idol=None, islets=(), sails=(), light=moonlight, sea=SEA, deep=DEEP, sun_road=MOON_AT[0], near=0.46, crests=0.20)


def build(camera, look_only=False):
    garden.grow(PANEL.small(SMALL))
    return build_bay(camera, BAY)
