"""The lily pond from its near bank: the walk where the cast stands, the water
lying flat before it, a low hedge and the garden's mirrors on its far side
(mirror-garden-bank). Over the garden's own far picture."""
import still_water

from promenade_hours import GARDEN

from . import ground, hedges, lilies, mirrors
from .pool import Pool
from .views import BANK

POOL = Pool(BANK, 1800, 664, 1500, 104, rim=48, slant=2.6, size=0.35)
FOOT = 560                                  # the far side's own line
BEYOND = ((820, 300), (1330, 250), (2320, 260), (2760, 320), (3120, 280))
MIRRORS = ((1060, 244, 0.14), (2540, 265, -0.16))
SHRUBS = ((700, 150, "cone"), (1450, 128, "balls"), (2190, 128, "balls"), (2930, 150, "cone"))
# Across, the row, how many, how far they spread across and up the picture.
PADS = ((760, 640, 9, 270, 29), (1010, 716, 7, 230, 26), (2830, 634, 9, 280, 29), (2640, 722, 7, 240, 26), (1560, 596, 4, 200, 14), (2120, 600, 3, 170, 14))
BEDS = ((580, 1050), (2580, 3050))


def build(camera, look_only=False):
    ground.lawn(BANK, 770, 545, 300)
    ground.gravel(BANK, 910, 742, 2600, k=0.35, over=0.004)
    hedges.cypresses(BANK, BEYOND, 551)
    hedges.wall(BANK, -500, 4100, 553, 74, deep=0.4, seed=505)
    for i, (unit, tall, turn) in enumerate(MIRRORS):
        mirrors.stand(BANK, unit, FOOT, tall, turn, i)
    for i, (unit, tall, shape) in enumerate(SHRUBS):
        hedges.clipped(BANK, unit, FOOT, tall, shape, i)
    POOL.water(body="#3fa9bb", light="#f2fffb", most=0.40, waves=0.10)
    POOL.lip()
    lilies.drifts(POOL, PADS, lambda row, r: 26 + (row - 560) * 0.2 + r * 16, flat=4, seed=490, glow=0.45, face=9)
    for i, (x0, x1) in enumerate(BEDS):
        hedges.bed(BANK, x0, x1, 892, 56, 74, seed=8 + i)
    GARDEN.light()
    still_water.reflect_sky(BANK, GARDEN.sky, 1.0, band=(0.0, 0.30))
    return camera
