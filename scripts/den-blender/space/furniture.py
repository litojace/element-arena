"""What stands on the deck, past the pad's ends and by the wall: a cargo case
with a toolbox and a wrench, a swivel chair, the hologram's projector, and a
plush alien with one big eye."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import LAMP, THING
from kit import Shape
from mathutils import Matrix
from outlines import star
from pictures import places
from room import FOCAL, floor

from . import palette as P
from .shapes import arc, hazard, pillow

HOLO = places("space")["holo"]


def on_deck(name, u, row, seed=1, scale=1.0, turn=0.0):
    """A thing under construction on the deck at (u, row), in drawing units."""
    x, away = floor(u, row)
    return Shape(name, seed).move((x, away, 0), (0, 0, turn), away / FOCAL * scale)


def cargo():
    s = on_deck("cargo", -258, 498, 1, 0.78)
    s.use(P.hull(0)).box((0, 42, 48), (212, 84, 92), 4)
    s.use(P.dark_steel())
    for z in (5, 91):
        s.box((0, 42, z), (220, 92, 10), 2)
    for x in (-106, 106):
        s.box((x, 42, 48), (12, 92, 92), 2)
    s.use(P.hull(1))
    for x in (-52, 52):
        s.box((x, -1.5, 48), (78, 6, 62), 2.5)
    gold, black = P.plain(P.GOLD, worn=0.2), P.plain("#2b2c48", worn=0.1)
    hazard(s, -94, 94, 82, 89, -5.5, -4, gold, black, 9)
    s.use(P.steel()).box((0, -5, 52), (34, 5, 26), 2)
    s.use(P.plain(P.GOLD, worn=0.1)).slab(star(10, 0, 52), -9, -7)
    s.use(P.steel())
    for x in (-52, 52):
        s.tube([(x - 15, -4, 52), (x - 15, -11, 50), (x + 15, -11, 50), (x + 15, -4, 52)], 2.4, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    _toolbox()
    _wrench()


def _toolbox():
    s = on_deck("toolbox", -258, 498, 2, 0.78)
    x, y = -42, 36
    s.use(P.plain(P.HOT, second="#c12f40", worn=0.3)).box((x, y, 113), (92, 40, 34), 3)
    s.use(P.plain("#e85565", worn=0.3)).box((x, y, 134), (98, 46, 9), 3)
    s.use(P.steel())
    s.tube([(x - 24, y, 138), (x - 24, y, 150), (x - 18, y, 154), (x + 18, y, 154), (x + 24, y, 150), (x + 24, y, 138)], 3, 12)
    for q in (-26, 26):
        s.box((x + q, y - 23, 126), (12, 5, 14), 1.2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _wrench():
    """Lying on the case, its jaw open."""
    s = on_deck("wrench", -258, 498, 3, 0.78)
    s.m = s.m @ Matrix.Translation((56, 22, 98.5)) @ Matrix.Rotation(0.22, 4, "Z")
    s.use(P.steel()).box((0, 0, 0), (56, 9, 5), 1.6)
    flat = lambda r, a0, a1, x: [(x + r * math.cos(a), r * math.sin(a)) for a in np.linspace(a0, a1, 20)]
    ring = flat(15, 0.6, math.tau - 0.6, 34) + flat(7, math.tau - 0.9, 0.9, 36)
    n = len(ring)
    s.add([(x, y, z) for z in (-3, 3) for x, y in ring], [(k, k + 1, n + k + 1, n + k) for k in range(n - 1)] + [(n - 1, 0, n, 2 * n - 1)])
    half = n // 2
    s.add([(x, y, 3) for x, y in ring], [(k, k + 1, n - 2 - k, n - 1 - k) for k in range(half - 1)])
    s.tube([(-30 + 9 * math.cos(a), 9 * math.sin(a), 0) for a in np.linspace(0, math.tau, 25)], 3, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def chair():
    """Turned a little to the console."""
    s = on_deck("chair", -72, 498, 4, 0.92, 0.45)
    s.use(P.dark_steel())
    for k in range(5):
        a = k * math.tau / 5 - 0.3
        s.tube([(0, 0, 12), (40 * math.cos(a), 40 * math.sin(a), 8)], [5, 3], 10)
        s.ball((42 * math.cos(a), 42 * math.sin(a), 5), 5, n=3)
    s.use(P.steel()).tube([(0, 0, 10), (0, 0, 52)], 5, 16)
    s.use(P.dark_steel()).tube([(0, 0, 10), (0, 0, 32)], 7.5, 16)
    s.use(P.hull(0))
    pillow(s, (0, 0, 58), (44, 40, 9), 0.5, 40)
    s.use(P.enamel())
    pillow(s, (0, -2, 64), (37, 34, 8), 0.5, 40)
    s.use(P.hull(0))
    pillow(s, (0, 36, 118), (42, 9, 52), 0.5, 44)
    s.use(P.enamel())
    pillow(s, (0, 29, 116), (35, 8, 44), 0.5, 44)
    s.use(P.plain(P.GOLD, worn=0.1))
    pillow(s, (0, 24.5, 117), (9, 5, 43), 0.5, 28)
    pillow(s, (0, 27, 152), (24, 9, 11), 0.55, 32)
    s.use(P.steel())
    for side in (-1, 1):
        s.tube([(side * 42, 4, 58), (side * 50, 4, 64), (side * 50, 4, 82)], 3, 10)
        s.use(P.dark_steel())
        pillow(s, (side * 50, -2, 86), (7, 25, 5), 0.5, 28)
        s.use(P.steel())
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def projector():
    """The hologram that stands over it is the Lobby's own."""
    s = on_deck("projector", HOLO["x"], HOLO["y"], 5, 0.82)
    s.use(P.dark_steel()).lathe([(80, 0), (82, 4), (80, 10), (70, 14)], 72)
    s.use(P.steel()).lathe([(72, 12), (72, 17), (68, 20), (54, 20), (52, 17)], 72)
    s.use(P.black_glass("#2b2f55")).lathe([(53, 17.5), (0.2, 17.5)], 72, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_deck("projector-light", HOLO["x"], HOLO["y"], 6, 0.82)
    s.use(P.shining("#ffd678", 1.1)).lathe([(40, 18.2), (46, 18.2)], 72, close=False).lathe([(14, 18.2), (0.2, 18.4)], 40, close=False)
    for k in range(18):
        a = k * math.tau / 18
        s.ball((76 * math.cos(a), 76 * math.sin(a), 12), 2.8, n=2)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def plush():
    s = on_deck("plush", 1806, 498, 7, 1.0)
    green = P.cloth("#8fd27a", "#77bd66", bump=0.3)
    s.use(green)
    pillow(s, (0, 8, 24), (25, 20, 25), 0.85, 48)
    for side in (-1, 1):
        s.ball((side * 12, -8, 4), 1, (9, 12, 5.5), 3)
        s.ball((side * 23, -4, 19), 1, (6, 6, 10), 3)
    s.use(P.cloth("#cdeebd")).ball((0, -9.5, 15), 1, (13, 4, 11), 4)
    s.use(P.plain("#fffaf0", worn=0, rough=0.3)).ball((0, -9.6, 33), 1, (10.5, 4, 10.5), 4)
    s.use(P.plain("#2a2340", worn=0, rough=0.2)).ball((0.6, -12.8, 33), 1, (5.2, 1.8, 5.2), 3)
    s.use(P.shining("#ffffff", 1.0)).ball((2.6, -14.4, 35), 1.5, n=2)
    s.use(P.plain("#2a2340", worn=0)).tube(arc(0, 20.5, 4.4, math.pi + 0.3, math.tau - 0.3, -13.6), 0.8, 6)
    s.use(P.cloth(P.PINK))
    for side in (-1, 1):
        s.ball((side * 14, -8.8, 22.5), 1, (3.4, 1.6, 2.4), 3)
    s.use(green).tube([(0, 8, 47), (3, 8, 57), (9, 7, 63)], [2.4, 2, 1.8], 10)
    s.use(P.cloth(P.HOT)).ball((10.5, 7, 65.5), 5, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (cargo, chair, projector, plush):
        thing()
