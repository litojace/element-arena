"""A comic panel's camera: true perspective, eye low and near, held level so
that whatever stands stays upright.

A picture is measured in the frame's units (scenery/vale-frame.ts FRAME:
3600 x 900); a champion is about one Blender unit tall. x runs right, y away
from us, z up.
"""
import math
from dataclasses import dataclass, replace

import bpy
import numpy as np

WIDE, TALL = 3600, 900
FOCAL = 2900.0       # how many units one Blender unit takes at one unit away
HORIZON_ROW = 504.0  # vale-frame.ts HORIZON


@dataclass(frozen=True)
class PanelCamera:
    x: float = 0.0
    y: float = 0.0
    eye: float = 0.65      # the eye line passes a champion's chest
    turn: float = 0.0      # to the left, in radians
    focal: float = FOCAL
    horizon: float = HORIZON_ROW

    def small(self, k):
        """The same view of a world built k times as large: what lies far
        away is built small and near, at the size the kit's grain is made for."""
        return replace(self, x=self.x * k, y=self.y * k, eye=self.eye * k)

    def spot(self, unit, away):
        """The world's (x, y) at a place across the picture, so far ahead."""
        side = (unit - WIDE / 2) / self.focal * away
        c, s = math.cos(self.turn), math.sin(self.turn)
        return self.x + side * c - away * s, self.y + side * s + away * c

    def away_at(self, row, z=0.0):
        """How far ahead level ground at height z shows on this row."""
        return self.focal * (self.eye - z) / (row - self.horizon)

    def seen(self, x, y, z):
        """The picture's (unit, row) of points of the world, and how far."""
        c, s = math.cos(self.turn), math.sin(self.turn)
        dx, dy = np.asarray(x) - self.x, np.asarray(y) - self.y
        side, away = dx * c + dy * s, -dx * s + dy * c
        return WIDE / 2 + self.focal * side / away, self.horizon + self.focal * (self.eye - np.asarray(z)) / away, away

    def set_up(self, window, scale):
        """Points Blender's camera; only `window` (x0, x1, row0, row1) renders."""
        s = bpy.context.scene
        cam = bpy.data.cameras.new("cam")
        cam.type, cam.sensor_fit = "PERSP", "HORIZONTAL"
        cam.lens = cam.sensor_width * self.focal / WIDE
        cam.shift_y = (self.horizon - TALL / 2) / WIDE
        cam.clip_start, cam.clip_end = 0.01, 2000
        o = bpy.data.objects.new("cam", cam)
        o.location, o.rotation_euler = (self.x, self.y, self.eye), (math.pi / 2, 0, self.turn)
        s.collection.objects.link(o)
        s.camera = o
        r = s.render
        r.resolution_x, r.resolution_y, r.resolution_percentage = round(WIDE * scale), round(TALL * scale), 100
        x0, x1, r0, r1 = window
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x = x0 / WIDE, x1 / WIDE
        r.border_min_y, r.border_max_y = 1 - r1 / TALL, 1 - r0 / TALL
