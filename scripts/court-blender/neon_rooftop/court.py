"""Neon Rooftop: a city roof on a wet night. Behind it a brick parapet with
neon signs over it and the city going off into the haze; a neighbor's roof
across an alley on either side; toward us the house's front, down to the
street."""
import courtkit  # noqa: F401
from lamps import kindle
from light import Light

from . import city, machines, parapet, signs
from .roof import lie  # noqa: F401

LIGHT = Light(sun=1.8, sun_colour="#e6eaff", sky=0.72, sky_colour="#b3baea", front=0.72, front_colour="#ffe0cc")


def stand_round(layout, part):
    if part == "cover":
        return
    parapet.stand()
    if part != "dress":
        city.stand()
    signs.stand()
    kindle()


def cover(layout):
    out = machines.cover(layout)
    kindle()
    return out
