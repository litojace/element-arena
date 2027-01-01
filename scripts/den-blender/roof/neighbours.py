"""The roofs next to ours: a wooden water tower with its ladder and a dish, a
billboard with a bolt, a neon cat on another. The tubes are here unlit; lit,
each is a picture of its own (signs)."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import LAMP, THING
from mathutils import Matrix, Vector
from outlines import frame
from pictures import places
from room import light_sits

from . import palette as P
from .city import block, there, windows

_PLACES = places("roof")
BOARD, CAT, MARQUEE = _PLACES["billboard"], _PLACES["catSign"], _PLACES["marquee"]
AWAY, ROOF = 17.0, 338.0  # how far these roofs are, and the row of their top
BACK = 22.0               # the signs stand so far back from their roof's edge


def roofs():
    r = np.random.default_rng(31)
    s = there("near-roofs", 0, 0, AWAY)
    for x, cols, k in ((264, 11, 2), (946, 9, 1), (1716, 11, 0), (-330, 7, 1)):
        block(s, x, ROOF, cols * 22, k, 90)
        windows(s, x, ROOF + 12, cols, 0.28, r, 408, blinks=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def water_tower():
    s = there("water-tower", 384, ROOF, AWAY, 2)
    s.use(P.dark_steel())
    feet = [(x, y) for y in (16, 74) for x in (-44, 44)]
    for x, y in feet:
        s.tube([(x, y, 0), (x * 0.86, 45 + (y - 45) * 0.86, 60)], 2.6, 8)
    for y in (16, 74):
        for a, b in ((-1, 1), (1, -1)):
            s.tube([(a * 43, y, 8), (b * 39, y, 52)], 1.1, 6)
    s.use(P.dark_oak()).box((0, 45, 62), (108, 92, 6), 1)
    belly = [(45, 65), (48, 82), (49, 112), (47, 146), (45, 160)]
    s.use(P.oak())
    n = 26
    for i in range(n):  # its staves
        a = i * math.tau / n
        edge = [(math.cos(a + d) * q, 45 + math.sin(a + d) * q, z) for q, z in belly for d in (-math.pi / n + 0.008, 0, math.pi / n - 0.008)]
        s.sheet([edge[j:j + 3] for j in range(0, len(edge), 3)])
    s.use(P.dark_oak()).lathe([(44, 65), (44, 159)], 30, (0, 45, 0))
    s.use(P.iron())
    for z, q in ((78, 48.4), (104, 49.6), (130, 49.0), (152, 46.8)):
        s.lathe([(q, z - 1.6), (q + 0.9, z), (q, z + 1.6)], 48, (0, 45, 0), close=False)
    s.use(P.tower(1)).lathe([(54, 157), (55, 160), (28, 184), (4, 206), (0.5, 207)], 40, (0, 45, 0))
    s.use(P.brass()).ball((0, 45, 210), 4.5, n=3)
    s.use(P.steel())
    for x in (16, 27):  # the ladder
        s.tube([(x, -8, 0), (x, -7, 158)], 1.1, 6)
    for z in range(6, 156, 10):
        s.tube([(16, -7.6, z), (27, -7.6, z)], 0.8, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def dish():
    s = there("dish", 492, ROOF, AWAY, 3)
    s.use(P.steel()).lathe([(11, 0), (11, 5), (4, 7), (3, 24)], 20, (0, 20, 0))
    base = s.m.copy()
    s.m = base @ Matrix.Translation(Vector((0, 16, 32))) @ Matrix.Rotation(math.radians(52), 4, "X") @ Matrix.Rotation(math.radians(-24), 4, "Y")
    q = np.linspace(0, 1, 12)
    s.use(P.plain("#e4dff2", worn=0.1)).lathe([(0.3 + 23 * t, 8.5 * t * t) for t in q], 40, close=False)
    s.lathe([(0.3 + 23 * t, 8.5 * t * t + 0.8) for t in q][::-1], 40, close=False)
    s.use(P.steel()).tube([(0, 0, 0), (0, 0, 20)], 0.9, 6)
    s.use(P.plain(P.HOT, worn=0)).ball((0, 0, 21), 2.6, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def scaffold(s, x0, x1, foot):
    """Steel legs under a sign, braced."""
    s.use(P.dark_steel())
    legs = np.linspace(x0 + 14, x1 - 14, 3)
    for x in legs:
        for y in (BACK, BACK + 26):
            s.tube([(x, y, -ROOF), (x, y, -foot)], 2.4, 8)
    for a, b in zip(legs, legs[1:]):
        s.tube([(a, BACK, -ROOF + 3), (b, BACK, -foot - 3)], 1.0, 6).tube([(b, BACK, -ROOF + 3), (a, BACK, -foot - 3)], 1.0, 6)
    s.box(((x0 + x1) / 2, BACK - 5, -foot - 4), (x1 - x0 + 20, 20, 4), 0.8)  # its walk


def board(name, place, away=AWAY):
    """A sign's box, dark inside its steel frame."""
    x0, x1, y0, y1 = place["x0"], place["x1"], place["y0"], place["y1"]
    s = there(name, 0, 0, away, 4)
    scaffold(s, x0, x1, y1)
    wide, tall, at = x1 - x0, y1 - y0, ((x0 + x1) / 2, -(y0 + y1) / 2)
    s.use(P.plain("#211e42", worn=0, rough=0.8)).box((at[0], BACK + 4, at[1]), (wide - 4, 8, tall - 4), 0.5)
    m = s.m.copy()
    s.m = m @ Matrix.Translation(Vector((at[0], BACK, at[1])))
    frame(s, wide, tall, 14, 3.2, P.dark_steel())
    s.m = m
    return s


