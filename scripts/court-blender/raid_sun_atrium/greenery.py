"""What grows here: orange trees in tubs, clipped balls, cypresses, box hedge
and flowers. Each is one mesh, stood as often as needed."""
import math

import courtkit  # noqa: F401
import kit
import numpy as np
from kinds import GRASS
from marblework import pot
from nature import leafy, leaves
from waterside import blade

from game_view import place

from . import palette as P
from .stone import bronze, iron


def terracotta(n=0):
    return kit.hue(P.TERRACOTTA, second=P.TERRACOTTA_LIT, mottle=0.12, grain=16, worn=0.4, vary=0.04)


def orange_tree(seed):
    """A round crown full of fruit on a straight stem, in a banded clay tub."""
    s = kit.Shape("orange-tree", seed)
    pot(s, 0, 0, 0.17, 0.25, terracotta)
    s.use(bronze()).lathe([(0.176, 0.150), (0.182, 0.162), (0.178, 0.176)], 26, close=False)
    s.use(kit.hue(P.EARTH, worn=0, vary=0)).lathe([(0.150, 0.222), (0.002, 0.232)], 20, close=False)
    s.use(kit.timber(P.BARK)).tube([(0, 0, 0.2), (0.012, 0, 0.4), (-0.008, 0, 0.62)], [0.030, 0.024, 0.026], 8)
    leaf = leaves(P.LEAF)
    leafy(s, (0, 0, 0.78), 0.225, leaf, (1, 1, 0.92), 330, (0.036, 0.058), -0.8)
    for k in range(3):
        a = k * 2.1 + s.rnd.random()
        leafy(s, (0.11 * math.cos(a), 0.09 * math.sin(a), 0.84 + 0.03 * k), 0.13, leaf, (1, 1, 0.9), 90, (0.034, 0.054), -0.4)
    fruit = kit.hue(P.ORANGE, second=P.ORANGE_LIT, rough=0.5, mottle=0.12, worn=0.2, vary=0.05)
    for k in range(17):
        # Strewn over the crown, not in rings: each at its own height.
        a, up = k * 2.4 + s.rnd.uniform(-0.5, 0.5), 0.64 + 0.36 * s.rnd.random()
        q = 0.250 * math.sqrt(max(0.05, 1 - ((up - 0.80) / 0.25) ** 2))
        s.use(fruit).ball((q * math.cos(a), q * math.sin(a), up), 0.031, n=2)
    return s.mesh()


def clipped_ball(seed):
    s = kit.Shape("clipped-ball", seed)
    leafy(s, (0, 0, 0.13), 0.165, leaves(P.LEAF), (1, 1, 0.92), 210, (0.022, 0.036), -0.7)
    return s.mesh()


def cypress(seed):
    s = kit.Shape("cypress", seed)
    leaf = leaves(P.CYPRESS)
    for k in range(13):
        u = k / 12
        q = 0.15 * math.sin(math.pi * min(1, 0.24 + 0.78 * u)) ** 0.8 + 0.02
        leafy(s, (0, 0, 0.08 + 1.15 * u), q, leaf, (1, 1, 1.2), int(1700 * q * q) + 14, (0.026, 0.044), -0.8)
    return s.mesh()


def flower_tuft(seed):
    """Leaves with a few pale flowers over them."""
    s = kit.Shape("flower-tuft", seed)
    leafy(s, (0, 0, 0.035), 0.085, leaves(P.LEAF), (1.15, 1, 0.8), 60, (0.026, 0.044), -0.3)
    for k in range(7):
        a, q = k * 2.4, 0.085 * math.sqrt((k + 0.5) / 7)
        x, y, z = q * math.cos(a), q * math.sin(a), 0.115 - 0.25 * q
        s.use(kit.hue(P.BLOOMS[(k + seed) % 4], worn=0, vary=0, mottle=0.05))
        for p in range(5):
            b = p * math.tau / 5
            s.ball((x + 0.016 * math.cos(b), y + 0.016 * math.sin(b), z), 0.014, (1, 1, 0.6), 1)
    return s.mesh()


def lilies(seed):
    """White lilies on tall stems among long leaves."""
    s = kit.Shape("lilies", seed)
    s.use(kit.hue(P.LEAF[1], second=P.LEAF[2], worn=0, vary=0.05))
    for k in range(13):
        a = k * 2.4
        blade(s, 0.045 * math.cos(a), 0.035 * math.sin(a), s.rnd.uniform(0.15, 0.22), a, 0.09, 0.016)
    for k in range(5):
        a = k * 1.26 + 0.4
        x, y, z = 0.075 * math.cos(a), 0.05 * math.sin(a), s.rnd.uniform(0.21, 0.27)
        s.use(kit.hue(P.LEAF[1], worn=0, vary=0)).tube([(x * 0.4, y * 0.4, 0), (x, y, z)], 0.006, 6)
        s.use(kit.hue("#fbf6e6", second="#e9e6c8", worn=0, vary=0, mottle=0.05))
        for p in range(6):
            b = p * math.tau / 6
            s.ball((x + 0.024 * math.cos(b), y + 0.024 * math.sin(b), z + 0.006), 0.020, (1, 1, 0.45), 1)
        s.use(kit.hue("#f0b640", worn=0, vary=0)).ball((x, y - 0.006, z + 0.018), 0.009, n=1)
    return s.mesh()


def potted_flowers(seed):
    """A wide clay pot spilling over with flowers."""
    s = kit.Shape("potted-flowers", seed)
    pot(s, 0, 0, 0.16, 0.17, terracotta)
    leafy(s, (0, 0, 0.19), 0.155, leaves(P.LEAF), (1.1, 1, 0.7), 130, (0.028, 0.046), -0.2)
    for k in range(15):
        a, q = k * 2.4, 0.15 * math.sqrt((k + 0.5) / 15)
        s.use(kit.hue(P.BLOOMS[k % 4], worn=0, vary=0, mottle=0.05))
        s.ball((q * math.cos(a), q * math.sin(a), 0.315 - 0.42 * q), 0.026, (1, 1, 0.6), 1)
    return s.mesh()


def watering_can(seed):
    """A gardener's can in green iron, set down and forgotten."""
    s = kit.Shape("watering-can", seed).use(iron())
    s.lathe([(0.001, 0.005), (0.10, 0.005), (0.105, 0.02), (0.095, 0.17), (0.085, 0.18), (0.08, 0.17), (0.001, 0.15)], 24)
    s.tube([(0.09, 0, 0.05), (0.17, 0, 0.13), (0.23, 0, 0.21)], [0.022, 0.016, 0.014], 10)
    s.use(bronze()).lathe([(0.001, 0.0), (0.034, 0.0), (0.016, -0.03)], 14, (0.235, 0, 0.225))
    s.use(iron()).tube([(-0.09, 0, 0.05), (-0.17, 0, 0.12), (-0.13, 0, 0.21), (-0.02, 0, 0.25), (0.07, 0, 0.18)], 0.011, 8)
    return s.mesh()


class Nursery:
    """Grows each plant once and stands copies of it."""

    def __init__(self, seed=5):
        self.kinds, self.r = {}, np.random.default_rng(seed)

    def plant(self, kind, x, y, up=0.0, size=1.0, turn=None):
        many = self.kinds.setdefault(kind, [])
        if len(many) < 3:
            many.append(kind(len(many) + 1))
        kit.stand(many[int(self.r.integers(len(many)))], place(x, y, up), size * float(self.r.uniform(0.94, 1.07)), float(self.r.uniform(0, 6)) if turn is None else turn, GRASS)
