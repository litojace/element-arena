"""The fair weather clouds that drift over the far picture, made of fog
(fog.py): puffs heaped on one level foot. Each stands facing us, its map of
heights being how far it swells toward us."""
import math
import random

import trailkit  # noqa: F401
import bpy
import fog
import model
import numpy as np
from camera import FAR
from camera import UNIT

# Each: across and down the picture (its foot), how wide (in the kit's units,
# 100 of the picture's), how many puffs, how flat.
CLOUDS = ((300, 205, 3.0, 26, 0.62), (985, 165, 3.7, 30, 0.60), (1560, 268, 2.0, 16, 0.6), (2190, 185, 3.9, 32, 0.62), (2760, 290, 2.1, 16, 0.55), (3370, 160, 3.3, 28, 0.62))
AWAY = 60.0
SIDE = 768      # a map's pixels
ROOMY = 1.5     # a map's side, in widths of its cloud
FOOT = 0.30     # how far up its map a cloud's foot lies
BILLOW = 0.17   # its large bulges, in widths of the cloud
STEEP = 1.3     # how soon it swells above its level foot
ACROSS = 260    # voxels: about one for each point of the picture
VAPOR = fog.Vapor(thick=30.0)


def puffs(seed, wide, many, flat):
    """Big ones in the middle, small ones to both ends, every foot level:
    each across, up and its radius."""
    r = random.Random(seed)
    feet = [(-1 + 2 * (k + 0.5) / 9, 0.0) for k in range(9)]
    heap = [(r.gauss(0, 0.36), r.uniform(0.2, 1.0)) for _ in range(many)]
    lean = r.uniform(-0.25, 0.25)  # its top stands a little to one side
    for u, up in feet + heap:
        u = max(-0.92, min(0.92, u))
        body = math.cos((u - lean * (1 - abs(u))) * math.pi / 2) ** 0.8
        q = (0.045 + 0.085 * body) * wide * r.uniform(0.85, 1.15)
        yield u * wide * 0.46, q * 0.7 + up * body * 0.27 * flat * wide, q


def swelling(heap, side, seed):
    """How far it swells toward us at each point of its map, and below nothing
    outside it, so that the fog ends there; its foot is cut nearly level."""
    at = (np.arange(SIDE, dtype=np.float32) + 0.5) / SIDE * side
    out = np.full((SIDE, SIDE), -side, np.float32)
    for x, up, q in heap:
        d = np.hypot(at[None] - side / 2 - x, at[:, None] - side * FOOT - up)
        out = np.maximum(out, np.where(d < q, np.sqrt(np.maximum(q * q - d * d, 0)), q - d))
    level = np.interp(at, np.linspace(0, side, 9), np.random.default_rng(seed).uniform(-0.012, 0.012, 9)) * side
    return np.minimum(out, (at[:, None] - side * FOOT - level[None]) * STEEP)


def cloud(i, x, row, wide, many, flat):
    side, long = ROOMY * wide, BILLOW * wide
    heights = swelling(puffs(i + 3, wide, many, flat), side, i) / long
    room = fog.Room(long=long, reach=side / long)
    foot = side * FOOT
    box = (-0.72 * wide, foot - 0.10 * wide, 0, 0.72 * wide, foot + 0.60 * wide, float(heights.max() + 0.45) * long)
    o = fog.stand(f"cumulus{i}", fog.picture(f"cumulus{i}", heights), room, box, ACROSS, 0.50, 0.75, VAPOR)
    o.location = (x, AWAY, (400 - row) / UNIT / FAR.cos - AWAY * FAR.sin / FAR.cos - foot)
    o.rotation_euler = (math.pi / 2, 0, 0)


def land():
    """The dim land far below: no sky shines on them from there."""
    bpy.ops.mesh.primitive_plane_add(size=400, location=(18, AWAY, -9))
    o = bpy.context.object
    o.visible_camera = False
    stuff = bpy.data.materials.new("land")
    stuff.use_nodes = True
    stuff.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.10, 0.11, 0.09, 1)
    o.data.materials.append(stuff)


class Flat:
    """The trail's own camera for a far land, level enough for clouds."""

    def set_up(self, window, scale):
        model.look(FAR, window, scale)


def build(camera, look_only=False):
    for i, (x, row, wide, many, flat) in enumerate(CLOUDS):
        cloud(i, x / 100, row, wide, many, flat)
    land()
    model.sun()
    model.sky()
    return Flat()
