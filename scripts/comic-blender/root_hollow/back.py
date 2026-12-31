"""The dark under the roots and the bank behind it, dipping where it sits."""
import trailkit  # noqa: F401
from roots_deep import cave
from roots_deep.views import PANEL
from roots_deep.wood import hanging, wood

from . import leaves
from .leaves import sides

BANK = lambda unit: 560 - 210 * sides(unit, 520) + 190 * sides(unit, 1500)
ROOTS = (([(470, 1000), (864, 560), (1116, 285), (1540, 95), (1800, -110)], (0.33, 0.17), 921), ([(3160, 1010), (2772, 620), (2520, 335), (2110, 125), (1960, -110)], (0.36, 0.18), 924))


def build(camera, look_only=False):
    cave.wall(seed=911, top=3.4)
    for points, thick, seed in ROOTS:
        wood([(unit, row, 8.6) for unit, row in points], thick, seed, strands=2)
    hanging("fringe", [(u, 8.75, PANEL.eye - (row - PANEL.horizon) * 8.75 / PANEL.focal) for u, row in ((1230, 300), (1330, 262), (1430, 214), (1520, 190), (1720, 90), (1990, 110), (2090, 210), (2160, 236), (2380, 330))], 931, (0.10, 0.34))
    leaves.bank(BANK, 6.0, 7.9, 935)
    leaves.heaped(BANK, 430, 6.0, 7.9, 520, 200, 941)
    leaves.light()
    return camera
