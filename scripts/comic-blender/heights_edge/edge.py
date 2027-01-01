"""The end of the port's turf (heights-edge): its last house, a fence as far
as anyone thought to build it, and nothing after. Numbers from
scenery/paint/heights-edge.ts."""
import math

from floating_stones import stone, things
from floating_stones.stone import Stone
from heights import palette as P
from heights_hours import EVENING

END = Stone(943, 402, 960, 236, 380, 214)
WAY = ((-0.8, 0.42), (-0.3, 0.44), (0.0, 0.2), (0.017, -0.14))


def build(camera, look_only=False):
    stone.lay(camera, END)
    clear = stone.flags(camera, END, WAY, 0.34, 23)
    stone.meadow(camera, END, 8000 if look_only else 260_000, 0.065, clear)
    rail = [(math.cos(a) * 0.93, math.sin(a) * 0.9) for a in (math.pi * (1.52 + i / 8 * 0.36) for i in range(9))]
    things.fence(camera, END, rail, 62)
    things.house(camera, (960, 326), 222, P.BUTTER, 33, nightcap=True)
    things.lamp(camera, END.seen(0.33, -0.3), 170)
    things.tree(camera, END.seen(0.52, -0.52), 214, 14)
    things.crystals(camera, END, 0.55, 0.35, 0.60, 0)
    stone.cloud_light()
    EVENING.light()
    return camera
