"""What stands out of the clouds round the tower: tall rocks and a row of
arches that lost its end; and the clouds."""
import courtkit  # noqa: F401
import numpy as np
from built import Built
from fogsea import lay
from rock import Beds, Cut, Stone, block, rounded

from spire.arcade import arcade, plain

from .palette import P

LEVEL, FOOT = -350, -560   # where the clouds' foot lies, and that of what they hide
STONE = Stone(tones=(P.wall, P.wall_lit, P.wall_dark, P.rock[1], P.cap), top=P.wall_lit, dust=P.sand, crack="#4d3527", bed=0.30, seed=9)
CUT = Cut(profile=((0, -0.10), (0.5, 0.0), (1, 0.12)), lumps=0.14, cracks=0.14, apart=0.7, chips=0.02, round=0.03, fine=0.030, broken=0.10, lip=0.6, facets=0.7, slope=0.12, split=0.8)
# Rocks: x, y of the foot, how wide and deep (px), how high the tallest part
# stands. A phone sees them whole beside the platform; behind it, where the
# fight's title lies, there is only cloud.
ROCKS = (
    (-122, -196, 92, 58, -166), (-345, -20, 156, 84, -86), (-478, 300, 150, 80, -128), (-150, 420, 84, 50, -150), (-820, 120, 200, 100, -60),
    (1752, 452, 92, 56, -140), (2085, 250, 170, 92, -84), (2290, -130, 150, 80, -116), (2500, 560, 190, 100, -110),
)
# Clouds that lie where we want them, x, y, half their width and depth (px) and
# how high. What they hide has to end behind a cloud one SEES: one broad bank
# whose flat top takes the light, a few low lumps on it. Narrow puffs in a row
# shade each other, and what is in the shade is as blue as the sky.
# For a rock: x, y, half the width and depth, all by the rock's own width, and
# how many px it stands above the line where the stone goes out of sight.
COVERS, CLOUD = -240, 122   # that line (drawn px up); a cloud length (px)
PILE = (0.02, 0.42, 1.15, 0.52, 0), (-0.55, 0.34, 0.50, 0.32, 9), (0.52, 0.38, 0.46, 0.30, 6)


def covering(foot, x, y, rx, ry, more):
    """A bank before a thing whose face stands at `foot`: as high as it takes to
    cover it from that line on, however far before it the bank lies."""
    return x, y, rx, ry, (COVERS - LEVEL + (y - ry / 2 - foot) + more) / CLOUD


def heaped(x, y, w):
    """The banks round a rock `w` px wide, most of them in front."""
    return tuple(covering(y, x + w * a, y + w * b, w * rx, w * ry, more) for a, b, rx, ry, more in PILE)


# The one across all four of the ruin's legs, and its lumps.
LEGS = -84
LONG_BANK = tuple(covering(LEGS, *bank) for bank in (
    (1815, -14, 250, 84, 0), (1690, -50, 62, 36, 10), (1786, -42, 70, 38, 4), (1880, -52, 66, 36, 11), (1962, -44, 60, 36, 7),
))
BANKS = (
    *(puff for x, y, w, *_ in ROCKS for puff in heaped(x, y, w)), *LONG_BANK,
    (-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15),
)
# The sea: cloud length in units, its puffs (how wide, how many, how high).
LONG = 1.6
PUFFS = ((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34))


RUIN = 1672, -90


def rocks():
    beds, r = Beds(STONE), np.random.default_rng(3)
    for k, (x, y, w, d, top) in enumerate(ROCKS):
        block(f"rock-{k}", rounded(x - w / 2, y - d, x + w / 2, y, 0.5, uneven=0.14, seed=k), top - 62, STONE, beds, CUT, foot=FOOT, seed=160 + k)
        side = float(r.choice((-1, 1))) * w * 0.12
        block(f"rock-top-{k}", rounded(x + side - w * 0.32, y - d * 0.82, x + side + w * 0.32, y - d * 0.14, 0.5, uneven=0.14, seed=k + 30), top, STONE, beds, CUT, foot=top - 80, seed=190 + k)


def ruin():
    """Three arches of an old wall; the rest is gone."""
    s = Built("ruin")
    arcade(s, P, *RUIN, FOOT, -176, 3, pitch=95, deep=24, open_=32, seen_through=True)
    s.use(plain(P.wall_lit, P.wall)).block(1664, 1966, -117, -83, -177, -173, 0.01)
    s.use(plain(P.cap, P.wall_lit)).block(1662, 1868, -116, -84, -176, -166, 0.02)
    s.use(plain(P.wall_lit, P.wall)).block(1668, 1790, -113, -89, -166, -150, 0.02).block(1671, 1716, -113, -89, -150, -136, 0.02)
    # What is left of the cap past the third arch, and a stone still lying on it.
    s.block(1878, 1926, -114, -88, -176, -168, 0.02).block(1886, 1908, -112, -92, -168, -156, 0.03)
    s.done()


def stand():
    rocks()
    ruin()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.8, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
