"""Bamboo Dojo: a cedar deck before a training hall, in a raked garden with the
bamboo grove all round."""
import courtkit  # noqa: F401
from light import Light

from . import alcove, finds, fittings, garden, grove, hall, roof
from .cover import cover  # noqa: F401
from .ground import lie  # noqa: F401

LIGHT = Light(sun=2.15, sun_colour="#fff0d2", sky=0.66, sky_colour="#b9cdf0", front=0.90, front_colour="#ffe2c0")


def stand_round(layout, part):
    if part == "cover":
        return
    for thing in (hall, alcove, roof, fittings, garden, finds):
        thing.stand()
    if part != "dress":
        grove.stand()
