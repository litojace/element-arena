"""The cotton clouds that drift over the far picture: the trail map's puffs,
heaped on one level foot, as fair weather clouds are."""
import math

import trailkit  # noqa: F401
import kit
import model
from camera import FAR
from camera import UNIT
from kinds import SOFT

# Each: across and down the picture, how wide (in the kit's units, 100 of the
# picture's), how many puffs, how flat.
CLOUDS = ((300, 205, 3.0, 26, 0.62), (985, 165, 3.7, 30, 0.60), (1560, 268, 2.0, 16, 0.6), (2190, 185, 3.9, 32, 0.62), (2760, 290, 2.1, 16, 0.55), (3370, 160, 3.3, 28, 0.62))


def cloud(i, x, row, wide, puffs, flat):
    """Big puffs in the middle, small ones to both ends, every foot level."""
    s = kit.Shape(f"cloud{i}", i)
    s.use(kit.painted("cloud", "#fff8ee", rough=1, mottle=0.02, bump=0.0, worn=0, vary=0, glow=0.10))
    r = s.rnd
    row_of_feet = [(-1 + 2 * (k + 0.5) / 9, 0.0) for k in range(9)]
    heap = [(r.gauss(0, 0.36), r.uniform(0.2, 1.0)) for _ in range(puffs)]
    lean = r.uniform(-0.25, 0.25)  # its top stands a little to one side
    for u, up in row_of_feet + heap:
        u = max(-0.92, min(0.92, u))
        body = math.cos((u - lean * (1 - abs(u))) * math.pi / 2) ** 0.8
        q = (0.045 + 0.085 * body) * wide * r.uniform(0.85, 1.15)
        s.ball((u * wide * 0.46, r.uniform(-0.15, 0.15) * wide, q * 0.7 + up * body * 0.27 * flat * wide), q, (1.15, 1, 0.82), 4, 0.2)
    y = 60.0
    kit.stand(s.mesh(), (x, y, (400 - row) / UNIT / FAR.cos - y * FAR.sin / FAR.cos), index=SOFT)


class Flat:
    """The trail's own camera for a far land, level enough for clouds."""

    def set_up(self, window, scale):
        model.look(FAR, window, scale)


def build(camera, look_only=False):
    for i, (x, row, wide, puffs, flat) in enumerate(CLOUDS):
        cloud(i + 3, x / 100, row, wide, puffs, flat)
    model.sun()
    model.sky()
    kit.bpy.context.scene.cycles.max_bounces = 3
    return Flat()
