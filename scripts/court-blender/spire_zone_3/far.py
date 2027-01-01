"""What stands out of the mist round the third zone's tower: crags with pines on
them, halls of the old lantern yard under tiled roofs, a pagoda; and the mist."""
import courtkit  # noqa: F401
import kit
import nature
import numpy as np
from built import Built, at
from fogsea import lay
from kinds import THING
from rock import Beds, Cut, Stone, block, rounded

from spire.banks import BILLOWS, FOOT, LEVEL, covering, heaped
from spire.lanterns import hang
from spire.tower import WALK

from .looks import brass, candle, plaster, tile_end, wood
from .palette import P
from .roofs import hipped, ridge

STONE = Stone(tones=P.rock + ("#646b7c",), top="#6f7f78", dust="#4f5b57", crack=P.crack, bed=0.30, seed=19)
CUT = Cut(profile=((0, -0.10), (0.5, 0.0), (1, 0.12)), lumps=0.14, cracks=0.14, apart=0.7, chips=0.02, round=0.03, fine=0.030, broken=0.10, lip=0.6, facets=0.7, slope=0.12, split=0.8)
NEEDLES, BARK, TIP = ("#2f4a4a", "#3b5a55", "#284046"), "#4a3a38", "#5f8378"
# Crags: x, y of the foot, how wide and deep (px), how high the tallest part
# stands; how many pines. Behind the platform, where the fight's title lies, there
# is only mist.
CRAGS = (
    (-122, -196, 92, 58, -176, 1), (-478, 300, 150, 80, -138, 2), (-930, 420, 180, 90, -120, 2),
    (1752, 452, 92, 56, -150, 1), (2290, -130, 150, 80, -126, 2), (2600, 210, 190, 100, -110, 2),
)
# Halls: x of the middle, y of the front wall, how wide and deep, how high the eaves
# and the ridge stand (drawn px).
HALLS = (
    (-345, -20, 200, 84, -158, -92), (-156, 420, 132, 60, -186, -136), (-800, 110, 240, 100, -150, -76),
    (2085, 250, 196, 84, -156, -90), (2470, 560, 220, 96, -150, -82),
)
PAGODA = 1826, -60        # and its three roofs: half as wide, where each begins
ROOFS = ((104, -196), (84, -140), (64, -84))
# The banks before the pagoda, and those that lie along the picture's near edge.
PAGODA_BANK = tuple(covering(PAGODA[1], *bank) for bank in ((1826, 12, 190, 84, 6), (1738, -20, 72, 40, 34), (1812, 0, 62, 34, 14), (1900, -14, 80, 42, 26)))
BANKS = (
    *(puff for x, y, w, *_ in CRAGS + HALLS for puff in heaped(x, y, w, BILLOWS)), *PAGODA_BANK,
    (-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15),
)
# Lanterns on posts behind the platform's edge, over the light on its paving: x of
# the lantern, which side its post stands on.
POSTS = (98, 1), (420, -1), (1180, 1), (1502, -1)
POST_AT, POST_HIGH, ARM = -9, 62, 17     # how far behind the edge (y); drawn px; how far the arm reaches
LONG = 1.6
PUFFS = ((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34))


def crags():
    beds, r = Beds(STONE), np.random.default_rng(4)
    trees = [nature.pine(40 + n, NEEDLES, BARK, TIP, tiers=8) for n in range(3)]
    for k, (x, y, w, d, top, pines) in enumerate(CRAGS):
        side = float(r.choice((-1, 1))) * w * 0.12
        block(f"crag-{k}", rounded(x - w / 2, y - d, x + w / 2, y, 0.5, uneven=0.14, seed=k + 50), top - 62, STONE, beds, CUT, foot=FOOT, seed=360 + k)
        block(f"crag-top-{k}", rounded(x + side - w * 0.32, y - d * 0.82, x + side + w * 0.32, y - d * 0.14, 0.5, uneven=0.14, seed=k + 80), top, STONE, beds, CUT, foot=top - 80, seed=390 + k)
        # A pine on its crown, a smaller one on its shoulder.
        for n in range(pines):
            big = (0.50, 0.36)[n] * (0.8 + w / 500)
            a, up = (x + side, top - 3) if n == 0 else (x - side * 2.6, top - 65)
            kit.stand(trees[(k + n) % 3], at(a, y - d * (0.48 if n == 0 else 0.30), up), big, float(r.uniform(0, 6)), index=THING)


