"""Frostbite Lake: a snowfield round a frozen lake on a clear winter morning.
Behind it a dry-stone wall under thick snow, a bank with lamps and a snowman,
pines, a cabin and the peaks; to its sides and toward us banks of snow, the
field and the wood."""
import bpy
import courtkit  # noqa: F401
import lamps
from light import Light

from . import bank, beyond, finds, ground, lake, peaks, skins, wall
from .cover import cover  # noqa: F401

LIGHT = Light(sun=2.0, sun_colour="#ffedd6", soft=0.07, sky=0.62, sky_colour="#b2c8ee", front=0.60, front_colour="#e9eefc")


def lie(x, y, layout, dressed):
    return ground.lie(x, y, layout, dressed)


def stand_round(layout, part):
    bpy.data.objects["ground"].data.materials[0] = skins.ground()
    if part == "cover":
        return
    wall.build()
    bank.build()
    beyond.build()
    peaks.build()
    finds.grass()
    finds.clods(layout)
    finds.sparkles()
    lamps.kindle()
    if part == "dress":
        lake.ice(layout["hazards"])
        lake.fished(layout["hazards"])
        finds.reeds(layout["hazards"])
        finds.cones(layout["cover"])
