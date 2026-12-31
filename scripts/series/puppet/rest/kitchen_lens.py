"""Episode 2's kitchen camera that looks along the bench (kitchen/lens.ts), in
cm: its picture's right is the kitchen's lower y, and away from it the lower x."""

import bpy  # noqa: F401 (it brings mathutils)
import film_view
from mathutils import Vector


class KitchenLens:
    def __init__(self, lens: dict):
        self.at = self.world(lens["x"], lens["y"], lens["up"])
        self.focal, self.middle = lens["focal"], lens["middle"]

    @staticmethod
    def world(x: float, y: float, up: float) -> Vector:
        """A place of the kitchen as Blender has it: right, away and up."""
        return Vector((-y, -x, up))

    def pixel(self, at: Vector) -> tuple[float, float]:
        """Of the film's whole picture."""
        off = at - self.at
        return (
            self.middle[0] + self.focal * off.x / off.y,
            self.middle[1] - self.focal * off.z / off.y,
        )

    def on_level(self, pixel, up: float) -> Vector:
        """The place at that height that is seen at a pixel."""
        away = (self.at.z - up) * self.focal / (pixel[1] - self.middle[1])
        return Vector(
            (self.at.x + (pixel[0] - self.middle[0]) * away / self.focal, self.at.y + away, up)
        )

    def camera(self, corner, larger: float, size):
        """What it sees of a piece of its picture, so much larger."""
        middle = [(m - c) * larger for m, c in zip(self.middle, corner, strict=True)]
        return film_view.lens_camera(self.at, self.focal * larger, middle, size)
