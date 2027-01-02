"""Crabalot's sandcastle kingdom at low tide: a floor of clean damp sand inside
the castle he built, the beach and its pools round it, the sea far out."""
import courtkit  # noqa: F401
from light import Light

from . import beached, castle, ground, wave

LIGHT = Light(sun=2.1, sun_colour="#fff2d8", soft=0.10, sky=0.72, sky_colour="#bcd8ee", front_colour="#fbead0")


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    castle.build()
    beached.build()
    wave.build()


def cover(layout):
    """Nothing on this floor is solid."""
    return []
