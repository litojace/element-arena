"""Deck units (welcome-deck/layout.ts: x from the screen's middle, up from its
bottom, 390 to a phone's height) in the comic's world.

The camera is chapter 4's on the same deck (heights_airship/views.py): the
painter's metres across and up, and DEEP times as far away, seen through a long
lens, so nothing at the sides is drawn out."""
from dataclasses import dataclass

import comickit  # noqa: F401
import bpy
import math
from kit import Shape
from panel_camera import FOCAL, HORIZON_ROW, TALL, WIDE, PanelCamera

EYE = 0.95
DEEP = FOCAL / 1200
ROUND = 1.3      # how deep a round thing is built, so that it still looks round at the sides
UNIT = TALL / 390  # the comic's units to one of the deck's


@dataclass(frozen=True)
class DeckCamera(PanelCamera):
    eye: float = EYE

    def set_up(self, window, scale):
        """Any window (x0, x1, row0, row1), also past the comic's frame."""
        x0, x1, r0, r1 = window
        wide = x1 - x0
        s = bpy.context.scene
        cam = bpy.data.cameras.new("cam")
        cam.type, cam.sensor_fit = "PERSP", "HORIZONTAL"
        cam.lens = cam.sensor_width * self.focal / wide
        cam.shift_x = ((x0 + x1) / 2 - WIDE / 2) / wide
        cam.shift_y = (self.horizon - (r0 + r1) / 2) / wide
        cam.clip_start, cam.clip_end = 0.01, 2000
        o = bpy.data.objects.new("cam", cam)
        o.location, o.rotation_euler = (self.x, self.y, self.eye), (math.pi / 2, 0, 0)
        s.collection.objects.link(o)
        s.camera = o
        s.render.resolution_x, s.render.resolution_y = round(wide * scale), round((r1 - r0) * scale)
        s.render.resolution_percentage = 100


CAMERA = DeckCamera()


def window(box):
    """A picture's box in deck units, as the camera's window."""
    x0, r1 = WIDE / 2 + box["x"] * UNIT, TALL - box["up"] * UNIT
    return x0, x0 + box["w"] * UNIT, r1 - box["h"] * UNIT, r1


def depth_at(up, high=0.0):
    """How far away a floor at height `high` shows at `up`."""
    return CAMERA.away_at(TALL - up * UNIT, high)


class Place:
    """A spot on a floor, and the size of a deck unit there. What stands on it
    is built in deck units: x to the right, y away from us, z up."""

    def __init__(self, x, up, high=0.0, away=None):
        self.away = away or depth_at(up, high)
        self.x, self.y = CAMERA.spot(WIDE / 2 + x * UNIT, self.away)
        self.z = CAMERA.eye - (TALL - up * UNIT - HORIZON_ROW) * self.away / FOCAL
        self.unit = self.away * UNIT / FOCAL

    @property
    def at(self):
        return self.x, self.y, self.z

    def shape(self, name, seed=1, deep=DEEP):
        """A thing under construction there."""
        return Shape(name, seed).move(self.at, scale=(self.unit, self.unit * deep, self.unit))

    def facing_us(self, name, seed=1):
        """The same, for what is round or has a face: true in depth and turned
        to us, so that it doesn't lean the further it is from the middle."""
        bearing = math.atan2(self.x - CAMERA.x, self.y - CAMERA.y)
        return Shape(name, seed).move(self.at, (0, 0, -bearing), self.unit)

    def spot(self, x, y, z, deep=DEEP):
        """A point of it in the world."""
        return self.x + x * self.unit, self.y + y * self.unit * deep, self.z + z * self.unit
