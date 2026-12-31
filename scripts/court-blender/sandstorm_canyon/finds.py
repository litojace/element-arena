"""What lies on the shelf: grit and tufts along its margin, and a few things
worth finding at the places nobody fights over. None of it stops anyone."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS, THING

from game_view import place

from . import palette as P
from . import plants
from .ground import on
from .wind import pebbles

# Where each lies (px), and which way round it is turned.
SKELETON = (150, 452, 0.35)
JAR = (1492, 236, 0.5)
TUFTS = (1530, 512, 1.15), (1500, 528, 0.8), (560, 858, 0.95), (300, 74, 0.8), (62, 640, 0.95), (1096, 60, 0.8)
CHIPS = (902, 806), (1138, 498), (640, 176)


def _bone(old=False):
    return kit.hue(P.BONE_OLD if old else P.BONE, second=P.BONE_OLD, grain=14, bump=0.15, worn=0.2, vary=0.04)


def _put(x, y, up=0.0):
    a, b, c = on(x, y)
    return np.array([a, b, c + up])


def skull(s):
    """A long-horned skull, sunk to its cheeks, its face to the sky and to us."""
    s.use(_bone()).ball((0, 0, 0.05), 0.105, (0.92, 1.0, 0.72), 3, 0.05)
    s.ball((0.0, -0.115, 0.045), 0.062, (0.86, 1.6, 0.66), 3, 0.05)
    for side in (-1, 1):
        s.tube([(side * 0.08, 0.05, 0.085), (side * 0.17, 0.075, 0.10), (side * 0.235, 0.04, 0.15), (side * 0.255, -0.005, 0.205)], [0.027, 0.022, 0.015, 0.003], 8)
    s.use(kit.hue(P.HOLLOW, worn=0, mottle=0.05))
    for side in (-1, 1):
        s.ball((side * 0.05, -0.052, 0.098), 0.026, (1, 1.15, 0.7), 2)
        s.ball((side * 0.017, -0.185, 0.080), 0.011, (0.8, 1.4, 0.7), 1)


def ribs(s):
    """The rest of it behind, arch after arch, further under the sand the further back."""
    s.use(_bone())
    for k in range(4):
        y, r = 0.24 + 0.15 * k, 0.185 - 0.022 * k
        for side in (-1, 1):
            bow = [(side * r * math.cos(u), y + 0.03 * u, 1.15 * r * math.sin(u) - 0.02 * k) for u in np.linspace(0.0, 1.38, 9)]
            s.tube(bow, [0.010, 0.014, 0.017, 0.018, 0.018, 0.017, 0.015, 0.012, 0.007], 7)


def jar(s):
    """A clay jar from the village, on its side, half filled with sand."""
    s.use(kit.hue(P.CLAY_POT, second=P.CLAY_POT_DARK, grain=12, bump=0.2, worn=0.3, vary=0))
    s.lathe([(0.0, 0.0), (0.075, 0.01), (0.125, 0.07), (0.138, 0.14), (0.115, 0.21), (0.062, 0.255), (0.058, 0.285), (0.082, 0.305), (0.070, 0.305), (0.046, 0.285), (0.05, 0.25), (0.0, 0.2)], 28)
    s.use(kit.hue(P.BONE, worn=0.3, mottle=0.1))
    for z, r in ((0.10, 0.1345), (0.165, 0.1345)):
        s.lathe([(r, z - 0.007), (r + 0.004, z), (r, z + 0.007)], 28, close=False)


def treasures():
    x, y, turn = SKELETON
    bones = kit.Shape("bones", 5)
    skull(bones)
    ribs(bones)
    kit.stand(bones.mesh(), _put(x, y, -0.02), 1.15, turn, index=THING)
    x, y, turn = JAR
    pot = kit.Shape("jar", 6)
    pot.move((0, 0, 0.055), (0, 1.25, turn))
    jar(pot)
    kit.stand(pot.mesh(), _put(x, y), 1.0, index=THING)


def tufts():
    made = [plants.dry_grass(k) for k in (1, 2)]
    for k, (x, y, big) in enumerate(TUFTS):
        kit.stand(made[k % 2], _put(x, y), big, 1.7 * k, GRASS)


def _tones():
    return [kit.hue(c, second=P.SAND_DEEP, grain=16, bump=0.4, worn=0.3, vary=0) for c in P.PEBBLE]


def strewn(layout, dressed):
    """All of it. `dressed`: with the pebbles in the wind's lanes."""
    treasures()
    tufts()
    r = np.random.default_rng(41)
    s, tones = kit.Shape("strewn", 41), _tones()
    # Small stones in twos and threes along the margin.
    for k in range(34):
        along, off = float(r.random()), 8 + 46 * float(r.random()) ** 1.6
        x, y = ((off, 30 + 850 * along), (1600 - off, 30 + 850 * along), (1600 * along, 24 + off * 0.6), (1600 * along, 896 - off * 0.6))[k % 4]
        a, b, c = on(x, y)
        for n in range(int(r.integers(1, 4))):
            q = float(r.uniform(1.6, 4.2)) / (1 + n * 0.6)
            s.use(tones[(k + n) % 3]).ball((a + n * 0.08, b + 0.05 * (n % 2), c + 0.02), q / 100, (1.3, 1, 0.5), 2, 0.3)
    # What broke off a stone and rolled a little way.
    chip = kit.hue(P.CAP.tones[1], second=P.CAP.tones[0], grain=16, bump=0.4, worn=0.3, vary=0.1)
    for x, y in CHIPS:
        for n in range(6):
            a, b, c = on(x + float(r.uniform(-26, 26)), y + float(r.uniform(-11, 11)))
            q = (6.0, 4.2, 3.2, 2.4, 2.0, 1.6)[n]
            s.use(chip).ball((a, b, c + q / 220), q / 100, (1.2, 1, 0.75), 2, 0.38)
    # Grit over the whole shelf, too small to stop a foot.
    for k in range(110):
        a, b, c = on(float(r.uniform(20, 1580)), float(r.uniform(24, 890)))
        s.use(tones[k % 3]).ball((a, b, c + 0.006), float(r.uniform(0.8, 2.0)) / 100, (1.3, 1, 0.6), 1, 0.3)
    if dressed:
        for k, p in enumerate(pebbles(layout["hazards"])):
            a, b, c = on(p.x, p.y)
            s.use(chip if k % 3 else tones[0]).ball((a, b, c + p.big / 190), p.big / 100, (1.25, 1, 0.8), 2, 0.34)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
