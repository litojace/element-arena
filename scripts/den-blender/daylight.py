"""Daylight in a den with a window: the sun comes in at it from the upper left
and lies on the floor; the room's own light comes from behind us on the same
side, wide and soft."""
import math

import comickit  # noqa: F401
import bpy
import model
from lights import wide


def through_the_window(sun, room, bounce, sky, across=30.0, low=24.0, energy=21.0, bright=1.0):
    """`sun`, `room`, `bounce` and `sky` are their colours; the sun shines
    `across` degrees to the right and stands `low` degrees high. `bright`: how strong the room's own light is."""
    a, b = math.radians(across), math.radians(low)
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    model.sun(way=(math.sin(a) * math.cos(b), -math.cos(a) * math.cos(b), -math.sin(b)), energy=energy, colour=sun, angle=0.03)
    bpy.data.objects["sun"].visible_glossy = False
    wide("room", (0.50, 0.72, -0.48), 2.55 * bright, room, 0.50, blocks=overhead)
    wide("bounce", (0.10, 0.55, 0.80), 1.9, bounce, 1.2, blocks=[o for o in bpy.data.objects if o not in overhead], only=overhead)
    model.sky(sky, 0.80)
