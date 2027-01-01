"""What the avenue's lamps throw round them once they are lit."""
import trailkit  # noqa: F401
import bpy
from lantern_yard.lamps import glow

import promenade_plan as plan

GLOBE = 1.335 * 530 / plan.UNIT / 1.56   # how high the globe hangs


def burn(lit, power=75, colour="#ffbf74", spots=plan.LAMPS):
    for x, d in spots:
        if lit(d):
            px, py, _ = plan.at(x, d)
            glow((px, py, GLOBE), power, colour, 0.22)
    for o in bpy.data.objects:
        if o.type == "LIGHT":  # the globe is what one sees, not the light in it
            o.visible_camera = False
