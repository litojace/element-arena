"""The raised beds along both sides of the floor: long marble boxes with a
shaded foot, each planted its own way. Each shows its near face."""
import courtkit  # noqa: F401
import kit

from . import palette as P
from .greenery import clipped_ball, flower_tuft, lilies, orange_tree, potted_flowers, watering_can
from .ground import SCREENS
from .stone import marble, shaded, slab, stand

EDGE = 5           # px between the floor and the beds' foot
WIDE, HIGH = 60, 28
# Each bed lies between one side screen's foot and the next one's beam: how far
# past the foot it begins, and where its near side is.
BEGINS = 36
FRONTS = 304, 594, 880
# What grows in each, from the back to the front, left and right of the floor.
PLANTED = {-1: ("flowers", "lilies", "box"), 1: ("lilies", "box", "flowers")}
# What is set down at a bed's near end.
AT_END = "tree", "pot", "tree"


def box(s, way, front, deep, high, wide=WIDE, set_back=0):
    """A marble box: its foot comes out toward the floor, dark, and its rim is pale."""
    a = 800 + way * (800 + EDGE + set_back)
    across = lambda near, far: tuple(sorted((a + way * near, a + way * far)))
    slab(s, shaded(deep=True), across(0, wide), (front - deep, front), (0, high * 0.30), 0.012)
    slab(s, shaded(), across(7, wide - 3), (front - deep + 2, front - 2), (high * 0.28, high - 5), 0.012)
    slab(s, marble(0), across(3, wide), (front - deep, front), (high - 6, high), 0.016)
    return a + way * (wide / 2 + 2)


def grow(nursery, planting, x, far, near, high):
    """One bed's plants, in a row from far to near."""
    many = max(3, round((near - far) / 17))
    for k in range(many):
        y = far + (near - far) * k / (many - 1)
        if planting == "box":
            nursery.plant(clipped_ball, x, y, high - 3, 1.05)
            continue
        kind, size = (lilies, 1.0) if planting == "lilies" else (flower_tuft, 1.25)
        for dx in (-12, 9):
            nursery.plant(kind, x + dx, y + 2 * (dx > 0), high, size)


def build(nursery):
    s = kit.Shape("beds")
    ends = {"tree": (orange_tree, 0.92), "pot": (potted_flowers, 1.15)}
    for way in (-1, 1):
        for row, front, planting, last in zip(SCREENS, FRONTS, PLANTED[way], AT_END):
            far = row + BEGINS
            x = box(s, way, front, front - far, HIGH)
            slab(s, kit.hue(P.EARTH, worn=0, vary=0), (x - 20, x + 20), (far + 8, front - 8), (HIGH - 4, HIGH + 1), 0.004)
            grow(nursery, planting, x, far + 20, front - 52, HIGH)
            kind, size = ends[last]
            nursery.plant(kind, x, front - 22, HIGH, size)
    stand(s)
    # Somebody was watering and will be back: a can on the aisle's tiles.
    nursery.plant(watering_can, -118, 838, 0, 1.25, 0.35)
