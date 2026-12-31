"""The raised beds along both sides of the floor: long marble boxes with a
shaded foot, each planted its own way, a low block between one and the next. Standing at different heights, each shows its face."""
import courtkit  # noqa: F401
import kit


from . import palette as P
from .greenery import clipped_ball, flower_tuft, lilies, orange_tree, potted_flowers, watering_can
from .stone import marble, shaded, slab, stand

EDGE = 5           # px between the floor and the beds' foot
WIDE = 66
# From the back to the front: where each bed's near side lies, how deep it is
# (drawn px), how high it stands, and what grows in it, no two alike.
BEDS = ((132, 112, 34, "flowers"), (336, 128, 26, "lilies"), (548, 136, 34, "box"), (742, 118, 26, "mixed"))
# The blocks between them, and what is set on each; a side screen rises behind.
BLOCKS = ((194, "tree"), (398, "pot"), (610, "tree"), (806, "can"))
BLOCK_DEEP, BLOCK_HIGH = 44, 15


def box(s, way, front, deep, high, wide=WIDE, set_back=0):
    """A marble box: its foot comes out toward the floor, dark, and its rim is pale."""
    a = 800 + way * (800 + EDGE + set_back)
    across = lambda near, far: tuple(sorted((a + way * near, a + way * far)))
    slab(s, shaded(deep=True), across(0, wide), (front - deep, front), (0, high * 0.30), 0.012)
    slab(s, shaded(), across(7, wide - 3), (front - deep + 2, front - 2), (high * 0.28, high - 5), 0.012)
    slab(s, marble(0), across(3, wide), (front - deep, front), (high - 6, high), 0.016)
    return a + way * (wide / 2 + 2)


def grow(nursery, planting, x, front, deep, high):
    """One bed's plants, from the back to the front."""
    many = max(3, round(deep / 17))
    for k in range(many):
        y = front - 14 - (deep - 24) * k / (many - 1)
        ball = {"box": True, "mixed": k % 3 == 1}.get(planting, False)
        if ball:
            nursery.plant(clipped_ball, x, y, high - 3, 1.05)
            continue
        tall = planting == "lilies" or (planting == "mixed" and k % 3 == 2)
        for dx in (-13, 9):
            nursery.plant(lilies if tall else flower_tuft, x + dx, y + 2 * (dx > 0), high, 1.0 if tall else 1.25)


def furnish(nursery, what, x, y, up):
    kind, size, turn = {"tree": (orange_tree, 1.05, None), "pot": (potted_flowers, 1.25, None), "can": (watering_can, 1.25, 0.35)}[what]
    nursery.plant(kind, x, y, up, size, turn)


def build(nursery):
    s = kit.Shape("beds")
    for way in (-1, 1):
        for front, deep, high, planting in BEDS:
            x = box(s, way, front, deep, high)
            slab(s, kit.hue(P.EARTH, worn=0, vary=0), (x - 21, x + 21), (front - deep + 9, front - 8), (high - 4, high + 1), 0.004)
            grow(nursery, planting, x, front, deep, high)
        for front, what in BLOCKS:
            x = box(s, way, front, BLOCK_DEEP, BLOCK_HIGH, WIDE - 10, 4)
            furnish(nursery, what, x, front - 17, BLOCK_HIGH)
        # The last corner: a square pier under a plain stone cap.
        x = box(s, way, 878, 56, 40, WIDE - 4, 0)
        slab(s, marble(1), (x - 22, x + 22), (833, 867), (40, 46), 0.03)
    stand(s)
