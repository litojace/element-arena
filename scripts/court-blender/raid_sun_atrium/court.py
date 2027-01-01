"""Prismell's Sun Atrium: a glasshouse palace at noon, its marble floor among
raised beds and orange trees, glass and garden all round."""
import courtkit  # noqa: F401
from light import Light

from . import beds, garden, glass, ground, screens
from .greenery import Nursery

LIGHT = Light(sun=2.1, sun_colour="#fff4dc", sky=0.72, sky_colour="#bcd2ee", front_colour="#fbead0")


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    if part in ("court", "around"):
        nursery = Nursery()
        glass.build(nursery)
        beds.build(nursery)
        screens.build()
        garden.build(nursery, part == "around")


def cover(layout):
    """Nothing on this floor is solid."""
    return []
