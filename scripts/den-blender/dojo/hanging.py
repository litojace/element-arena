"""What moves: the red lanterns on their hooks, the wind chime in the open
screen, the cherry petals. Each is a picture of its own; the hooks stay with
the wall."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import THING
from kit import TAU
from outlines import rect
from pictures import places
from room import on_wall

from . import palette as P

_PLACES = places("dojo")
LANTERNS = _PLACES["lanterns"]
_AT = _PLACES["pictures"]
SHOWN = _AT["lantern"]["x"] + _AT["lantern"]["w"] / 2 - 4  # the one whose picture is taken
CHIME = _AT["chime"]["x"] + _AT["chime"]["w"] / 2 - 2
TOP = 140.0  # the lintel's underside
OUT = 24.0


def hooks():
    s = on_wall("hooks", 0, TOP, 1, out=OUT).use(P.brass())
    for u in LANTERNS:
        s.box((u, 0, -1.5), (13, 9, 4), 1)
    s.box((CHIME, 0, -1), (7, 6, 3), 0.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lantern():
    s = on_wall("lantern", SHOWN, TOP, 2, out=OUT)
    s.use(P.iron()).tube([(0, 0, -2), (0, 0, -40)], 1.5, 8)
    s.tube([(6 * math.sin(a), 0, -39 - 5 * math.cos(a) + 5) for a in np.linspace(-2.6, 2.6, 14)], 1.2, 6)
    s.use(P.lacquer()).lathe([(20, -50), (23, -49), (23, -40), (20, -39), (4, -38)], 40)
    s.lathe([(4, -153), (18, -152), (20, -151), (20, -142), (17, -141)], 40)
    s.use(P.brass()).lathe([(23.6, -46), (23.6, -43)], 40, close=False)
    n, ribs, rows = 72, 11, 78
    grid = []
    for j in range(rows + 1):  # paper over bamboo hoops, a little sunk between
        t = j / rows
        z = -143 + 94 * t
        q = 19 + 28.5 * math.sin(math.pi * (0.03 + 0.94 * t)) ** 0.62 - 1.5 * abs(math.sin(math.pi * ribs * t)) ** 0.7
        grid.append([(q * math.cos(a), q * math.sin(a), z) for a in np.linspace(0, TAU, n + 1)])
    s.use(kit.hue("#da3443", second="#c62a3a", rough=0.75, glow=0.10, mottle=0.06, grain=30, bump=0.08, worn=0, vary=0)).sheet(grid)
    s.use(P.cloth("#e0a63c", "#c48c2e"))
    s.tube([(0, 0, -152), (0, 0, -163)], 1.6, 8)
    s.ball((0, 0, -164), 4.2, n=3)
    s.lathe([(6.8, -196), (6.0, -185), (3.6, -170), (2.6, -166)], 20)
    s.use(P.cloth("#c48c2e")).lathe([(4.6, -172), (4.6, -169)], 20, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def chime():
    """A glass bell; its paper tail catches the air."""
    s = on_wall("chime", CHIME, TOP, 3, out=OUT)
    s.use(P.cloth("#8a5a44")).tube([(0, 0, -2), (0, 0, -26)], 0.9, 6)
    s.use(P.plain("#bfe6ea", second="#a5d8df", rough=0.08, worn=0)).lathe([(13, -48), (15.5, -41), (14.5, -33), (9, -27), (2, -25)], 36, close=False)
    s.use(P.plain("#e4647a", worn=0))
    for a in (-2.2, -1.5, -0.8):  # goldfish red dots round it
        s.ball((14.6 * math.cos(a), 14.6 * math.sin(a), -39), 2.6, (1, 0.7, 0.8), 2)
    s.use(P.brass()).lathe([(13.4, -49), (13.4, -47)], 36, close=False)
    s.use(P.cloth("#8a5a44")).tube([(0, 0, -30), (0, 0, -66)], 0.7, 6)
    s.use(P.brass()).ball((0, 0, -51), 2.4, n=2)
    s.use(P.plain(P.PAPER, worn=0)).slab(rect(15, 34, 0, -82), -0.5, 0.5)
    s.use(P.plain(P.GOLD, worn=0))
    for z in (-73, -78, -91):
        s.slab(rect(9, 1.8, 0, z), -0.9, 0.6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def petal(name):
    """One petal, notched at its tip, cupped (owner, 8 Dec: one like a real
    one, everywhere in the hall)."""
    box = _AT[name]
    s = on_wall(name, box["x"] + box["w"] / 2, box["y"] + box["h"] / 2, 4, out=30)
    light, deep = (("#fbdde6", "#f4bccd") if name == "petal-pale" else ("#f7bacb", "#ec92ae"))
    rows = []
    for t in np.linspace(0, 1, 26):  # from its foot up
        half = 6.6 * math.sin(math.pi * min(1, 0.03 + 0.80 * t ** 0.86)) ** 0.85 * (1 if t < 0.9 else 1 - 3.2 * (t - 0.9) ** 1.2)
        rows.append([(half * v, -2.2 * (1 - v * v) + 1.4 * t, -8.4 + 16.6 * t - (3.0 * max(0, 1 - abs(v) * 3.2) * max(0, (t - 0.75) / 0.25) ** 2)) for v in np.linspace(-1, 1, 25)])
    s.use(P.cloth(light, deep, mottle=0.10, grain=5)).sheet(rows, both=True)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
