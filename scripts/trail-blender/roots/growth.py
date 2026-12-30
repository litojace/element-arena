"""Every root of the finale (hall-roots.ts, near-edge.ts): where it runs in the
picture, how far off, how thick, and whose note it carries once First Tussle
is won."""
from dataclasses import dataclass

import lamps

from . import palette as P
from .wood import Root, seen


@dataclass(frozen=True)
class Grown:
    """From its roof end to its floor end: (x, row) points, how far away both
    ends are, half its thickness at both."""
    points: tuple
    y0: float
    y1: float
    r0: float
    r1: float
    seed: int
    notes: tuple = ()
    foot: bool = False     # it splays over the floor
    swell: float = 0.0
    tone: int = 0
    start: float = 0.0     # how far down its light begins


def column(x0, x1, foot, thick, seed, notes=()):
    """One straight down by the hall's far wall."""
    bow = 20 if seed % 2 else -20
    y = (600 - foot) / 37.46
    return Grown(((x0, -30), (x0 + bow, foot * 0.35), (x1 + bow * 0.5, foot * 0.7), (x1, foot)), y - 0.1, y, thick / 200, thick / 200, seed, notes, True, 0.5, seed % 3)


COLUMNS = (column(2006, 1984, 402, 28, 1601), column(2446, 2430, 402, 44, 1603, (2,)), column(2480, 2480, 396, 22, 1604), column(2816, 2826, 398, 48, 1605, (3,)), column(2860, 2870, 392, 24, 1606),
           column(3690, 3702, 408, 54, 1607), column(3742, 3738, 402, 26, 1608), column(4068, 4076, 424, 60, 1609), column(4236, 4222, 430, 36, 1610))
# Out of the hole's roof, through the hall and onto the paved floor's far rim,
# a thinner one leaving it.
LONG = (
    Grown(((1846, 90), (1880, 176), (1928, 226), (1986, 262), (2036, 308), (2058, 364), (2066, 420), (2078, 458), (2108, 486)), 4.1, 3.08, 0.36, 0.06, 501, (1,), start=0.08),
    Grown(((2046, 328), (2020, 384), (1984, 424), (1922, 464)), 3.62, 3.62, 0.16, 0.04, 502, (0,)),
)
# Thick as doors, on both sides of the hole.
TRUNKS = (
    Grown(((1322, 262), (1334, 320), (1350, 384), (1345, 446)), 4.0, 3.05, 0.27, 0.32, 811, (), True, 0.45, 1),
    Grown(((1842, 170), (1806, 290), (1756, 390), (1761, 482)), 4.1, 2.95, 0.36, 0.42, 812, (6,), True, 0.4, 2, 0.1),
)
S = 3015
# What grips the Spire: down its sides, knit under its blunt end, on the floor.
GRIPS = (
    Grown(((S - 22, 300), (S + 2, 330), (S - 14, 362), (S - 6, 398), (S - 26, 436)), 5.0, 4.4, 0.10, 0.13, 823, (7,), True),
    Grown(((S - 296, -40), (S - 226, -2), (S - 172, 44), (S - 142, 110), (S - 102, 190), (S - 76, 256), (S - 28, 306), (S + 26, 340), (S + 50, 380), (S + 92, 424)), 3.7, 4.55, 0.18, 0.14, 821, (7,), True, 0.3),
    Grown(((S + 286, -40), (S + 214, 6), (S + 160, 72), (S + 126, 148), (S + 96, 214), (S + 70, 270), (S + 20, 310), (S - 38, 338), (S - 76, 376), (S - 138, 426)), 3.5, 4.40, 0.16, 0.13, 822, (7,), True, 0.3),
)


def _arching(x0, x1, top, thick, seed, notes=(), y=-3.7):
    """One that comes up out of the ground at our feet and goes back in."""
    mid, low = (x0 + x1) / 2, 830
    return Grown(((x0, low), (x0 + (mid - x0) * 0.42, top + (low - top) * 0.36), (mid, top), (x1 + (mid - x1) * 0.42, top + (low - top) * 0.44), (x1, low)), y, y, thick / 200, thick * 0.7 / 200, seed, notes)


NEAR = (_arching(1654, 1886, 726, 38, 1701, (6,)), _arching(2209, 2380, 758, 22, 1702, (5,)), _arching(2531, 2642, 758, 22, 1708, (4,)), _arching(2703, 2934, 722, 44, 1703, y=-3.9), _arching(2763, 3025, 748, 24, 1704, y=-4.1),
        _arching(3186, 3378, 728, 36, 1705), _arching(3529, 3831, 700, 56, 1706, y=-3.8), _arching(3771, 4174, 722, 44, 1707, y=-4.0))


def tone(note):
    return (*P.NOTES, P.EIGHTH)[note]


def grow(ground, awake):
    """All of them, and their notes' light once the hall is awake."""
    for g in (*COLUMNS, *LONG, *TRUNKS, *GRIPS, *NEAR):
        root = Root(seen(g.points, g.y0, g.y1), g.r0, g.r1, g.seed, swell=g.swell, ground=ground if g.foot else None, tone=g.tone)
        if not (awake and g.notes):
            continue
        colour = tone(g.notes[0])
        root.shine(colour, g.seed, start=g.start, many=3 if g.r0 > 0.12 and g not in NEAR else 2, wide=0.016 + 0.05 * g.r0)
        for x, y, z in root.path[8::20]:
            lamps.light((x, y - g.r0 - 0.65, z), 7 + 26 * g.r0, colour, 0.2)
