"""Crystal Hollow: a shelf of polished cave rock in a still underground lake,
lit by its crystals. Behind it a ledge with a great split geode, then the upper
lake and the hall's far wall; round it dark water and crystal rocks."""
import courtkit  # noqa: F401
from light import Light

from . import finds, geode, ground, hall, seams, water
from .cover import cover  # noqa: F401

LIGHT = Light(sun=1.32, sun_colour="#fff2df", soft=0.09, sky=0.42, sky_colour="#b0b2e6", front=0.50, front_colour="#e6def4")


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    if part == "cover":
        return
    water.fill()
    hall.walls()
    seams.seams()
    hall.wall_top()
    hall.wall_foot()
    hall.curtains()
    hall.isles()
    hall.far_shore()
    hall.footing()
    hall.rubble()
    geode.geode()
    geode.along_the_ledge()
    finds.lamps()
    finds.boat()
    finds.strewn(layout["cover"])
