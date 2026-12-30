"""The trail's camera in Blender (trail/paint/trail-camera.ts is its other
half): a raised three-quarter view without vanishing points, so the land can
run on as wide as a chapter needs. What lies farther off is drawn smaller by
the layout's own depth scale and paler by its haze.

A picture is measured in the layout's painting units; 100 of them are one
Blender unit. x runs right, y away from us, z up; the ground's y = 0 lies at
the picture's row ROAD_ROW.
"""
import math

UNIT = 100.0
ROAD_ROW = 600.0
# How far the ground camera looks down, and the far land's, seen lower.
GROUND_TILT, FAR_TILT = math.radians(22), math.radians(9)


class Camera:
    def __init__(self, tilt, row0=ROAD_ROW):
        self.tilt, self.row0 = tilt, row0
        self.sin, self.cos = math.sin(tilt), math.cos(tilt)

    def row(self, y, z=0.0):
        """The picture's row that a point of the world falls on."""
        return self.row0 - UNIT * (y * self.sin + z * self.cos)

    def y_at(self, row, z=0.0):
        """How far away the point at height z on this row lies."""
        return ((self.row0 - row) / UNIT - z * self.cos) / self.sin

    def tall(self, units):
        """The height that shows as so many painting units."""
        return units / UNIT / self.cos


GROUND = Camera(GROUND_TILT)
# The far land's y = 0 lies where the near hills already hide it.
FAR = Camera(FAR_TILT, 400.0)
