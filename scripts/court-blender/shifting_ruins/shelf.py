"""The low shelf along the back of the court: a white cabinet of cubbies, a
toy or two in each, and toys on its top. Its front stands at FOOT, the wall
behind it at WALL."""
from . import palette as P
from . import toys
from .build import Toy
from .plush import BEAR, CAT, RABBIT, plush

FOOT, DEEP = 22.0, 26.0      # its front (px down the floor): a fighter's own RULES.radius from the edge; and its depth
WALL = FOOT - DEEP
CUBBY, FIRST, LAST = 160, -160, 1760
PLINTH, TOP = 13.0, 74.0     # px up: where its lowest board and its top board lie
BOARD = 5.0
LININGS = "#dbe6ea", "#ecd9d2", "#dde6d2", "#ebe1c8", "#dcd5e6"


def cabinet():
    white = P.white_wood()
    t = Toy("cabinet")
    t.use(P.coat("#dccfba")).box(FIRST + 4, LAST - 4, WALL, FOOT - 3, 0, PLINTH, 0.01)
    t.use(white).box(FIRST, LAST, WALL, FOOT, PLINTH - 2, PLINTH + 3, 0.014)
    t.use(P.maple("#dfc8a2", "#c9ab80")).box(FIRST - 5, LAST + 5, WALL, FOOT + 2, TOP, TOP + BOARD, 0.02)
    for k, x in enumerate(range(FIRST, LAST + 1, CUBBY)):
        t.use(white).box(x - 5, x + 5, WALL, FOOT, PLINTH, TOP, 0.014)
        if x < LAST:
            t.use(P.on_wall(LININGS[k % 5], glow=0.40)).box(x, x + CUBBY, WALL, WALL + 1, PLINTH, TOP, 0.001)
    t.stand()


def _left_books(t, x, y, up):
    end = toys.books(t, x - 66, y, up, (P.PEACH, P.BUTTER, P.CORAL, P.MINT, P.SKY, P.PEACH, P.LILAC), 5)
    plush(t, end + 28, y - 9, up, 10, "#e9dccb", "#f8f0e2", RABBIT)


def _rings_stack(t, x, y, up):
    toys.rings(t, x - 36, y - 10, up)
    toys.stack(t, x + 30, y - 3, up, (P.SKY, P.MINT, P.LILAC, P.PEACH), 62)


def _drum_bricks(t, x, y, up):
    toys.drum(t, x - 34, y - 13, up)
    toys.bricks(t, x + 34, y - 3, up, (P.SKY, P.CORAL, P.BUTTER))


def _cat_xylophone(t, x, y, up):
    plush(t, x - 40, y - 10, up, 12.5, "#a7a1b8", "#d9d4e2", CAT)
    toys.xylophone(t, x + 28, y - 1, up, 64)


def _bear_crate(t, x, y, up):
    plush(t, x - 38, y - 10, up, 13.5, "#b98552", "#e8cfa4")
    toys.crate(t, x + 32, y - 2, up, 54)


def _robot_books(t, x, y, up):
    toys.robot(t, x - 42, y - 8, up, 0.92)
    toys.books(t, x - 2, y, up, (P.MINT, P.LILAC, P.CORAL, P.SKY, P.BUTTER, P.MINT), 11)


def _car_bear(t, x, y, up):
    toys.car(t, x - 30, y - 3, up, P.CORAL, 1.05)
    plush(t, x + 40, y - 10, up, 12.5, "#e2b7b6", "#f7e2dc")


def _rabbit_rocket(t, x, y, up):
    plush(t, x - 38, y - 10, up, 10.5, "#c9b79d", "#f2e8d8", RABBIT)
    toys.rocket(t, x + 6, y - 9, up)
    toys.stack(t, x + 46, y - 3, up, (P.CORAL, P.BUTTER, P.SKY), 44)


# What each cubby from FIRST on holds: no two next to each other alike.
CUBBIES = (_cat_xylophone, _left_books, _rings_stack, _drum_bricks, _cat_xylophone, _bear_crate,
           _robot_books, _car_bear, _rings_stack, _rabbit_rocket, _bear_crate, _drum_bricks)


def filled():
    for k, put in enumerate(CUBBIES):
        t = Toy(f"cubby-{k}")
        put(t, FIRST + (k + 0.5) * CUBBY, FOOT - 3, PLINTH + 3)
        t.stand()


def on_top():
    """Between the windows, so that nothing hides their view."""
    y, up = FOOT - 5, TOP + BOARD
    t = Toy("on-top")
    plush(t, 128, y - 11, up, 17, "#c08a55", "#ecd3a8", BEAR)
    toys.bricks(t, 640, y - 4, up, (P.CORAL, P.SKY, P.BUTTER))
    plush(t, 722, y - 10, up, 14, "#dfa9ac", "#f7e2dc")
    toys.drum(t, 800, y - 12, up, 16, 22)
    at = toys.stack(t, 886, y - 5, up, (P.MINT, P.LILAC, P.PEACH), 50)
    t.use(P.paint(P.BUTTER)).ball(886, y - 12, at + 7, 9.5)
    toys.rocket(t, 962, y - 10, up)
    plush(t, 1470, y - 11, up, 16, "#d8b57a", "#f3e3bf", CAT)
    t.stand()


def stand():
    cabinet()
    filled()
    on_top()
