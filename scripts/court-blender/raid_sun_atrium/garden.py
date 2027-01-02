"""Round the house: the terrace's own wall toward us with green hanging over
it, the pool below, clipped hedges and cypresses."""
import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS
from nature import hedge
from promenade.props import fountain

from game_view import place

from . import palette as P
from .greenery import clipped_ball, cypress, flower_tuft, orange_tree
from .ground import AISLE, POOL, YARD, level
from .stone import bronze, marble, shaded, slab, stand


def low(x, y):
    return float(level(np.array([[x]], np.float32), np.array([[y]], np.float32))[0, 0])


def terrace():
    """The wall that holds the floor up toward us: its top is the floor's own
    edge, level with it, its face in shade."""
    s = kit.Shape("terrace")
    ends = -AISLE - 12.0, 1600 + AISLE + 12.0
    cuts = np.linspace(*ends, 14)
    for x, w in zip(cuts, np.diff(cuts)):
        slab(s, marble(2), (x + 0.2, x + w - 0.2), (888, 904), (-12, -1.2), 0.016)
        slab(s, shaded(), (x + 0.6, x + w - 0.6), (892, 901), (YARD * 0.55, -11), 0.010)
        slab(s, shaded(deep=True), (x + 0.6, x + w - 0.6), (892, 903), (YARD, YARD * 0.53), 0.010)
    slab(s, bronze(), ends, (900, 903.5), (-16, -13.5), 0.004)
    stand(s)


def hedges():
    s = kit.Shape("hedges")
    for x0, x1, y in ((-960, -420, 210), (-960, -420, 640), (2020, 2560, 210), (2020, 2560, 640), (-120, 380, 1172), (1220, 1720, 1172), (440, 1160, 1236)):
        a, b = place(x0, y, 0), place(x1, y - 26, 0)
        s.move((0, 0, place(0, 0, low((x0 + x1) / 2, y))[2]))
        hedge(s, P.LEAF, a[0], b[0], a[1], b[1], 0.30)
    s.move()
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)


def build(nursery, all_round):
    terrace()
    r = np.random.default_rng(3)
    for x in np.arange(-240, 1850, 118.0):
        x += float(r.uniform(-30, 30))
        for k in range(int(r.integers(1, 4))):
            nursery.plant(flower_tuft, x + 15 * k, 903 + float(r.uniform(-1, 1)), -14 - 9 * k, 1.35)
    if not all_round:
        return
    hedges()
    kit.stand(fountain(1), place(POOL[0], POOL[1] + 6, YARD), 1.7, 0.0, 3)
    for x, y in ((-420, 250), (-700, 250), (-420, 690), (-700, 690), (2020, 250), (2300, 250), (2020, 690), (2300, 690), (-60, 1110), (330, 1130), (1270, 1130), (1660, 1110)):
        nursery.plant(cypress, x, y, low(x, y), 1.25)
    for x, y in ((420, 990), (600, 984), (1000, 984), (1180, 990), (210, 1010), (1390, 1010), (-340, 420), (1940, 420), (-560, 440), (2160, 440)):
        nursery.plant(clipped_ball, x, y, low(x, y), 1.7)
    for x, y in ((60, 1040), (1540, 1040), (-350, 560), (1950, 560), (-350, 120), (1950, 120)):
        nursery.plant(orange_tree, x, y, low(x, y), 1.4)
