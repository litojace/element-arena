"""On the planks: the jars' shelf under the owl's branch, the crayon drawing,
the treasure map, the rope ladder, pegs with the backpack and the binoculars,
the ivy, the string lights and the pot that hangs from the beam."""
import math

import comickit  # noqa: F401
import cords
import kit
import numpy as np
import shelves
from foliage import leaf_to_us
from kinds import THING
from kit import TAU
from outlines import disc, heart
from pictures import places
from room import on_wall

from . import palette as P

_PLACES = places("tree")  # the drawing lights them where they are
SHELF = (_PLACES["shelf"]["x0"], _PLACES["shelf"]["x1"], _PLACES["shelf"]["y"])
JARS = _PLACES["shelf"]["jars"]
DRAWING = (_PLACES["drawing"]["x"], _PLACES["drawing"]["y"])  # on the room's axis, close under the lights
MAP = (-272.0, 238.0)
LADDER = (166.0, 248.0)
PEGS = (1572.0, 1636.0, 268.0)
IVY = 22.0
LIGHTS, BULBS = _PLACES["lights"]["cords"], _PLACES["lights"]["bulbs"]
HANGING_POT = (1843.0, 224.0)


def shelf():
    x0, x1, row = SHELF
    shelves.shelf(x0, x1, row, P.beam(), P.dark())
    for k, u in enumerate(JARS):
        jar(u, row, k)
    toadstool(x0 + 172, row)
    s = on_wall("blocks", x1 - 20, row, out=17)
    s.use(P.plain("#5f8fae")).box((0, 0, 10), (22, 26, 20), 1.5)
    s.use(P.plain(P.GOLD)).box((1, 0, 28), (19, 24, 16), 1.5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def jar(u, row, k):
    """Clear glass, moss and a twig in it; its fireflies are the Lobby's own
    lights."""
    s = on_wall(f"jar{k}", u, row, k, out=17)
    s.use(P.moss()).ball((0, 0, 3), 15, (1, 1, 0.30), 3, 0.08)
    s.use(P.bark()).tube([(-9, 2, 4), (-2, 0, 20), (7, -2, 33)], 1.4, 8)
    for z, x, way in ((16, -3, 2.6), (25, 2, 0.5)):
        leaf_to_us(s.use(P.leaf(k)), (x, 0, z), way, 11)
    s.use(P.clear_glass()).lathe([(18, 0.5), (20, 4), (20, 44), (15, 50), (15, 54)], 36, close=False)
    s.use(P.dark()).lathe([(17.5, 53), (17.5, 63), (15, 65)], 32)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def toadstool(u, row):
    s = on_wall("toadstool", u, row, out=17)
    s.use(P.plain(P.PAPER, worn=0)).lathe([(8, 0), (6, 8), (7, 20)], 24)
    s.use(P.plain(P.HOT, rough=0.5)).lathe([(5, 17), (23, 16), (22, 24), (14, 35), (0.5, 40)], 36)
    s.use(P.plain(P.PAPER, worn=0))
    for a, z, q in ((-1.9, 28, 18.5), (-1.2, 32, 15.5), (-0.7, 25, 20.5), (-2.6, 24, 21)):
        s.ball((q * math.cos(a), q * math.sin(a), z), 3.2, (1, 1, 0.7), 2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _sheet_of_paper(s, w, h, curl=2.0):
    grid = [[(x, -1.2 - curl * (2 * abs(x) / w) ** 3 * (2 * abs(z) / h) ** 2, z) for x in np.linspace(-w / 2, w / 2, 13)] for z in np.linspace(-h / 2, h / 2, 9)]
    return s.sheet(grid, both=True)


def drawing():
    """The treehouse in crayon, taped up."""
    s = on_wall("drawing", *DRAWING)
    w, h = 84, 64
    _sheet_of_paper(s.use(P.plain(P.PAPER, worn=0)), w, h)
    line = lambda colour, pts, r=1.3: s.use(P.plain(colour, worn=0)).tube([(x, -2.4, z) for x, z in pts], r, 6)
    line("#8b5e3c", [(-13, -24), (-12, -6), (-13, 6)], 2.4)
    s.use(P.plain("#7cbf6c", worn=0)).slab([(x * 1.2 - 12, z * 0.85 + 12) for x, z in disc(15, n=22)], -2.6, -1.4)
    line(P.GOLD, [(-22, -6), (-3, -6), (-3, 6), (-22, 6), (-22, -6)])
    line(P.HOT, [(-26, 5), (-12, 14), (1, 5)])
    s.use(P.plain(P.GOLD, worn=0)).slab(disc(6.5, 26, 17, 20), -2.8, -1.4)
    s.use(P.plain(P.HOT, worn=0)).slab(heart(6, 25, -9), -2.8, -1.4)
    line("#5fae5a", [(-36, -25), (-12, -23), (12, -25), (36, -23)])
    s.use(P.plain("#efdf9c", worn=0))
    for side in (-1, 1):
        s.box((side * (w / 2 - 4), -3.4, h / 2 - 2), (22, 0.8, 9), 0.2, (0, side * 0.42, 0))
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def treasure_map():
    s = on_wall("map", *MAP)
    w, h = 172, 126
    s.move((s.m.translation), (0, 0.10, 0), s.m.to_scale()[0])
    _sheet_of_paper(s.use(P.plain("#eadcb6", second="#dcc997", worn=0)), w, h, 5)
    line = lambda colour, pts, r: s.use(P.plain(colour, worn=0)).tube([(x, -2.6, z) for x, z in pts], r, 6)
    line("#5fae5a", [(-66 + 11 * k, 30 + 9 * math.sin(k * 0.9)) for k in range(10)], 1.7)
    line("#5fae5a", [(-66 + 9 * k, -30 + 3 * math.sin(k)) for k in range(7)], 1.7)
    line("#4f9fc4", [(22 + 6 * k, -14 + 3 * math.sin(k * 1.4)) for k in range(7)], 1.7)
    for t in np.linspace(0, 0.94, 11):  # the way, in dashes
        p = lambda q: (-58 + 106 * q, -44 + 62 * q ** 1.4 + 9 * math.sin(q * 7))
        line(P.HOT, [p(t), p(t + 0.045)], 1.5)
    line(P.HOT, [(44, 22), (60, 40)], 2.4)
    line(P.HOT, [(60, 22), (44, 40)], 2.4)
    s.use(P.plain(P.GOLD, worn=0)).slab(disc(6, -62, -46, 18), -3.4, -1)
    s.use(P.plain(P.HOT, rough=0.35))
    for side in (-1, 1):
        s.ball((side * (w / 2 - 6), -6, h / 2 - 6), 5, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ladder():
    x0, x1 = LADDER
    mid = (x0 + x1) / 2
    s = on_wall("ladder", mid, 0, out=9)
    s.use(P.rope())
    for u in (x0, x1):
        s.tube([(u - mid + 1.6 * math.sin(k * 1.3), 0, -112 - k * 16.2) for k in range(23)], 2.7, 10)
        s.tube([(u - mid + 16 * t * (1 if u > mid else -1), -3 * t, -469 - 3 * t) for t in np.linspace(0, 1, 6)], 2.7, 8)
    for k in range(7):
        z = -(156 + 46 * k)
        s.use(P.upright(2)).tube([(-51, 0, z), (51, 0, z)], 5.6, 14)
        s.use(P.rope())
        for u in (x0, x1):
            for dz in (-1, 1):
                s.tube([(u - mid - 7, -5.4, z + 6 * dz), (u - mid, -7, z), (u - mid + 7, -5.4, z - 6 * dz)], 1.6, 6)
    s.use(P.iron())
    for u in (x0, x1):
        s.tube([(u - mid + 6 * math.cos(a), 0, -114 + 6 * math.sin(a)) for a in np.linspace(0, TAU, 20)], 1.7, 8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pegs():
    x0, x1, row = PEGS
    for u in (x0, x1):
        s = on_wall("peg", u, row).use(P.dark())
        s.tube([(0, 0, 0), (0, -15, 3)], 4.2, 12)
        s.ball((0, -16, 3), 6, n=3)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("binoculars", x0, row, out=11)
    s.use(P.iron())
    for side in (-1, 1):
        s.tube([(side * 4, 0, 1), (side * 14.5, 0, -42)], 0.9, 6)
        s.lathe([(9.5, 3), (11.5, 0), (11.5, 14), (8.0, 22), (7.4, 38), (9, 39), (9, 43), (3, 43)], 28, at=(side * 14.5, 0, -84), close=False)
    s.box((0, 0, -60), (16, 7, 7), 1.5)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("backpack", x1, row, out=17)
    s.use(P.cloth("#dca63f", "#c98f33"))
    s.tube([(9 * math.cos(a), 5, -10 + 14 * math.sin(a)) for a in np.linspace(0, math.pi, 14)], 2.0, 8)
    s.ball((0, 2, -52), 1, (30, 15, 40), 5)
    s.ball((0, -9, -66), 1, (20, 9, 17), 4)
    s.use(P.cloth("#c98f33"))
    s.ball((0, -1, -33), 1, (28, 15.5, 20), 5)
    s.use(P.dark()).box((0, -16.5, -45), (7, 3, 20), 1)
    s.use(P.brass()).box((0, -18.5, -50), (11, 2.4, 8), 1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def ivy():
    """Down the far left, from over the beam."""
    s = on_wall("ivy", IVY, 0, 12, out=8)
    stem = [(10 * math.sin(k * 0.55), -2 * math.sin(k), -84 - 13 * k) for k in range(24)]
    s.use(P.plain("#5d8a45", worn=0)).tube(stem, 2.2, 7)
    for i, k in enumerate((4, 7, 9, 12, 14, 17, 20, 22)):
        side = 1 if i % 2 else -1
        leaf_to_us(s.use(P.leaf(i)), stem[k], 0.15 if side > 0 else math.pi - 0.15, 40 - i)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def hanging_pot():
    u, row = HANGING_POT
    s = on_wall("hanging-pot", u, row, 13, out=26)
    s.use(P.rope())
    for a in (0.5, 2.6, 4.7):
        s.tube([(33 * math.cos(a), 20 * math.sin(a), 32), (0, 0, 112)], 1.2, 6)
    s.use(P.plain("#cc7d52", second="#b8683f", mottle=0.12)).lathe([(22, 0), (32, 33), (36, 34), (36, 43), (30, 43), (28, 36)], 40, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def vines():
    """What grows over the pot's rim. It stirs: a picture of its own."""
    s = on_wall("vines", *HANGING_POT, 14, out=26)
    for k, (way, long) in enumerate(((2.8, 5), (0.35, 5), (1.7, 3))):
        c, n = math.cos(way), math.sin(way)
        # Up out of the pot, over its rim and down before it.
        over = lambda t: min(1.0, t * 2)
        vine = [(c * (20 + 16 * over(t)), -n * 10 - 6 - 22 * over(t), 44 + 8 * math.sin(math.pi * over(t)) - 26 * long * max(0, t - 0.35)) for t in np.linspace(0, 1, 14)]
        s.use(P.plain("#5d8a45", worn=0)).tube(vine, 1.5, 6)
        for i, j in enumerate((3, 6, 9, 11, 13)):
            leaf_to_us(s.use(P.leaf(i + k)), vine[j], -0.2 if (i + k) % 2 else math.pi + 0.2, 28)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def string_lights():
    """Their glow is the Lobby's own."""
    tones = (P.GOLD, "#e98a78", "#f6ecd4", "#8fcf9c", "#f0c08a")
    for n, cord in enumerate(LIGHTS):
        cords.cord(cord, "#5b4a3a", out=22)
        for k in range(BULBS):
            u = cord["x0"] + (cord["x1"] - cord["x0"]) * (k + 0.5) / BULBS
            s = on_wall("bulb", u, cords.cord_at(cord, u), out=22)
            s.use(P.iron()).lathe([(4, -10), (4.6, -1), (2, 1)], 18)
            s.use(P.plain(tones[(k + 2 * n) % 5], rough=0.2, worn=0, glow=0.7)).ball((0, 0, -19), 10, (1, 1, 1.08), 4)
            kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (shelf, drawing, treasure_map, ladder, pegs, hanging_pot, string_lights):
        thing()