BOLT = ((110, 18), (70, 74), (104, 74), (90, 120), (140, 56), (106, 56), (120, 18))
CAT_FACE = ((1807, 276), (1805, 238), (1813, 205), (1834, 226), (1858, 226), (1879, 205), (1887, 238), (1885, 276), (1874, 285), (1858, 290),
            (1846, 291), (1834, 290), (1818, 285), (1807, 276))


def _bolt_line():
    """The bolt's outline in the middle of the billboard."""
    x, y = (BOARD["x0"] + BOARD["x1"]) / 2, (BOARD["y0"] + BOARD["y1"]) / 2
    return [(x + (u - 105) * 0.88, -(y + (v - 69) * 0.88)) for u, v in (*BOLT, BOLT[0])]


def _cat_lines():
    """Face, two smiling eyes, a mouth, in the middle of their sign and clear of
    its frame: (colour, points) each."""
    x, y = (CAT["x0"] + CAT["x1"]) / 2, (CAT["y0"] + CAT["y1"]) / 2
    up = lambda points: [(x + (u - 1846) * 0.84, -(y + (v - 248) * 0.84)) for u, v in points]
    arc = lambda x, y, r, way: [(x + r * math.cos(a), y - way * r * 0.8 * math.sin(a)) for a in np.linspace(0.15, math.pi - 0.15, 10)]
    return [("face", up(CAT_FACE)), ("face", up(arc(1830, 258, 7, 1))), ("face", up(arc(1862, 258, 7, 1))),
            ("mouth", up(arc(1841, 268, 5, -1))), ("mouth", up(arc(1851, 268, 5, -1)))]


def _tubes(s, lines, away_from_board=4.0):
    """Glass rods, bent where two of them meet."""
    y = BACK - away_from_board
    for material, line, r in lines:
        s.use(material)
        for (x0, z0), (x1, z1) in zip(line, line[1:]):
            s.tube([(x0, y, z0), (x1, y, z1)], r, 12)
        for x, z in line:
            s.ball((x, y, z), r, n=2)


def lines(lit):
    """The signs' tubes, by the picture that lights them."""
    colour = P.neon if lit else P.tube_off
    gold, blue, pink = (colour(c) for c in (("#ffc83e", "#7fd8ff", "#ff6fae") if lit else ("#6b5a48", "#4a5a7c", "#6b4664")))
    return {"bolt": [(gold, _bolt_line(), 3.0)],
            "neon-cat": [(blue if what == "face" else pink, line, 2.4 if k == 0 else 1.9) for k, (what, line) in enumerate(_cat_lines())]}


def _bulbs(across=7, down=7, in_=7):
    """The billboard's bulbs, in the middle of its frame, clockwise from its
    upper left corner."""
    x0, x1, y0, y1 = BOARD["x0"] + in_, BOARD["x1"] - in_, BOARD["y0"] + in_, BOARD["y1"] - in_
    xs, ys = np.linspace(x0, x1, across), np.linspace(y0, y1, down)
    return [*((x, y0) for x in xs[:-1]), *((x1, y) for y in ys[:-1]), *((x, y1) for x in xs[:0:-1]), *((x0, y) for y in ys[:0:-1])]


def signs():
    for name, place in (("bolt", BOARD), ("neon-cat", CAT)):
        s = board(name + "-board", place)
        _tubes(s, lines(False)[name])
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = there("marquee", 0, 0, AWAY, 5)
    for (x, y), (u, row) in zip(_bulbs(), MARQUEE, strict=True):  # the Lobby lights them by turns
        light_sits(s, (x, BACK - 4.6, -y), {"x": u, "y": row}, "marquee", 0.6)
        s.use(P.plain("#c9a45c", worn=0, rough=0.3)).ball((x, BACK - 4.6, -y), 3.9, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lit_sign(name):
    """One sign's tubes with the current on."""
    s = there(name + "-lit", 0, 0, AWAY, 6)
    _tubes(s, lines(True)[name], 4.3)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def build():
    for thing in (roofs, water_tower, dish, signs):
        thing()
