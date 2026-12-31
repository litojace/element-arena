"""Morning in the Clubhouse: the sun comes in at the window, from the upper
left, and lies on the floor; the room's own light comes from behind us on the
same side, wide and soft."""
import math

import comickit  # noqa: F401
import bpy
import model
from lights import wide

ACROSS, LOW = math.radians(30), math.radians(24)
SUN_WAY = (math.sin(ACROSS) * math.cos(LOW), -math.cos(ACROSS) * math.cos(LOW), -math.sin(LOW))


def morning():
    overhead = [o for o in bpy.data.objects if o.name.startswith("ceiling")]
    model.sun(way=SUN_WAY, energy=21.0, colour="#ffe0a8", angle=0.03)
    bpy.data.objects["sun"].visible_glossy = False
    wide("room", (0.50, 0.72, -0.48), 2.55, "#fff6ec", 0.50, blocks=overhead)
    wide("bounce", (0.10, 0.55, 0.80), 1.9, "#e2ecf6", 1.2, blocks=[o for o in bpy.data.objects if o.name not in [c.name for c in overhead]], only=overhead)
    model.sky("#efeaf6", 0.80)
