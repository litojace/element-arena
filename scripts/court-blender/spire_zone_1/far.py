"""What stands out of the clouds round the tower: tall rocks and a row of
arches that lost its end; and the clouds."""
import courtkit  # noqa: F401
import numpy as np
from built import Built
from fogsea import lay
from rock import Beds, Cut, Stone, block, rounded

from . import palette as P
from .arcade import arcade, plain

LEVEL, FOOT = -350, -560   # where the clouds' foot lies, and that of what they hide
STONE = Stone(tones=(P.WALL, P.WALL_LIT, P.WALL_DARK, P.ROCK[1], P.CAP), top=P.WALL_LIT, dust=P.SAND, crack="#4d3527", bed=0.30, seed=9)
CUT = Cut(profile=((0, -0.10), (0.5, 0.0), (1, 0.12)), lumps=0.14, cracks=0.14, apart=0.7, chips=0.02, round=0.03, fine=0.030, broken=0.10, lip=0.6, facets=0.7, slope=0.12, split=0.8)
# Clouds that lap at the tower's lower arches: x, y, half their width and depth (px), how high.
BANKS = (120, 1000, 520, 90, 0.95), (1400, 1005, 420, 80, 0.88)
# Rocks: x, y of the foot, how wide and deep (px), how high the tallest part stands.
ROCKS = (-300, 210, 150, 80, -70), (-690, 520, 200, 100, -96), (-560, -60, 130, 70, -30), (2260, 740, 190, 96, -104), (2470, 170, 220, 110, -50), (2480, 860, 170, 90, -110), (330, -440, 170, 80, -60), (1420, -420, 210, 90, -40), (-900, 860, 180, 90, -90)


def rocks():
    beds, r = Beds(STONE), np.random.default_rng(3)
    for k, (x, y, w, d, top) in enumerate(ROCKS):
        block(f"rock-{k}", rounded(x - w / 2, y - d, x + w / 2, y, 0.5, uneven=0.14, seed=k), top - 62, STONE, beds, CUT, foot=FOOT, seed=160 + k)
        side = float(r.choice((-1, 1))) * w * 0.12
        block(f"rock-top-{k}", rounded(x + side - w * 0.32, y - d * 0.82, x + side + w * 0.32, y - d * 0.14, 0.5, uneven=0.14, seed=k + 30), top, STONE, beds, CUT, foot=top - 80, seed=190 + k)


def ruin():
    """Three arches of an old wall; the rest is gone."""
    s = Built("ruin")
    arcade(s, 1830, 330, FOOT, -92, 3, pitch=150, deep=34, open_=50, seen_through=True)
    s.use(plain(P.CAP, P.WALL_LIT)).block(1816, 2140, 294, 336, -92, -80, 0.02)
    s.use(plain(P.WALL_LIT, P.WALL)).block(1822, 2010, 298, 330, -80, -58, 0.02).block(1826, 1900, 298, 330, -58, -40, 0.02)
    # What is left of the cap past the third arch, and stones still lying on it.
    s.block(2152, 2214, 296, 334, -92, -82, 0.02).block(2160, 2192, 300, 326, -82, -66, 0.03).block(2236, 2266, 300, 330, -92, -76, 0.03)
    s.done()


def stand():
    rocks()
    ruin()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS)
