"""The stairwell hut at the left: plaster walls, a yellow door with its
window, a caged lamp over it, a vent, an air-conditioner whose fan turns (a
picture of its own), a lantern on the roof, and what friends left at the
door."""
import math

import comickit  # noqa: F401
import kit
import numpy as np
from kinds import LAMP, LITTLE, THING
from mathutils import Matrix
from outlines import disc, heart, rect, star
from pictures import places
from room import light_sits

from . import palette as P
from .ground import on_deck

_PLACES = places("roof")
AT = 130.0, 482.0          # the middle of its front, at its foot
HALF, TALL, DEEP = 100.0, 238.0, 150.0
FAN = _PLACES["pictures"]["fan"]
VENT, CRATE = -68.0, 46.0  # on its roof, from its middle
AC = -20.0, 484.0          # the air-conditioner's foot, left of the hut


def _here(name, seed=1):
    return on_deck(name, *AT, seed)


def walls():
    s = _here("hut")
    s.use(P.plaster()).box((0, DEEP / 2, TALL / 2), (2 * HALF, DEEP, TALL), 1.5)
    s.use(P.coping()).box((0, DEEP / 2 - 4, TALL + 8), (2 * HALF + 22, DEEP + 22, 16), 2)
    s.use(P.dark_steel()).box((0, DEEP / 2 - 2, TALL - 2), (2 * HALF + 6, DEEP + 8, 5), 1)
    s.use(P.coping()).box((0, -2, 7), (2 * HALF + 4, 8, 14), 1.2)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def door():
    s = _here("door", 2)
    s.use(P.dark_steel())
    for x in (-45, 45):
        s.box((x, -3, 78), (8, 10, 156), 1)
    s.box((0, -3, 158), (98, 10, 9), 1)
    s.use(P.plain(P.GOLD, second="#d49c36", mottle=0.12, worn=0.3)).box((0, -2, 77), (80, 6, 154), 1)
    s.use(P.plain("#cf9433", worn=0.3))
    s.box((0, -5.6, 38), (58, 2, 40), 1)
    s.use(P.dark_steel()).box((0, -5.5, 112), (52, 4, 48), 1)
    s.use(P.plain("#ffe6a8", glow=0.8, worn=0)).box((0, -7.2, 112), (44, 2, 40), 0.5)
    s.use(P.dark_steel()).box((0, -8.4, 112), (2.6, 2, 42), 0.4).box((0, -8.4, 112), (46, 2, 2.6), 0.4)
    s.use(P.steel()).box((0, -5.8, 12), (74, 2, 20), 0.6)
    for x in (-33, 33):
        for z in (5, 19):
            s.ball((x, -7, z), 1.4, n=2)
    s.use(P.brass()).ball((28, -11, 74), 5, n=3).tube([(28, -5, 74), (28, -11, 74)], 2, 8)
    s.use(P.plain(P.CREAM, worn=0)).slab(star(10, -10, 68), -6.2, -4)
    s.use(P.plain(P.HOT, worn=0)).slab(heart(6, 10, 62), -6.2, -4)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def caged_lamp():
    """Its glow in the air is the Lobby's own; its light on the door, ours."""
    s = _here("hut-lamp", 3)
    x, z = 0, 166
    light_sits(s, (x, -18, z), _PLACES["hutLamp"], "hut lamp")
    s.use(P.dark_steel()).box((x, -4, z + 24), (26, 10, 7), 1.5).tube([(x, -4, z + 21), (x, -17, z + 21), (x, -18, z + 12)], 2.6, 10)
    s.lathe([(4, 14), (13, 10), (14, 7)], 24, (x, -18, z))
    s.use(P.plain("#ffe2a0", glow=2.4, worn=0)).ball((x, -18, z), 9.5, (1, 1, 1.1), 3)
    s.use(P.dark_steel())
    for k in range(4):
        a = k * math.pi / 4
        s.tube([(x + 12 * math.cos(a) * c, -18 + 12 * math.sin(a) * c, z + 8 - 20 * n) for c, n in ((1, 0), (1, 0.5), (0.7, 0.85), (0, 1), (-0.7, 0.85), (-1, 0.5), (-1, 0))], 0.9, 6)
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def on_the_roof():
    s = _here("vent", 4)
    x, top = VENT, 316
    light_sits(s, (x, 40, top), _PLACES["vent"], "vent")
    s.use(P.steel()).lathe([(13, TALL + 14), (13, top - 12)], 28, (x, 40, 0))
    s.lathe([(18, top - 16), (20, top - 13), (20, top - 7), (3, top)], 28, (x, 40, 0))
    s.use(P.dark_steel())
    for k in range(8):
        a = k * math.tau / 8
        s.box((x + 14 * math.cos(a), 40 + 14 * math.sin(a), top - 20), (2, 2, 10), 0.3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = _here("roof-crate", 5)
    x, z = CRATE, TALL + 16
    s.use(P.oak())
    for k in range(3):
        s.box((x, 8, z + 5 + 11 * k), (56, 2.4, 9), 0.7)
    s.use(P.dark_oak())
    for q in (-25, 25):
        s.box((x + q, 6, z + 16), (6, 3, 32), 0.7)
    s.box((x, 24, z + 16), (54, 30, 30), 1)
    lantern_foot = z + 32
    light_sits(s, (x, 22, lantern_foot + 16), _PLACES["lantern"], "lantern")
    s.use(P.dark_steel()).lathe([(13, 0), (13, 4), (11, 5)], 24, (x, 22, lantern_foot)).lathe([(11, 30), (14, 31), (6, 41), (1, 42)], 24, (x, 22, lantern_foot))
    for k in range(4):
        a = math.pi / 4 + k * math.pi / 2
        s.tube([(x + 11 * math.cos(a), 22 + 11 * math.sin(a), lantern_foot + 4), (x + 11 * math.cos(a), 22 + 11 * math.sin(a), lantern_foot + 31)], 1.2, 6)
    s.tube([(x + 8 * math.cos(a), 22, lantern_foot + 41 + 9 * math.sin(a)) for a in np.linspace(0, math.pi, 12)], 1.2, 6)
    s.use(P.plain("#ffd98c", glow=1.0, worn=0)).lathe([(8.5, 5), (8.5, 30)], 24, (x, 22, lantern_foot))
    kit.stand(s.mesh(), (0, 0, 0), index=LAMP)


def on_the_wall():
    """A smiling poster held by tape, a heart someone drew, the meter."""
    s = _here("hut-things", 6)
    s.use(P.plain("#f6ecd6", worn=0)).slab(rect(38, 50, -71, 176), -2, 0)
    s.use(P.plain("#3a3156", worn=0)).slab(disc(2.2, -79, 184), -2.8, 0).slab(disc(2.2, -63, 184), -2.8, 0)
    s.tube([(-71 + 10 * math.cos(a), -2.6, 176 + 9 * math.sin(a)) for a in np.linspace(math.pi + 0.2, math.tau - 0.2, 14)], 1.3, 6)
    s.use(P.plain("#f2cf6c", worn=0)).slab(rect(16, 7, -84, 201), -2.8, 0).slab(rect(16, 7, -58, 201), -2.8, 0)
    s.use(P.plain("#ff7db0", worn=0)).tube([(x, -1.6, z) for x, z in (*heart(13, -72, 92), heart(13, -72, 92)[0])], 1.8, 8)
    s.use(P.steel()).box((76, -7, 150), (30, 14, 42), 1.5)
    s.use(P.plain("#d9ecf2", worn=0, rough=0.2)).slab(disc(9, 76, 156), -15.2, -13)
    s.use(P.plain(P.HOT, worn=0)).tube([(76, -15.8, 156), (81, -15.8, 161)], 0.9, 6)
    s.use(P.dark_steel()).tube([(76, -5, 130), (76, -5, 14)], 3, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def air_conditioner():
    """Without its fan, which turns."""
    s = on_deck("air-con", *AC, 7)
    s.use(P.dark_steel())
    for x in (-34, 34):
        s.box((x, 24, 5), (16, 42, 10), 1)
    s.use(P.steel()).box((0, 26, 54), (92, 52, 88), 3)
    s.use(P.dark_steel())
    x, z = FAN["x"] + FAN["w"] / 2 - AC[0], AC[1] - FAN["y"] - FAN["h"] / 2
    ring = [(x + 34 * math.cos(a), -1.2, z + 34 * math.sin(a)) for a in np.linspace(0, math.tau, 49)]
    s.tube(ring, 2.6, 10)
    s.slab(disc(33, x, z, 48), -0.6, 1)
    s.use(P.plain(P.GOLD, worn=0)).slab(star(6, 37, 88), -1, 1)
    s.use(P.brass()).tube([(46, 30, 40), (54, 30, 40), (54, 30, 2)], 3, 10)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def fan():
    """Three blades, seen from the front; the Lobby turns them about the
    middle of the picture."""
    s = on_deck("fan", FAN["x"] + FAN["w"] / 2, AC[1], 8)
    z = AC[1] - FAN["y"] - FAN["h"] / 2
    s.use(P.plain("#d6d2ea", worn=0.2))
    for k in range(3):
        a0 = k * math.tau / 3
        rows = []
        for q in np.linspace(5, 27.5, 9):
            half = 0.42 * math.sin(math.pi * min(1, 0.25 + 0.68 * (q - 5) / 22.5)) ** 0.7
            rows.append([(q * math.cos(a0 + 0.012 * q + half * t), -4 + 2.2 * t, z + q * math.sin(a0 + 0.012 * q + half * t)) for t in np.linspace(-1, 1, 7)])
        s.sheet(rows, both=True)
    s.use(P.steel()).ball((0, -6, z), 6, (1, 0.6, 1), 3)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)


def shoes():
    """Two sneakers by the wall, and the door's mat."""
    s = on_deck("doormat", 130, 492, 9)
    s.use(P.cloth(P.HOT, "#b82e40")).box((0, 0, 1), (88, 60, 2.4), 0.6)
    s.use(P.cloth(P.CREAM))
    for y in (-24, 24):
        s.box((0, y, 1.3), (80, 4, 2.4), 0.4)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
    for k, (u, row, turn) in enumerate(((32, 493, 0.25), (54, 499, 0.05))):
        s = on_deck("sneaker", u, row, 10 + k)
        s.m = s.m @ Matrix.Rotation(turn, 4, "Z") @ Matrix.Scale(1.25, 4)
        s.use(P.plain(P.GOLD, worn=0.1)).box((0, 0, 2), (32, 12, 4), 1.4)
        s.use(P.cloth("#f5f0e6", "#e0d8ca")).ball((8, 0, 6), 1, (10, 6, 6), 4).box((-7, 0, 9), (16, 11, 11), 3)
        s.use(P.cloth("#39325e")).ball((-7, 0, 15), 1, (6.4, 4.4, 1.4), 3)
        s.use(P.plain(P.HOT, worn=0))
        for x in (1, 5, 9):
            s.tube([(x, -5.2, 9.6 - 0.25 * x), (x + 1, 0, 13 - 0.3 * x), (x, 5.2, 9.6 - 0.25 * x)], 0.8, 6)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def build():
    for thing in (walls, door, caged_lamp, on_the_roof, on_the_wall, air_conditioner, shoes):
        thing()
