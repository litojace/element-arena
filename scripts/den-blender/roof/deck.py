"""Our own roof: the boards, the brick parapet with its railing, the striped
rug, and the string lights between their two poles, as far to the left of the
room's axis as to the right."""
import comickit  # noqa: F401
import kit
import numpy as np
from cords import cord_at
from kinds import LAMP, LITTLE, PAVING, THING
from kit import Shape
from pictures import places
from room import UNIT, WALL, up
from rugs import Mat
from woodwork import SIDE, along_the_wall, plank_floor

from . import palette as P
from .city import there
from .ground import on_deck

_PLACES = places("roof")
CORD, BULBS, RUG = _PLACES["cord"], _PLACES["bulbs"], _PLACES["rug"]
COPING, RAIL = 396.0, 349.0  # the rows of the parapet's top and of the rail
THICK = 0.30
POLE_FOOT = 478.0
BULB_UNDER = 16.0            # the cord


def parapet():
    s = Shape("parapet", 1).use(P.brick())
    top = up(COPING + 12)
    s.box((0, WALL + THICK / 2, top / 2 - 0.05), (2 * SIDE + 1, THICK, top + 0.10), 0)
    kit.stand(s.mesh(), (0, 0, 0), index=PAVING)
    s = Shape("coping", 2).use(P.coping())
    long = 88 * UNIT
    n = round(SIDE / long) + 1
    for i in range(-n, n):  # stones laid end to end, out over the brick
        s.box(((i + 0.5) * long, WALL + THICK / 2, up(COPING) - 0.05), (long - 0.010, THICK + 0.10, 0.10), 0.012)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = Shape("gutter", 3).use(P.dark_steel())
    along_the_wall(s, [(0, 0.0), (0, up(454)), (3, up(455)), (4, 0.0)][::-1])
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def railing():
    s = Shape("railing", 4).use(P.rail())
    y, foot, head = WALL + THICK * 0.90, up(COPING) - 0.01, up(RAIL + 5)
    step = 50 * UNIT
    n = round(SIDE / step)
    for i in range(-n, n + 1):
        x = (i + 0.5) * step
        s.box((x, y, (foot + head) / 2), (0.032, 0.032, head - foot), 0.006)
        s.box((x, y, foot + 0.012), (0.075, 0.075, 0.018), 0.005)
    s.tube([(-SIDE, y, up(376)), (SIDE, y, up(376))], 0.013, 8)
    s.box((0, y, head + 0.02), (2 * SIDE, 0.085, 0.05), 0.016)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def rug():
    """Cream with a red border that shows on both sides, a gold stripe along
    its middle, a fringe at its far and near ends."""
    mat = Mat(RUG)
    s = Shape("rug", 5)
    mat.layer(s.use(P.cloth(P.CREAM, "#e6d8ba", mottle=0.08)), 0.0, 0.001, 0.022, round_=0.03)
    red, ink, gold = P.cloth(P.HOT, "#bd2f41"), P.cloth("#39325e"), P.cloth(P.GOLD, "#d8a038")
    mat.layer(s.use(red), 0.06, 0, 0.0232, hole=0.25, round_=0.03)
    mat.layer(s.use(ink), 0.30, 0, 0.0232, hole=0.335, round_=0.03)
    across_ = lambda material, y, deep: s.use(material).box((0, y, 0.0226), (2 * (mat.half - 0.335), deep, 0.002), 0)
    across_(gold, mat.middle, mat.deep * 0.20)
    for side in (-1, 1):
        across_(ink, mat.middle + side * mat.deep * 0.125, 0.035)
    s.use(P.cloth(P.CREAM, "#e6d8ba"))
    r = np.random.default_rng(3)
    for i in range(170):  # the fringe
        x = (i + 0.5) / 170 * 2 * (mat.half - 0.02) - mat.half + 0.02
        for y, way in ((mat.back, 1), (mat.front, -1)):
            s.tube([(x, y, 0.012), (x + r.uniform(-0.01, 0.01), y + way * 0.06, 0.006), (x + r.uniform(-0.018, 0.018), y + way * 0.11, 0.005)], [0.008, 0.007, 0.004], 5)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)


def string_lights():
    """Their glow round them is the Lobby's own; the light they throw is
    light.py's."""
    away = on_deck("pole", 0, POLE_FOOT).away
    for k, u in enumerate((CORD["x0"], CORD["x1"])):
        s = on_deck("pole", u, POLE_FOOT, k)
        tall = POLE_FOOT - CORD["y"]
        s.use(P.terracotta()).lathe([(15, 0), (19, 24), (21, 24), (21, 30), (18, 30), (17, 27)], 32, close=False)
        s.use(P.soil()).lathe([(17.5, 27), (0.5, 28)], 24, close=False)
        s.use(P.oak()).tube([(0, 0, 10), (0, 0, tall + 5)], 3.6, 14)
        s.use(P.brass()).lathe([(4.3, tall - 5), (4.3, tall + 2)], 16).ball((0, 0, tall + 8), 5, n=3)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = there("string", 0, 0, away)
    s.use(P.cloth("#2c2742")).tube([(u, -4, -cord_at(CORD, u)) for u in np.linspace(CORD["x0"], CORD["x1"], 90)], 1.3, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    tones = ("#ffbe48", "#ff8a74", "#ffe3ae", "#8fdcf0")
    for k in range(BULBS):
        u = CORD["x0"] + (CORD["x1"] - CORD["x0"]) * (k + 0.5) / BULBS
        s = there("bulb", u, cord_at(CORD, u), away, k)
        s.use(P.iron()).lathe([(4, -8), (4.6, 0), (2, 2)], 18, (0, -4, 0))
        s.use(P.plain(tones[min(k, BULBS - 1 - k) % 4], rough=0.2, worn=0, glow=0.75)).ball((0, -4, -BULB_UNDER), 9, (1, 1, 1.1), 4)
        kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def boards():
    plank_floor(P.deck(), P.plain("#4a3546", worn=0))


def build():
    for thing in (boards, parapet, railing, rug, string_lights):
        thing()
