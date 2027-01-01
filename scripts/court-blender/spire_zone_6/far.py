"""What stands out of the ash round the sixth zone's tower: black crags, paper
lanterns strung between posts on them, and far off a cone with a thin line of
fire down its side."""
import courtkit  # noqa: F401
import kit
import numpy as np
from built import Built, at
from fogsea import lay
from rock import Beds, Cut, Stone, block, rounded

from spire.banks import BILLOWS, FOOT, LEVEL, heaped

from .looks import bronze, iron, paper
from .palette import P

STONE = Stone(tones=("#4a4144", "#5b5154", "#393134", "#524648"), top="#6f6262", dust="#3c3232", crack=P.crack, bed=0.34, seed=29)
CUT = Cut(profile=((0, -0.12), (0.5, 0.0), (1, 0.14)), lumps=0.14, cracks=0.14, apart=0.7, chips=0.02, round=0.03, fine=0.030, broken=0.10, lip=0.6, facets=0.7, slope=0.12, split=0.8)
# Crags: x, y of the foot, how wide and deep (px), how high the top stands (drawn
# px), and how many lanterns hang between the two posts on it. Behind the platform,
# where the fight's title lies, there is only cloud.
CRAGS = (
    (-340, 10, 236, 96, -128, 5), (-122, -190, 84, 54, -170, 0), (-160, 430, 128, 70, -160, 3), (-480, 330, 130, 76, -150, 0), (-900, 300, 220, 100, -120, 5),
    (1822, -40, 210, 92, -126, 5), (1752, 462, 100, 60, -150, 0), (2096, 290, 190, 90, -140, 4), (2300, -110, 150, 80, -120, 0), (2560, 420, 230, 110, -116, 5),
)
CONES = (-760, -60, 420, 190, -40), (2420, 40, 380, 170, -60)      # x, y, wide, deep, the lip's height
BANKS = (
    *(puff for x, y, w, *_ in CRAGS for puff in heaped(x, y, w, BILLOWS)), *(puff for x, y, w, *_ in CONES for puff in heaped(x, y, w, BILLOWS)),
    (-60, 980, 260, 70, 1.15), (420, 1010, 330, 60, 0.9), (1150, 1015, 380, 60, 1.0), (1700, 985, 260, 70, 1.15),
)
LONG = 1.6
PUFFS = ((3.0, 90, 0.95), (1.8, 200, 0.66), (1.0, 420, 0.34))


def crags():
    beds = Beds(STONE)
    for k, (x, y, w, d, top, _) in enumerate(CRAGS):
        block(f"crag-{k}", rounded(x - w / 2, y - d, x + w / 2, y, 0.5, uneven=0.12, seed=k + 50), top, STONE, beds, CUT, foot=FOOT, seed=460 + k)


def strings():
    """Two posts on a crag, a cord that sags between them, lanterns on it."""
    s = Built("strings")
    for x, y, w, d, top, many in CRAGS:
        if not many:
            continue
        half, front, high = w * 0.33, y - d * 0.45, top + 62
        for side in (-1, 1):
            a = x + side * half
            s.use(iron()).rod([(a, front, top - 8), (a, front, high)], 2.6, 10)
            s.use(bronze()).ball(at(a, front, high + 1), 0.040, n=2)
            s.rod([(a, front, high - 5), (a - side * 7, front, high - 5)], 1.5, 6)
        sag = lambda u: high - 5 - 15 * (1 - (2 * u - 1) ** 2)
        line = [(x - half + 7 + (2 * half - 14) * u, front, sag(u)) for u in np.linspace(0, 1, 17)]
        s.use(iron()).rod(line, 0.8, 5)
        for k in range(many):
            u = (k + 0.5) / many
            a, up, r = x - half + 7 + (2 * half - 14) * u, sag(u), min(8.5, half / many * 0.72)
            s.use(iron()).rod([(a, front, up), (a, front, up - 4)], 0.6, 5)
            s.use(bronze()).round(a, front, [(0, up - 3.4), (r * 0.5, up - 4), (r * 0.5, up - 5.4), (0, up - 5.4)], n=14)
            s.use(paper(1.0)).round(a, front, [(r * 0.45, up - 5.2), (r * 0.9, up - 5 - r * 0.45), (r, up - 5 - r * 0.9), (r * 0.9, up - 5 - r * 1.35), (r * 0.45, up - 5 - r * 1.8)], n=20, smooth=True)
            s.use(bronze()).round(a, front, [(0, up - 5 - r * 1.75), (r * 0.5, up - 5 - r * 1.75), (r * 0.5, up - 6.6 - r * 1.75), (0, up - 6.6 - r * 1.75)], n=14)
    s.done()


def cones():
    """Far black cones; the fire in them is a thin line, still."""
    beds = Beds(STONE)
    for k, (x, y, w, d, top) in enumerate(CONES):
        for n, (grow, up) in enumerate(((1.0, top - 110), (0.66, top - 50), (0.36, top))):
            block(f"cone-{k}-{n}", rounded(x - w * grow / 2, y - d * (0.5 + grow / 2), x + w * grow / 2, y - d * (0.5 - grow / 2), 0.5, uneven=0.10, seed=70 + 3 * k + n), up, STONE, beds, CUT, foot=FOOT if n == 0 else up - 90, seed=490 + 3 * k + n)
        s = Built(f"fire-{k}")
        s.use(kit.hue("#ff7a2c", second="#ffd07a", rough=0.6, glow=1.0, mottle=0.2, worn=0, vary=0))
        way = (-1, 1)[k % 2]
        s.rod([(x + way * 4, y - d * 0.34, top + 1), (x + way * 12, y - d * 0.30, top - 24), (x + way * 9, y - d * 0.20, top - 50), (x + way * 26, y - d * 0.14, top - 82), (x + way * 20, y - d * 0.02, top - 112)], 2.6, 8)
        s.done()


def stand():
    crags()
    strings()
    cones()
    lay((-1000, 2600, -470, 1240), LEVEL, BANKS, long=LONG, across=800, much=0.8, puffs=PUFFS, calm=0.30, most=1.0, low=-0.36, cells=(8, 11))
