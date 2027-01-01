"""The Atrium and what stands before it, its lamps lit."""
import trailkit  # noqa: F401
import bpy
import kit
from glass_town import lamplight, potted, stone, street
from glass_town.green import CYPRESS_TALL
from kinds import THING
from kit import Shape
from lantern_yard.lamps import glow
from nature import hedge
from promenade import palette as P
from promenade.atrium import atrium
from promenade.props import crystal_bird, cypress

import promenade_plan as plan

from .views import ATRIUM_AT, HEDGE, LAMPS, PALMS, SIZE, STATUES, TREES


def stand(power):
    u = plan.UNIT
    stone.pavement(500, 1640, 4200, 210, 420)
    y = plan.at(0, ATRIUM_AT)[1]
    kit.stand(atrium(False), (0, y, 0), SIZE, index=THING)
    for i, (x, d, tall) in enumerate(TREES):
        px, py, _ = plan.at(x, d)
        kit.stand(cypress(False, i % 4), (px, py, 0), tall / u / CYPRESS_TALL, i, THING)
    s, (a, b), at = Shape("court-hedge", 6), HEDGE["out"], plan.at(0, HEDGE["at"])[1]
    for side in (-1, 1):
        x0, x1 = sorted((side * a / u, side * b / u))
        hedge(s, P.HEDGE, x0, x1, at, at + 0.7, HEDGE["high"] / u)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    for i, (x, d, tall) in enumerate(PALMS):
        potted.stand((*plan.at(x, d)[:2], 0), tall / u, 0 if x < 0 else 3.1416, 121 + i)
    for i, (x, d) in enumerate(STATUES):
        kit.stand(crystal_bird(i), (*plan.at(x, d)[:2], 0), 1.0, 0, THING, mirror=x > 0)
    street.lamps(lambda d: True, LAMPS)
    lamplight.burn(lambda d: True, power, "#ffbf6a", LAMPS)
    glow((0, y - 0.9, 0.62), 0.55 * power, "#ffc879", 0.2)      # through the doors, down the steps
    for o in bpy.data.objects:
        if o.type == "LIGHT":
            o.visible_glossy = False
