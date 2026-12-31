"""Where the fishing close-up is seen from (apps/client/src/plaza/fight/
scene-frame.ts): an eye close over the water, looking level across the pond, so
the horizon lies on row HY and what stands upright stays upright. Things are
placed by the column and row of the picture they stand on."""
import math

import plazakit  # noqa: F401
import bpy

WIDE, TALL, HY = 2560, 1067, 320
FAR = 1700.0      # the picture's px to a unit, one unit away
BANK_ROW = 342    # the row the far bank's foot lies on
BANK = 14.0       # how far away that is
EYE = (BANK_ROW - HY) * BANK / FAR  # how high the eye is over the water


def away(row):
    """How far away the water on this row is."""
    return EYE * FAR / (row - HY)


def across(col, y):
    return (col - WIDE / 2) * y / FAR


def on_water(col, row):
    """The spot on the water under a point of the picture, and how big one px
    is there."""
    y = away(row)
    return (across(col, y), y, 0.0), y / FAR


# The lawn climbs from the bank: `up` px above the horizon, so far away.
STEP = 0.09


def lawn_at(up):
    y = BANK + STEP * (up + BANK_ROW - HY)
    return y, EYE + up * y / FAR


def on_lawn(col, up):
    y, z = lawn_at(up)
    return (across(col, y), y, z), y / FAR


def look(scale):
    s = bpy.context.scene
    cam = bpy.data.cameras.new("eye")
    cam.sensor_fit, cam.sensor_width = "HORIZONTAL", 36.0
    cam.lens = 36.0 * FAR / WIDE
    cam.shift_y = -(TALL / 2 - HY) / WIDE
    cam.clip_start, cam.clip_end = 0.02, 400
    o = bpy.data.objects.new("eye", cam)
    o.location, o.rotation_euler = (0, 0, EYE), (math.pi / 2, 0, 0)
    s.collection.objects.link(o)
    s.camera = o
    s.render.resolution_x, s.render.resolution_y = round(WIDE * scale), round(TALL * scale)
    s.render.resolution_percentage = 100
