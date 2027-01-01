"""The Locker Room under its two lamps: each throws a warm pool on the lockers
and the floor below it; the rest is a clean, cooler light from behind us on
the left, wide and soft."""
import math

import comickit  # noqa: F401
import bpy
import kit
import model
from lights import wide
from room import FOCAL, MIDDLE

from .furniture import LAMPS, LAMPS_AWAY, LAMPS_CORD
from .shell import CEILING

BULB = CEILING - (LAMPS_CORD - 0.24) - 0.45


def _lamp(u):
    light = bpy.data.lights.new("lamp", "SPOT")
    light.energy, light.color = 620.0, kit.linear("#ffdf9e")[:3]
    light.spot_size, light.spot_blend, light.shadow_soft_size = math.radians(118), 0.75, 0.09
    o = bpy.data.objects.new("lamp", light)
    o.location = ((u - MIDDLE) / FOCAL * LAMPS_AWAY, LAMPS_AWAY, BULB)
    o.visible_glossy = False
    bpy.context.scene.collection.objects.link(o)


def lamps_on():
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    for u in LAMPS:
        _lamp(u)
    wide("room", (0.50, 0.72, -0.48), 2.25, "#fbf7ee", 0.50, blocks=overhead)
    wide("bounce", (0.10, 0.55, 0.80), 1.75, "#ece9e2", 1.2, blocks=[o for o in bpy.data.objects if o not in overhead], only=overhead)
    model.sky("#eef0f2", 0.74)
