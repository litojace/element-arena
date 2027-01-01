"""A den's camera and its measures. Everything is laid out in the drawing's
own units (apps/client/src/lobby-dens: 1600 x 720, drawn out to x -400..2000,
y -300..1000), and this turns them into the world.

The camera is level and stands where today's floors already say it does: their
boards run to (800, 369), and at this focal length the round rug under the
party (floors.ts, themes/poster/lobby-dens.css .den-rug) is a true circle. A
champion on the rug is about one Blender unit tall; so is one at the wall.
"""
import math
from dataclasses import dataclass

import comickit  # noqa: F401
import bpy
from kit import Shape
from mathutils import Vector

MIDDLE, HORIZON = 800.0, 369.0
FOCAL = 1365.0   # drawing units one Blender unit takes, one unit away
EYE = 0.65
FOOT_ROW = 460.0  # where the wall meets the floor
WALL = FOCAL * EYE / (FOOT_ROW - HORIZON)  # how far away the wall is
UNIT = WALL / FOCAL  # one drawing unit, on the wall


def across(u):
    """The world's x of a place on the wall."""
    return (u - MIDDLE) * UNIT


def up(row):
    """The world's height of a row on the wall."""
    return EYE - (row - HORIZON) * UNIT


def floor(u, row):
    """The world's (x, y) of a place on the floor."""
    away = FOCAL * EYE / (row - HORIZON)
    return (u - MIDDLE) / FOCAL * away, away


def seen(x, y, z):
    """Where a point of the world shows: (across, row)."""
    return MIDDLE + FOCAL * x / y, HORIZON - FOCAL * (z - EYE) / y


def pin(shape, u, row, out=0.0, turn=0.0):
    """What `shape` builds next goes on the wall, in drawing units from where
    (u, row) shows: x to the right, y away from us, z up; `out` in front of
    the wall, turned by `turn` against a clock's hands."""
    away = WALL - out * UNIT
    unit = away / FOCAL
    return shape.move(((u - MIDDLE) * unit, away, EYE - (row - HORIZON) * unit), (0, -turn, 0), unit)


def light_sits(shape, point, place, what, slack=1.5):
    """Stops the render where the Lobby's own light `what`, drawn at `place`
    (modeled/<den>.json), would not lie on its thing: at `point`, in the units
    `shape` is built in. A thing off the plane it is pinned to shows off its
    number, further the further it is from the room's axis."""
    u, row = seen(*(shape.m @ Vector(point)))
    if math.hypot(u - place["x"], row - place["y"]) > slack:
        raise ValueError(f"{what}: modeled/*.json has it at ({place['x']}, {place['y']}), its thing shows at ({u:.0f}, {row:.0f})")


def facing(u):
    """The turn about its own upright that squares a thing at u to our eye."""
    return -math.atan((u - MIDDLE) / FOCAL)


def on_wall(name, u, row, seed=1, out=0.0):
    """A thing under construction there."""
    return pin(Shape(name, seed), u, row, out)


@dataclass(frozen=True)
class Window:
    """What one picture shows, in drawing units."""
    x0: float
    x1: float
    r0: float
    r1: float

    def __iter__(self):
        return iter((self.x0, self.x1, self.r0, self.r1))


def look(window, scale):
    """Points Blender's camera at a window of the drawing."""
    x0, x1, r0, r1 = window
    wide = x1 - x0
    s = bpy.context.scene
    cam = bpy.data.cameras.new("cam")
    cam.type, cam.sensor_fit = "PERSP", "HORIZONTAL"
    cam.lens = cam.sensor_width * FOCAL / wide
    cam.shift_x = ((x0 + x1) / 2 - MIDDLE) / wide
    cam.shift_y = (HORIZON - (r0 + r1) / 2) / wide
    cam.clip_start, cam.clip_end = 0.01, 1000
    o = bpy.data.objects.new("cam", cam)
    o.location, o.rotation_euler = (0, 0, EYE), (math.pi / 2, 0, 0)
    s.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = round(wide * scale), round((r1 - r0) * scale)
    s.render.resolution_percentage = 100
