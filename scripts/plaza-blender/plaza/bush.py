"""The Plaza's bushes: a low mound of leaves, some in flower."""
import math

import plazakit  # noqa: F401
import kit
import numpy as np
from game_view import UNIT
from kit import TAU, Shape

from . import leaves
from . import palette as P
from .standing import on_the_ground


def bloom(s, at, out, color, size):
    """Five petals round a golden heart, turned the way it grows."""
    from mathutils import Vector
    way = Vector((out[0] * 0.6, -0.75, out[2] * 0.6 + 0.35)).normalized()
    side = way.cross(Vector((0, 0, 1))).normalized()
    up = side.cross(way)
    p = Vector(at) + way * 0.02
    s.use(kit.hue(color, rough=0.7, mottle=0.05, bump=0.05, worn=0, vary=0))
    for i in range(5):
        a = i * TAU / 5 + 0.3
        s.ball(p + (side * math.cos(a) + up * math.sin(a)) * size * 0.62, size * 0.47, (1, 0.7, 1), 2)
    s.use(kit.hue("#ffc83d" if color != "#ffd95e" else "#e88a2c", worn=0, vary=0)).ball(p + way * size * 0.25, size * 0.30, (1, 1, 1), 2)


def bush(key):
    """`bush:<kind>:<seed>:<width>`, its foot at the anchor."""
    _, kind, seed, wide = key.split(":")
    w = float(wide) / UNIT
    meshes = bush_meshes(kind, seed, w)
    xs = [v.co.x for v in meshes[0].vertices]
    # Its near side stands on the foot line: the sprite's box ends just under it.
    for mesh in meshes:
        on_the_ground(mesh, w * 0.29, -(min(xs) + max(xs)) / 2)


def bush_meshes(kind, seed, w):
    """The bush, and its flowers when it is in bloom."""
    leaf = "deep" if kind in ("flower", "rose") else kind
    half = (w * 0.51, w * 0.27, w * 0.46)
    green, masses = leaves.crown("bush", f"{kind}{seed}", leaf, half, w * 0.12, 7 + int(seed) % 2, 9000, level=True)
    return [green, blooms(masses, P.ROSES if kind == "rose" else P.FLOWER_MIX, seed)] if kind in ("flower", "rose") else [green]


def blooms(masses, colors, seed):
    s = Shape("blooms", seed)
    spots = leaves.on_top(np.random.default_rng(int(seed)), masses, 13, 0.105, -0.1)
    # None so low that the ground would cut it.
    for i, (at, out) in enumerate(spot for spot in spots if spot[0][2] > 0.07):
        bloom(s, [float(v) for v in at], [float(v) for v in out], colors[i % len(colors)], 0.050)
    return s.mesh()
