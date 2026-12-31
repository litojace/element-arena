"""The braided oval rug the party stands on, in the Lobby's own ellipse
(lobby-dens/modeled/club.json): a circle on the floor, stretched across until
its ends lie where the ellipse's do."""
import math

import comickit  # noqa: F401
import kit
from kinds import LITTLE
from kit import TAU, Shape
from pictures import places
from room import EYE, FOCAL, HORIZON

from . import palette as P

_oval = places("club")["rug"]
NEAR_ROW, FAR_ROW = _oval["y"] + _oval["ry"], _oval["y"] - _oval["ry"]
_near, _far = (FOCAL * EYE / (row - HORIZON) for row in (NEAR_ROW, FAR_ROW))
MIDDLE, ROUND = (_near + _far) / 2, (_far - _near) / 2
# How far across the eye sees a circle there, against the ellipse's own width.
STRETCH = _oval["rx"] / (FOCAL * ROUND / math.sqrt(MIDDLE ** 2 - ROUND ** 2))
CORD = 0.075  # one braid's width, front and back
# From the rim in: how many braids of each colour.
BANDS = (("#b5573f", 2), ("#d9c49a", 3), ("#cf9446", 3), ("#dccaa2", 6), ("#d3ab68", 2), ("#dfcfab", 99))


def rings():
    r, colours = ROUND - CORD / 2, [c for c, n in BANDS for _ in range(n)]
    while r > CORD:
        yield r, colours.pop(0)
        r -= CORD


def braid(s, r, tone):
    """Strands laid over each other at a slant, round once."""
    n = max(8, round(TAU * r / 0.085))
    s.use(tone)
    for i in range(n):
        for side in (-1, 1):
            a = (i + 0.25 * side) * TAU / n
            q = r + side * CORD * 0.22
            along = math.atan2(math.cos(a), -STRETCH * math.sin(a))
            s.move((STRETCH * q * math.cos(a), MIDDLE + q * math.sin(a), 0.014), (0, 0, along + side * 0.55), (0.062 * STRETCH, 0.021, 0.013))
            s.ball((0, 0, 0), 1, n=1)
    s.move()


def build():
    s = Shape("rug", 4)
    # What shows between the braids, its edge under the rim's own red.
    s.move((0, MIDDLE, 0), (0, 0, 0), (STRETCH, 1, 1))
    s.use(P.cloth("#8f5a43")).lathe([(ROUND - 0.045, 0.001), (ROUND - 0.05, 0.010), (0.01, 0.010)], 96)
    s.move()
    for r, colour in rings():
        braid(s, r, P.cloth(colour, mottle=0.10))
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
