"""The battle's camera and sun, as Blender's.

The game draws a ground circle `ground` (0.65) as tall as it is wide: that is
a camera without vanishing points looking down by asin(0.65). A picture is
measured in world px (the game's own), 100 of them one Blender unit; the
court's front edge lies at y = 0, x runs right, y away from us, z up.
"""
import json
import math

import tools  # noqa: F401
from camera import UNIT, Camera


class Lens(Camera):
    def __init__(self, plan):
        super().__init__(math.asin(plan["ground"]), plan["height"])
        self.plan = plan

    def spot(self, px, py):
        """The ground under a world px."""
        return px / UNIT, self.y_at(py)

    def pixel(self, x, y, z=0.0):
        return x * UNIT, self.row(y, z)

    def sun_way(self):
        """Which way the light falls, for a thing z px tall on the screen to
        throw its shadow (sun.x, sun.y) times z from its foot."""
        s = self.plan["sun"]
        return s["x"] * self.cos, -s["y"] * self.cos / self.sin, -1.0


def load(work):
    with open(f"{work}/plan.json") as f:
        return Lens(json.load(f))
