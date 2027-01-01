"""What hangs on the logs and stands on the mantel."""
import math

import comickit  # noqa: F401
import cords
import kit
import numpy as np
from kinds import LAMP, THING
from kit import TAU, Shape
from mathutils import Matrix, Vector
from outlines import frame, heart, soft_rect
from pictures import places
from room import EYE, FOCAL, HORIZON, UNIT, WALL, facing, on_wall, up
from room import MIDDLE as ROOM_MIDDLE
from shelves import shelf

from . import palette as P
from .fireplace import CHIMNEY_OUT, MANTEL, MIDDLE, OUT

_PLACES = places("cabin")
LINE, MITTENS = _PLACES["line"], _PLACES["mittens"]
CANDLE, MUG, LANTERNS = _PLACES["candle"], _PLACES["mug"], _PLACES["lanterns"]
KNITTED = {"red": (P.HOT, P.CREAM), "cream": (P.CREAM, P.HOT), "gold": (P.GOLD, P.CREAM), "green": (P.GREEN, P.CREAM)}
SHELF = (-396.0, -186.0, 244.0)
MANTEL_OUT = 46.0


def _on_mantel(name, u, seed=1):
    """Stands on the mantel, where it shows at `u`; in drawing units."""
    away = WALL - MANTEL_OUT * UNIT
    s = Shape(name, seed)
    s.m = Matrix.Translation(Vector(((u - ROOM_MIDDLE) / FOCAL * away, away, up(MANTEL)))) @ Matrix.Scale(away / FOCAL, 4)
    return s


def _mantel_row(high):
    """The row at which a thing so high on the mantel ends."""
    away = WALL - MANTEL_OUT * UNIT
    return HORIZON - (up(MANTEL) - EYE) * FOCAL / away - high


