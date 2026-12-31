"""Neon Rooftop: a city roof on a wet night. Behind it a brick parapet with
neon signs over it and the city going off into the haze; a neighbor's roof
across an alley on either side; toward us the house's front, down to the
street."""
import courtkit  # noqa: F401
import bpy
import model
from lamps import kindle
from light import Light

from . import city, machines, parapet, signs
from .roof import lie  # noqa: F401

LIGHT = Light(sun=1.45, sun_colour="#dfe6ff", sky=0.60, sky_colour="#9aa2e6", front=0.50, front_colour="#e9d2e6")


def signs_light():
    """The city's own two lights: rose from the left, cyan from the right, so
    low that they pass over the floor and catch the sides and edges of things."""
    for way, power, tone in (((0.95, 0.24, -0.20), 1.5, "#ff5fb4"), ((-0.95, 0.24, -0.20), 1.3, "#3fd8ff")):
        model.sun(way, power, tone, 0.3)
        lamp = bpy.context.scene.objects[-1]
        lamp.name = lamp.data.name = "sign"
        lamp.data.use_shadow = False


def stand_round(layout, part):
    signs_light()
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
