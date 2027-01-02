"""What stands out of the storm round the seventh zone's tower: dark peaks, a mast
of steel with a copper head on some, far off a ridge of them."""
import courtkit  # noqa: F401
from built import Built, at
from fogsea import lay
from rock import Beds, Cut, Stone, block, rounded

from spire.banks import BILLOWS, FOOT, LEVEL, heaped
from spire.lanterns import BEHIND, POSTS
from spire.tower import WALK

from .looks import ceramic, copper, steel
from .palette import P

STONE = Stone(tones=("#454d59", "#56606d", "#343b46", "#4c5461"), top="#717d8b", dust="#383f4a", crack=P.crack, bed=0.34, seed=37)
CUT = Cut(profile=((0, -0.12), (0.5, 0.0), (1, 0.14)), lumps=0.14, cracks=0.14, apart=0.7, chips=0.02, round=0.03, fine=0.030, broken=0.10, lip=0.6, facets=0.7, slope=0.12, split=0.8)
# Peaks: x, y of the foot, how wide and deep (px), how high the top stands (drawn
# px), and how tall the mast on it is. Behind the platform, where the fight's title
# lies, there is only cloud.
PEAKS = (
    (-330, 40, 180, 92, -96, 88), (-128, -180, 84, 54, -170, 0), (-154, 450, 116, 66, -150, 64), (-470, 340, 150, 80, -128, 0), (-880, 290, 220, 100, -100, 96),
    (1812, -30, 170, 88, -98, 92), (1756, 470, 104, 60, -152, 0), (2090, 300, 176, 90, -112, 84), (2290, -120, 150, 80, -124, 0), (2540, 430, 210, 104, -96, 96),
)
BANKS = (
    *(puff for x, y, w, *_ in PEAKS for puff in heaped(x, y, w, BILLOWS)),
    (-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15),
)
LONG = 1.6
PUFFS = ((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34))


def peaks():
    beds = Beds(STONE)
    for k, (x, y, w, d, top, _) in enumerate(PEAKS):
        for n, (grow, up) in enumerate(((1.0, top - 44), (0.62, top))):
            block(f"peak-{k}-{n}", rounded(x - w * grow / 2, y - d * (0.5 + grow / 2), x + w * grow / 2, y - d * (0.5 - grow / 2), 0.5, uneven=0.12, seed=80 + 2 * k + n), up, STONE, beds, CUT, foot=FOOT if n == 0 else up - 80, seed=520 + 2 * k + n)


def masts():
    """A steel mast of four legs that lean together, a ceramic post and a copper
    ball on it."""
    s = Built("masts")
    for x, y, w, d, top, tall in PEAKS:
        if not tall:
            continue
        foot, mid = top - 6, y - d * 0.5
        spread, high = tall * 0.13, top + tall * 0.74
        s.use(steel())
        legs = [(a, b) for a in (-1, 1) for b in (-1, 1)]
        for a, b in legs:
            s.rod([(x + a * spread, mid + b * spread, foot), (x + a * 2, mid + b * 2, high)], 1.5, 6)
        for k in range(1, 5):
            u = k / 5
            r, up = spread + (2 - spread) * u, foot + (high - foot) * u
            s.rod([(x - r, mid + r, up), (x + r, mid + r, up)], 1.0, 5)
            low = spread + (2 - spread) * (k - 1) / 5
            s.rod([(x - low, mid + low, foot + (high - foot) * (k - 1) / 5), (x + r, mid + r, up)], 0.8, 5)
        s.use(ceramic()).round(x, mid, [(2.5, high - 1), (5, high + 1), (3, high + 4), (4.4, high + 6), (2.6, high + 9), (3.8, high + 11), (0, high + 14)], n=16, close=False)
        s.use(copper()).ball(at(x, mid, high + 18), 0.058, n=3)
        s.rod([(x, mid, high + 20), (x, mid, high + tall * 0.34)], 0.9, 6)
    s.done()


def rods():
    """Lightning rods behind the platform's edge: a steel post, its copper held
    off it by ceramic, a wire from ball to ball down to the walk."""
    s = Built("rods")
    for x, side in POSTS:
        s.use(steel()).rod([(x, BEHIND, WALK), (x, BEHIND, 34)], 2.6, 8)
        s.block(x - 7, x + 7, BEHIND - 4, BEHIND + 4, 1, 5, 0.01)
        s.use(ceramic()).round(x, BEHIND, [(2.8, 33), (5.8, 35), (3.4, 38.5), (5.2, 41), (3.0, 44.5), (4.4, 47), (0, 50)], n=18, close=False)
        s.use(copper()).ball(at(x, BEHIND, 54), 0.060, n=3)
        s.rod([(x, BEHIND, 56), (x, BEHIND, 74)], 1.1, 6)
        s.rod([(x + side * 5, BEHIND, 53), (x + side * 9, BEHIND, 44), (x + side * 9, BEHIND, WALK)], 1.1, 6)
    s.done()


def stand():
    peaks()
    masts()
    rods()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.8, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
