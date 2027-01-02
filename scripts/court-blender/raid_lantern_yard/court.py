"""Inkpurr's Lantern Yard: a calligrapher's walled courtyard by night. Moss
and moonlight on a teal slate floor, the studio's lit paper screens at the back,
his garden round it. The warm light stays behind: on the floor, light belongs to
the game's four lanterns, for it is where raiders are safe."""
import courtkit  # noqa: F401
from light import Light

from . import garden, ground, studio, tools, walls

LIGHT = Light(sun=1.25, sun_colour="#ffd3c4", soft=0.16, sky=0.80, sky_colour="#a9b6e6", front=0.80, front_colour="#dcc8ea")


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    studio.build()
    tools.build()
    walls.build()
    garden.build(part == "around")


def cover(layout):
    """Nothing on this floor is solid."""
    return []