def windows(s, x, front, wide, low, high, many):
    """A row of paper windows with a light behind them, in wooden frames."""
    step = wide / many
    for k in range(many):
        a = x - wide / 2 + step * k
        s.use(candle(P, 0.9)).block(a + step * 0.2, a + step * 0.8, front - 3, front + 0.6, low, high, 0)
        for b in (0.2, 0.5, 0.8):
            s.use(wood(1)).block(a + step * b - 0.9, a + step * b + 0.9, front - 3, front + 1.4, low - 1, high + 1, 0.002)
        s.block(a + step * 0.2, a + step * 0.8, front - 3, front + 1.4, (low + high) / 2 - 0.7, (low + high) / 2 + 0.7, 0.002)


def storey(s, x, front, wide, deep, low, high, bays):
    """Plaster between wooden posts."""
    s.use(plaster()).block(x - wide / 2, x + wide / 2, front - deep, front, low, high, 0.01)
    for k in range(bays + 1):
        a = x - wide / 2 + wide * k / bays
        s.use(wood(0)).block(a - 2.4, a + 2.4, front - 4, front + 1.8, low, high, 0.006)
    s.block(x - wide / 2, x + wide / 2, front - 4, front + 1.6, high - 6, high - 2, 0.006)


def lantern(s, x, y, up, r):
    hang(s, x, y, up, r, wood(1), brass(), candle(P, 1.1))


def posts():
    """They stand on the walk below and lean out of nobody's way: behind the edge."""
    s = Built("posts")
    for x, side in POSTS:
        a = x + side * ARM
        s.use(wood(0)).rod([(a, POST_AT, WALK), (a, POST_AT, POST_HIGH)], 2.7, 8)
        s.use(brass()).ball(at(a, POST_AT, POST_HIGH + 1.5), 0.036, n=2)
        s.use(wood(0)).rod([(a + side * 5, POST_AT, POST_HIGH - 7), (x - side * 3, POST_AT, POST_HIGH - 7)], 1.8, 6)
        s.rod([(a, POST_AT, POST_HIGH - 19), (a - side * 10, POST_AT, POST_HIGH - 8)], 1.4, 6)
        lantern(s, x, POST_AT, POST_HIGH - 8, 11)
    s.done()


def halls():
    for k, (x, y, w, d, eave, high) in enumerate(HALLS):
        s, bays = Built(f"hall-{k}"), 3 + k % 2
        storey(s, x, y, w * 0.78, d * 0.78, FOOT, eave, bays)
        windows(s, x, y, w * 0.78, eave - 34, eave - 12, bays)
        hipped(s, x, y - d * 0.39, w / 2, d * 0.62, (w * 0.30, 2), eave, high, lift=11, pitch=10, thick=2.2)
        ridge(s, x - w * 0.31, x + w * 0.31, y - d * 0.39, high + 2, 11, 4)
        for side in (-1, 1):
            lantern(s, x + side * w * 0.43, y + d * 0.19, eave - 1, 8)
        s.done()


def pagoda():
    s, (x, y) = Built("pagoda"), PAGODA
    for k, (half, eave) in enumerate(ROOFS):
        wall_half, axis = half * 0.56, y - 40
        front, under = axis + wall_half * 0.65, FOOT if k == 0 else ROOFS[k - 1][1] + 20
        storey(s, x, front, wall_half * 2, wall_half * 1.3, under, eave, 3)
        windows(s, x, front, wall_half * 2, eave - 24, eave - 9, 3)
        last = k == len(ROOFS) - 1
        top = (1.5, 1.5) if last else (wall_half * 0.9, wall_half * 0.58)
        hipped(s, x, axis, half, half * 0.65, top, eave, eave + (44 if last else 25), lift=11, pitch=8.5, thick=2.0)
    high = ROOFS[-1][1] + 42
    s.use(tile_end()).round(x, y - 40, [(0, high), (7, high + 2), (4, high + 7), (6.5, high + 12), (3, high + 17), (4.5, high + 22), (2, high + 27), (0.3, high + 40)], n=16, close=False)
    s.done()


def stand():
    crags()
    halls()
    pagoda()
    posts()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.8, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
