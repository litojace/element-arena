"""The Idol Causeway, which the boardwalk gives way to past the frozen pool,
and the sea-stone the Shallows' ruins are cut from."""
import kit
from kinds import PAVING, THING
from kit import hue

from . import palette as P

SLAB = 0.46


def ruin(n=0):
    return hue((P.RUIN, "#b9b491")[n % 2], second=P.RUIN_LIT, moss=P.MOSS, mossy=0.42, mottle=0.18, grain=18, bump=0.5, worn=0.45)


def causeway(terrain, start):
    """Cut stone in two courses on a wall of blocks, weed in its joints."""
    wall, top = kit.Shape("causeway-wall"), kit.Shape("causeway")
    x = start
    y, half = float(terrain.road_y(x)), float(terrain.road_half(x))
    # the near course breaks its joints over the far one: a short slab first
    top.use(ruin(1)).box((x + SLAB * 0.225, y - half / 2, -0.045), (SLAB * 0.45 - 0.020, half - 0.022, 0.10), 0.018)
    while x < terrain.x1:
        y, half = float(terrain.road_y(x)), float(terrain.road_half(x))
        for row, at in enumerate((y - half / 2, y + half / 2)):
            dx = 0 if row else SLAB * 0.45
            top.use(ruin(top.rnd.randrange(2)))
            top.box((x + dx + SLAB / 2, at, -0.045 + top.rnd.uniform(-0.010, 0.006)), (SLAB - 0.020, half - 0.022, 0.10), 0.018, (top.rnd.uniform(-0.008, 0.008), top.rnd.uniform(-0.010, 0.010), top.rnd.uniform(-0.01, 0.01)))
        for course in range(3):
            wall.use(ruin(1))
            wall.box((x + SLAB / 2 + (course % 2) * 0.2, y, -0.165 - course * 0.15), (SLAB - 0.014, 2 * half - 0.06 + course * 0.07, 0.142), 0.016)
        x += SLAB
    kit.stand(wall.mesh(), (0, 0, 0), index=THING)
    kit.stand(top.mesh(), (0, 0, 0), index=PAVING)
