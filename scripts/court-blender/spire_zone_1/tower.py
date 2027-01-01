"""The tower under the platform: its side toward us, two rows of arches with a
walk between them, down into the clouds."""
import courtkit  # noqa: F401
from built import Built

from . import palette as P
from .arcade import arcade, plain

WALK = -128          # how low the walk lies (drawn px)
OUT, NEAR = -5, 74   # how far it reaches past the platform, to the sides (from above, not at all) and toward us


def stand():
    s = Built("tower")
    s.use(plain(P.CAP, P.WALL_LIT)).block(-5, 1605, 898, 917, -13, -0.5, 0.02)
    s.use(plain(P.WALL_LIT, P.WALL)).block(-1, 1601, 898, 915, -24, -13, 0.012)
    # In front of where the platform's sheet of ground drops.
    arcade(s, 0, 914, WALK, -24, 10, deep=8, open_=46)
    s.use(plain(P.OUTER, P.SLAB_DARK)).block(-OUT, 1600 + OUT, -40, 900 + NEAR, WALK - 14, WALK, 0.02)
    s.use(plain(P.CAP, P.WALL_LIT))
    for k in range(12):
        a = -OUT + k * (1600 + 2 * OUT) / 12
        s.block(a + 0.6, a + (1600 + 2 * OUT) / 12 - 0.6, 900 + NEAR - 15, 900 + NEAR + 4, WALK - 12, WALK + 7, 0.02)
    for a in (-OUT, 1600 + OUT - 15):
        for k in range(8):
            s.block(a, a + 15, 60 + k * 111, 60 + k * 111 + 109, WALK - 12, WALK + 7, 0.02)
    arcade(s, -OUT, 900 + NEAR - 4, -560, WALK - 14, 10, pitch=(1600 + 2 * OUT) / 10, open_=52)
    s.done()
