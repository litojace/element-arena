"""The raised beds along both sides of the floor: long marble boxes with a
shaded foot, box hedge and flowers in them, an orange tree's block between one
and the next. Standing at different heights, each shows its face."""
import courtkit  # noqa: F401
import kit


from game_view import place

from .greenery import clipped_ball, flower_tuft, orange_tree
from .stone import bronze, marble, shaded, slab, stand

EDGE = 5           # px between the floor and the beds' foot
WIDE = 66
# From the back to the front: where each bed's near side lies, how deep it is
# (drawn px), how high it stands. The blocks between them carry the trees.
BEDS = ((132, 112, 34), (336, 128, 26), (548, 136, 34), (742, 118, 26))
BLOCKS = (194, 398, 610, 806)
BLOCK_DEEP, BLOCK_HIGH = 44, 15


def box(s, way, front, deep, high, wide=WIDE, set_back=0):
    """A marble box: its foot comes out toward the floor, dark, and its rim is pale."""
    a = 800 + way * (800 + EDGE + set_back)
    across = lambda near, far: tuple(sorted((a + way * near, a + way * far)))
    slab(s, shaded(deep=True), across(0, wide), (front - deep, front), (0, high * 0.30), 0.012)
    slab(s, shaded(), across(7, wide - 3), (front - deep + 2, front - 2), (high * 0.28, high - 5), 0.012)
    slab(s, marble(0), across(3, wide), (front - deep, front), (high - 6, high), 0.016)
    return a + way * (wide / 2 + 2)


def build(nursery):
    s = kit.Shape("beds")
    for way in (-1, 1):
        for front, deep, high in BEDS:
            x = box(s, way, front, deep, high)
            slab(s, kit.hue("#59462f", worn=0, vary=0), (x - 21, x + 21), (front - deep + 9, front - 8), (high - 4, high + 1), 0.004)
            many = max(3, round(deep / 17))
            for k in range(many):
                y = front - 14 - (deep - 24) * k / (many - 1)
                if k % 3 == 1:
                    nursery.plant(clipped_ball, x, y, high - 3, 1.05)
                else:
                    for dx in (-13, 9):
                        nursery.plant(flower_tuft, x + dx, y + 2 * (dx > 0), high, 1.25)
        for front in BLOCKS:
            x = box(s, way, front, BLOCK_DEEP, BLOCK_HIGH, WIDE - 10, 4)
            nursery.plant(orange_tree, x, front - 17, BLOCK_HIGH, 1.18)
        # The last corner: a square pier with a bronze ball, where bed meets edge.
        x = box(s, way, 878, 56, 44, WIDE - 4, 0)
        s.use(bronze()).ball(place(x, 852, 53), 0.17, n=3)
    stand(s)