def mitten(name):
    """Knitted, pegged to the line by its cuff."""
    k = list(KNITTED).index(name)
    colour, trim = KNITTED[name]
    u, flip = MITTENS[k], -1 if k % 2 else 1
    s = on_wall("mitten-" + name, u, cords.cord_at(LINE, u), 3 + k, out=8)
    wool = P.wool(colour)

    def hand(half, z0, z1, x=0.0, lean=0.0, thick=5.5):
        rows = []
        for t in np.linspace(0, 1, 18):
            w = half * min(1, (1 - max(0, (t - 0.62) / 0.38) ** 2.2) ** 0.5 if t < 1 else 0.03)
            z = z0 + (z1 - z0) * t
            rows.append([(x + lean * t + w * math.cos(a), -thick * (w / half) ** 0.6 * math.sin(a), z) for a in np.linspace(0, TAU, 33)])
        s.sheet(rows[::-1])

    s.use(wool)
    hand(14.5, -10, -56)
    s.m = s.m @ Matrix.Translation(Vector((-flip * 9, 0, -31))) @ Matrix.Rotation(flip * 0.72, 4, "Y")
    hand(6.2, 6, -22, thick=4.6)
    s.m = on_wall("", u, cords.cord_at(LINE, u), out=8).m
    s.use(P.wool(trim)).lathe([(14.6, -17), (15.8, -15), (16.0, -5), (14.8, -2.5), (13.0, -2.5)], 40)
    for i in range(15):  # its ribs
        a = -math.pi * (i + 0.5) / 15
        s.tube([(15.6 * math.cos(a), 15.6 * math.sin(a) * 0.98, -15), (15.8 * math.cos(a), 15.8 * math.sin(a) * 0.98, -4.5)], 0.9, 6)
    s.use(P.wool(trim))
    for z in (-31, -39):  # two knitted chevrons
        s.tube([(-6.5, -6.2, z + 4), (0, -7.4, z - 1), (6.5, -6.2, z + 4)], 1.0, 6)
    s.use(P.cut_end())
    for y in (-1.8, 1.8):
        s.box((0, y - 1, -1.5), (5.4, 2.4, 17), 0.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def line():
    cords.cord(LINE, "#d9c298", out=8)


def wreath():
    s = on_wall("wreath", MIDDLE, 146, 8, out=CHIMNEY_OUT + 6)
    ring = 24.0
    for i in range(560):
        a, b = s.rnd.uniform(0, TAU), s.rnd.uniform(-math.pi, 0.2)
        r = ring + 5.5 * math.cos(b)
        at = Vector((r * math.cos(a), 5.5 * math.sin(b), r * math.sin(a)))
        way = Vector((math.cos(a) * math.cos(b) - 0.9 * math.sin(a), math.sin(b) * 0.7, math.sin(a) * math.cos(b) + 0.9 * math.cos(a))).normalized()
        s.use(P.needles(s.rnd.randrange(3))).tube([at, at + way * s.rnd.uniform(5, 8)], [1.3, 0.35], 5)
    s.use(P.plain(P.HOT, rough=0.4, worn=0))
    for k in range(9):
        a = 1.9 + k * TAU / 9
        s.ball((ring * math.cos(a), -8.5, ring * math.sin(a)), 2.6, n=3)
    _bow(s, 0, -11, 25, 1.0)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _bow(s, x, y, z, big):
    s.use(P.cloth(P.HOT, "#b52a3b"))
    for side in (-1, 1):
        loop = [(x + side * big * px, y - big * 2.2 * math.sin(math.pi * t), z + big * pz) for t, (px, pz) in zip(np.linspace(0, 1, 7), ((0, 0), (7, 5), (13, 6), (14, 0), (13, -5), (7, -3), (0, 0)))]
        s.sheet([[(px, py - 2.5 * big, pz) for px, py, pz in loop], [(px, py + 2.5 * big, pz) for px, py, pz in loop]], both=True)
        s.tube(loop, 1.7 * big, 8)
        s.slab([(x, z - 1), (x + side * 4.5 * big, z - 1), (x + side * 11 * big, z - 17 * big), (x + side * 7.5 * big, z - 15 * big), (x + side * 5 * big, z - 18 * big)][::-side], y - 1, y + 0.6)
    s.ball((x, y - 2, z), 3.4 * big, (1, 0.7, 1), 3)


def garland():
    """Fir along the mantel's front edge, with berries."""
    s = on_wall("garland", MIDDLE, 182, 9, out=OUT + 16)
    half, swags = 186.0, 6
    drop = lambda x: 5.5 * abs(math.sin(math.pi * swags * (x / (2 * half) + 0.5)))
    for i in range(1100):
        x = s.rnd.uniform(-half, half)
        a = s.rnd.uniform(-math.pi, 0.6)
        at = Vector((x, 3.0 * math.sin(a), -drop(x) + 3.4 * math.cos(a) - 1))
        way = Vector((s.rnd.choice((-1, 1)) * 0.9, math.sin(a) * 0.8, math.cos(a) * 0.9 - 0.15)).normalized()
        s.use(P.needles(s.rnd.randrange(3))).tube([at, at + way * s.rnd.uniform(5, 8.5)], [1.2, 0.35], 5)
    s.use(P.plain(P.HOT, rough=0.4, worn=0))
    for k in range(swags + 1):
        x = -half + 2 * half * k / swags
        for dx, dz in ((-3.0, 0), (3.0, 0.8), (0, -4.2)):
            s.ball((x * 0.985 + dx, -7.5, dz), 2.7, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def on_the_mantel():
    s = _on_mantel("mug", MUG["x"])
    high = 32.0
    s.use(P.plain("#f4ead6", rough=0.45, worn=0.1)).lathe([(11.5, 0), (13, 2), (13.4, high), (11.8, high), (11.4, high - 6)], 36, close=False)
    s.tube([(-13 - 8.5 * math.sin(a), 0, 17 + 8.5 * math.cos(a)) for a in np.linspace(0.15, math.pi - 0.15, 14)], 2.0, 9)
    s.use(P.plain(P.HOT, rough=0.45, worn=0.1)).lathe([(13.75, 18), (13.95, 24)], 36, close=False)
    s.use(P.plain("#6b3f28", worn=0)).lathe([(11.8, high - 6), (0.1, high - 6)], 30, close=False)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    assert abs(_mantel_row(high) - MUG["y"]) < 1.5, f"the mug's steam starts at row {_mantel_row(high):.0f} (cabin.json, mug)"

    s = _on_mantel("photo", 366)
    s.m = s.m @ Matrix.Translation(Vector((0, 0, 27))) @ Matrix.Rotation(-0.10, 4, "X") @ Matrix.Rotation(-0.05, 4, "Y")
    frame(s, 46, 52, 7, 5, P.brass())
    s.use(P.plain("#a9d8ee", worn=0)).slab([(-17, -20), (17, -20), (17, 20), (-17, 20)], -2, 0)
    s.use(P.plain("#f4f7fd", worn=0)).slab([(-17, -20), (17, -20), (17, -9), (4, -5), (-17, -11)], -2.8, -2)
    s.use(P.plain(P.GOLD, worn=0)).slab(heart(11, 0, 4), -3.6, -2.8)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)

    s = _on_mantel("snow-globe", 580, 4)
    s.use(P.dark()).lathe([(17, 0), (18, 2), (15.5, 6), (14, 10), (11, 11)], 40)
    s.use(P.plain("#cfe6f4", glow=0.18, rough=0.2, worn=0)).ball((0, 0, 26), 18, n=5)
    s.use(P.snow()).slab([(-13, 16), (13, 16), (15.6, 20), (6, 22), (-7, 21), (-15.6, 20)], -19.6, -17.6)
    for k in range(3):
        s.use(P.needles(k)).slab([(-8 + 2 * k, 20 + 6 * k), (8 - 2 * k, 20 + 6 * k), (0, 30 + 6 * k)], -20.4 - 0.3 * k, -19.6)
    s.use(P.snow())
    for x, z in ((-10, 31), (9, 34), (-8, 37), (11, 26), (4, 41), (-12, 25)):
        s.ball((x, -math.sqrt(max(18.2 ** 2 - x * x - (z - 26) ** 2, 0)) - 0.4, z), 1.1, n=2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)

    s = _on_mantel("candle", CANDLE["x"], 5)
    high = 42.0
    s.use(P.brass()).lathe([(14, 0), (15, 2), (9, 4), (7, 8), (9, 10), (6, 10)], 32)
    s.use(P.plain("#f6ecd4", worn=0, glow=0.12)).lathe([(6.4, 9), (6.4, high - 1), (5, high), (0.1, high - 1.5)], 28)
    s.tube([(-5.8, -3.4, high - 1), (-6.3, -3.8, high - 9)], [1.6, 2.0], 8)
    s.use(P.soot()).tube([(0, 0, high - 2), (0.4, 0, high + 3)], 0.8, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    assert abs(_mantel_row(high) - CANDLE["y"]) < 1.5, f"the candle ends at row {_mantel_row(high):.0f} (cabin.json, candle)"


def stocking(u, colour, flip):
    """Hung by its loop from a nail in the mantel's front."""
    s = on_wall("stocking", u, 214, 10, out=OUT + 8)
    path = [(0, -14), (0, -28), (0, -42), (0, -52), (flip * 3, -61), (flip * 12, -66.5), (flip * 22, -68), (flip * 28, -67)]
    wide = [11.5, 11.2, 10.8, 11.2, 11.6, 9.8, 8.8, 5.0]
    s.use(P.wool(colour))
    s.m = s.m @ Matrix.Diagonal((1, 0.62, 1, 1))
    s.tube([(x, 0, z) for x, z in path], wide, 26)
    s.ball((flip * 28, 0, -67), 5.0, n=3)
    s.use(P.wool(P.CREAM)).ball((flip * 24, -0.5, -67.6), 8.9, (0.95, 1, 0.98), 4)
    s.lathe([(13, -21), (14.6, -19), (14.6, -6), (13, -3.5), (11, -3.5)], 36)
    s.ball((-flip * 1.5, -1, -61), 10.9, (1, 1.05, 0.8), 4)
    for z in (-31, -40):
        s.tube([(11.6 * math.cos(a), 11.6 * math.sin(a), z) for a in np.linspace(math.pi, TAU, 20)], 1.1, 6)
    s.use(P.wool(colour)).tube([(-flip * 6, -4, -5), (-flip * 8, -5, 3), (-flip * 4, -4, 4), (-flip * 4, -3, -4)], 1.2, 7)
    s.use(P.brass()).ball((-flip * 6, -4, 4), 2.4, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def lantern(s):
    """A little storm lantern on what s stands at: its candle's flame, the
    Lobby's own, begins 20 up."""
    s.use(P.iron()).box((0, 0, 2), (28, 28, 4), 1.2)
    s.use(P.plain("#ffedbf", glow=0.75, worn=0)).box((0, 11, 21), (21, 1, 34), 0.2)
    s.use(P.plain("#f8efd9", worn=0)).lathe([(5, 4), (5, 17), (0.1, 17)], 20)
    s.use(P.iron())
    for x in (-11.5, 11.5):
        for y in (-11.5, 11.5):
            s.box((x, y, 21), (3, 3, 36), 0.6)
    s.box((0, 0, 39.5), (28, 28, 3.5), 1)
    s.lathe([(17, 41), (9, 50), (6, 51), (6, 55), (0.2, 56)], 4)
    s.tube([(9 * math.cos(a), 0, 55 + 11 * math.sin(a)) for a in np.linspace(0, math.pi, 16)], 1.2, 8)


FLAME_UP = 20.0


def jar_shelf():
    x0, x1, row = SHELF
    shelf(x0, x1, row, P.dark(), P.dark())
    for u, r, tall, jam, deep in ((-368, 15, 36, "#c22f3f", "#a02031"), (-333, 13.5, 27, "#eab13d", "#d4952c"), (-299, 15, 41, "#8b4470", "#70335a")):
        s = on_wall("jar", u, row, 11, out=16)
        s.use(kit.hue(jam, second=deep, rough=0.18, worn=0, vary=0, mottle=0.08, glow=0.06)).lathe([(r - 2, 0), (r, 2.5), (r, tall - 7), (r - 3, tall - 3), (r - 3, tall)], 32)
        s.use(P.cloth(P.CREAM, "#e2cfa9")).lathe([(r + 1.5, tall - 4), (r + 0.5, tall + 1), (r - 1, tall + 4), (0.1, tall + 5)], 24, wobble=0.10)
        s.use(P.cloth(P.HOT)).lathe([(r - 0.6, tall - 2.5), (r + 1.2, tall - 1.2), (r - 0.6, tall)], 28)
        s.use(P.plain("#f6ecd4", worn=0)).lathe([(r + 0.25, tall * 0.28), (r + 0.25, tall * 0.62)], 40, close=False)
        s.use(P.plain(jam, worn=0)).slab(heart(4.6, 0, tall * 0.46), -r - 1.0, -r - 0.1)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("shelf-lantern", LANTERNS[0]["x"], row, 12, out=17)
    s.m = s.m @ Matrix.Rotation(facing(LANTERNS[0]["x"]), 4, "Z")
    lantern(s)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)
    assert row - FLAME_UP == LANTERNS[0]["y"], "the shelf's lantern stands under its flame (cabin.json, lanterns)"


def pegs():
    """A rail with a bobble hat and a scarf."""
    s = on_wall("peg-rail", 1238, 206, 13)
    s.use(P.dark()).slab(soft_rect(132, 15, 0, 0, 3), -6, 0)
    for x in (-42, 0, 42):
        s.use(P.cut_end()).tube([(x, -4, 0), (x, -18, 3)], 3, 12).ball((x, -19, 3.2), 4.2, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("beanie", 1196, 206, 14, out=15)
    s.use(P.wool(P.GOLD, "#d39c35")).lathe([(20, -32), (20.5, -22), (17.5, -9), (10, 1), (0.2, 5)], 48)
    for i in range(18):
        a = -math.pi * i / 17
        s.tube([(q * math.cos(a), q * math.sin(a), z) for q, z in ((20.6, -30), (20.9, -22), (18, -9), (10.4, 1), (2, 5))], 0.85, 6)
    s.use(P.wool(P.CREAM)).lathe([(21, -39), (23.5, -36), (23.5, -28), (21, -25)], 48, wobble=0.03)
    for i in range(170):
        a, b = s.rnd.uniform(0, TAU), math.acos(s.rnd.uniform(-1, 1))
        s.ball((7.5 * math.sin(b) * math.cos(a), 7.5 * math.sin(b) * math.sin(a), 11 + 7.5 * math.cos(b)), 1.9, n=1)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("scarf", 1280, 206, 15, out=15)
    for x, long, y in ((-6.5, 124, 0), (7.5, 98, -2.5)):
        bend = lambda z, x=x: 1.6 * math.sin(z * 0.05 + x)
        wave = lambda q: 1.4 * math.sin(q * 0.55)
        for j in range(long // 4):
            striped = (j // 2) % 9 in (3,) or (j // 2) % 9 == 5
            z0, z1 = 7 - 4 * j, 7 - 4 * (j + 1)
            s.use(P.wool(P.CREAM if striped else P.HOT))
            s.sheet([[(x + bend(z) + q, y - 6 + wave(q + x), z) for q in np.linspace(-8.5, 8.5, 14)] for z in (z1, z0)], both=True)
        end = 7 - 4 * (long // 4)
        s.use(P.wool(P.CREAM))
        for q in np.linspace(-7.6, 7.6, 7):
            s.tube([(x + bend(end) + q, y - 6 + wave(q + x), end + 1), (x + bend(end) + q * 1.05, y - 6, end - 10)], [1.1, 0.8], 6)
    s.use(P.wool(P.HOT)).tube([(-13, -5, 5), (-6, -6, 10), (4, -7, 10.5), (15, -7, 5)], [4, 5.5, 5.5, 4], 12)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def snowshoes():
    """A pair, crossed, on one nail."""
    for k, turn in enumerate((0.20, -0.20)):
        s = on_wall("snowshoe", 1690, 132, 16 + k, out=5 + 5 * k)
        s.m = s.m @ Matrix.Rotation(turn, 4, "Y") @ Matrix.Translation(Vector((0, 0, -4)))
        half = lambda t: 21 * math.sin(math.pi * min(1, 0.10 + t * 0.92)) ** 0.7 * (1 - 0.28 * t)
        edge = [(half(t), -128 * t) for t in np.linspace(0.02, 1, 26)]
        s.use(P.cut_end()).tube([(x, 0, z) for x, z in edge] + [(0, 0, -146)] + [(-x, 0, z) for x, z in edge[::-1]] + [(edge[0][0], 0, edge[0][1])], 2.6, 9)
        s.use(P.dark())
        for t in (0.26, 0.62):
            s.box((0, 0, -128 * t), (2 * half(t), 3.4, 5), 0.8)
        s.use(P.wool("#ecd9b0"))
        for i in range(-6, 22):
            for way in (-1, 1):
                pts = [(x, 1.2 * way, -7 * i - 8 + way * x * 1.0) for x in np.linspace(-20, 20, 21)]
                inside = [p for p in pts if 0.03 < -p[2] / 128 < 0.96 and abs(p[0]) < half(-p[2] / 128)]
                if len(inside) > 1:
                    s.tube([inside[0], inside[-1]], 0.62, 5)
        s.use(P.leather()).box((0, -2.6, -52), (24, 3, 9), 1)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = on_wall("snowshoe-nail", 1690, 132, 18, out=12)
    s.use(P.iron()).ball((0, 0, 0), 3.4, n=3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for part in (line, wreath, garland, on_the_mantel, jar_shelf, pegs, snowshoes):
        part()
    stocking(MIDDLE - 126, P.HOT, -1)
    stocking(MIDDLE + 126, P.GOLD, 1)
