"""The Plaza's trees, in two pictures: the trunk, which stands still, and the
crown, which sways over it."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UP, UNIT
from kinds import THING
from kit import TAU, Shape

from . import leaves
from . import palette as P
from .standing import on_the_ground


def canopy(key):
    """`can:<leaves>:<width>:<seed>:<fruit color>`, its foot at the anchor."""
    _, kind, wide, seed, fruit = key.split(":")
    for mesh in crown_meshes(kind, int(wide), seed, fruit):
        kit.stand(mesh, (0, 0, 0), index=THING)


def crown_meshes(kind, w, seed, fruit="undefined", **how):
    """The crown, and its fruit when it bears any."""
    half = (0.52 * w / UNIT, 0.36 * w / UNIT, 0.475 * w / UNIT)
    many = 7 + int(seed) % 2
    crown, masses = leaves.crown("crown", f"{kind}{seed}", kind, half, 0.44 * w / UP, many, **how)
    return [crown] if fruit == "undefined" else [crown, fruits(masses, fruit, seed)]


def fruits(masses, color, seed):
    s = Shape("fruit", seed)
    skin = kit.hue(color, rough=0.3, mottle=0.06, bump=0.02, worn=0, vary=0)
    stalk = kit.hue(P.BARK_DARK, worn=0, vary=0)
    for at, _ in leaves.on_top(np.random.default_rng(int(seed)), masses, 12, 0.27):
        at = [float(v) for v in at]
        s.use(skin).ball(at, 0.062, (1, 1, 0.94), 3)
        s.use(stalk).tube([(at[0], at[1], at[2] + 0.05), (at[0] + 0.012, at[1], at[2] + 0.088)], 0.007, 5)
    return s.mesh()


def trunk(key):
    """`trunk:<height>:<birch>`: roots that hold it, a bend, and two boughs
    that go up into the crown."""
    _, tall, birch = key.split(":")
    on_the_ground(trunk_mesh(int(tall), birch, key), 0.055)


def trunk_mesh(tall, birch, seed):
    top = (tall + 5) / UP
    s = Shape("trunk", seed)
    r = s.rnd
    bark = kit.timber(P.BIRCH if birch == "1" else P.BARK, "#8f887c" if birch == "1" else P.BARK_DARK, bump=0.9, vary=0)
    s.use(bark)
    s.tube([(0, 0, -0.02), (0.004, 0, 0.10), (-0.012, 0, top * 0.5), (0.01, 0, top)], [0.100, 0.082, 0.072, 0.082], 14)
    for i in range(7):
        a = i * TAU / 7 + r.uniform(-0.2, 0.2)
        out = r.uniform(0.135, 0.16)
        s.tube([(0.05 * math.cos(a), 0.05 * math.sin(a), 0.17), (0.10 * math.cos(a), 0.10 * math.sin(a), 0.045), (out * math.cos(a), out * math.sin(a), -0.015)], [0.042, 0.036, 0.012], 7)
    for hand, at in ((-1, 0.72), (1, 0.80)):
        s.tube([(0, -0.01, top * at), (hand * 0.10, -0.01, top * (at + 0.12)), (hand * 0.16, 0, top * 0.97)], [0.045, 0.034, 0.026], 8)
    return s.mesh()
