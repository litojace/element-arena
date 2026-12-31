"""The Plaza's bushes: a low mound of leaves, some in flower."""
import math

import plazakit  # noqa: F401
import kit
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
    # Its near side stands on the foot line: the sprite's box ends just under it.
    mesh = bush_mesh(kind, seed, w)
    xs = [v.co.x for v in mesh.vertices]
    on_the_ground(mesh, w * 0.29, -(min(xs) + max(xs)) / 2)


def bush_mesh(kind, seed, w):
    s = Shape("bush", seed)
    leaf = leaves.tones("deep" if kind in ("flower", "rose") else kind)
    half = (w * 0.52, w * 0.30, w * 0.47)
    lobes = leaves.crown(s, half, w * 0.13, leaf, 17, (0.055, 0.080), 0.47, 6200)
    if kind in ("flower", "rose"):
        colors = P.ROSES if kind == "rose" else P.FLOWER_MIX
        spots = leaves.on_top(s, lobes, 14, 0.125, -0.1)
        # None so low that the ground would cut it.
        for i, (at, out) in enumerate(spot for spot in spots if spot[0][2] > 0.07):
            bloom(s, at, out, colors[i % len(colors)], 0.050)
    return s.mesh()
