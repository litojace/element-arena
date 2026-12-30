"""The night of the finale: a low moon from the west, blue shade, and the
moonbeams that fall through the hall's cracked roof."""
import math

import bpy
from mathutils import Vector

import kit
import model
from camera import GROUND, UNIT
from kinds import GLASS

from . import palette as P
from .cut import high

# Where a beam comes through the roof, how wide, where it lands (x, row), how
# far across its pool is, how strong.
BEAMS = ((2076, 30, 2214, 566, 210, 1.0), (2150, 12, 2300, 640, 110, 0.7), (2560, 18, 2690, 560, 130, 0.72),
         (2801, 26, 2936, 520, 170, 0.85), (3187, 14, 3306, 560, 110, 0.6), (3830, 16, 3968, 580, 130, 0.65))


def night():
    model.sun(way=(0.74, 0.16, -0.66), energy=1.55, colour=P.MOON, angle=0.06)
    model.sky("#7384d8", 0.50)


def _air(power):
    """Light in the air: strongest in the middle of a beam, gone at its foot."""
    m = kit.D.materials.new("moonbeam")
    n = kit.Nodes(m)
    at = n.add("SeparateXYZ", {0: n.add("Attribute", attribute_name="tint").outputs["Vector"]})
    across = n.math("SUBTRACT", 1.0, n.math("ABSOLUTE", n.math("SUBTRACT", n.math("MULTIPLY", at.outputs[0], 2.0), 1.0)))
    soft = n.math("POWER", across, 1.3)
    fall = n.math("MULTIPLY", n.ramp(at.outputs[1], 1.0, 0.72, 0, 1), n.ramp(at.outputs[1], 0.0, 0.15, 0.75, 1))
    n.set("Base Color", (0, 0, 0, 1))
    n.set("Specular IOR Level", 0.0)
    n.set("Emission Color", kit.linear(P.MOON))
    n.set("Emission Strength", 1.0)
    n.set("Alpha", n.math("MULTIPLY", n.math("MULTIPLY", soft, fall), 0.30 * power))
    return m


def beam(x, wide, lands, row, across, power):
    import numpy as np
    y = GROUND.y_at(row)
    top = high(-30, y)
    rows, tint = [], []
    for j in range(13):
        v = j / 12
        mid, half = (x + (lands - x) * v) / UNIT, (wide * 0.7 + (across * 0.36 - wide * 0.7) * v) / UNIT
        for i in range(9):
            u = i / 8
            rows.append((mid + (u - 0.5) * 2 * half, y, top * (1 - v) + 0.02 * v))
            tint.append((u, v, 0, 1))
    k = np.arange(12)[:, None] * 9 + np.arange(8)[None]
    faces = np.stack([k, k + 1, k + 10, k + 9], -1).reshape(-1, 4)
    kit.stand(kit.raw_mesh("beam", np.array(rows, np.float32), faces, _air(power), np.array(tint, np.float32)), (0, 0, 0), index=GLASS).visible_shadow = False
    spot = bpy.data.lights.new("moonbeam", "SPOT")
    spot.energy, spot.color, spot.shadow_soft_size, spot.spot_blend = 900 * power, kit.linear(P.MOON)[:3], 0.05, 0.9
    from_, to = Vector((x / UNIT, y, top)), Vector((lands / UNIT, y, 0))
    spot.spot_size = 2 * math.atan(across / UNIT * 0.62 / (to - from_).length)
    o = bpy.data.objects.new("moonbeam", spot)
    o.location, o.rotation_euler = from_, (to - from_).to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.collection.objects.link(o)


def moonbeams():
    for b in BEAMS:
        beam(*b)
