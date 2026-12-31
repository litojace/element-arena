"""Where the comic's camera stands over Pillarfoot's well: high, looking down
over its rim at whoever leans in from the far side. The picture is pressed
flat (`squash`), so the well's mouth stays as low an oval as the panels were
drawn for (scenery/paint/well.ts, MOUTH) while the eye still reaches its bed."""
import math
from dataclasses import dataclass

import bpy

from panel_camera import FOCAL, TALL, WIDE

MOUTH_ROW, MOUTH_HALF = 810.0, 1010.0
RADIUS = 0.75                                  # the well's mouth, its rim at z = 0


@dataclass(frozen=True)
class OverTheRim:
    """Looks at the middle of the well's mouth from `away`, `down` radians
    below level; it shows on `row`."""
    focal: float = FOCAL
    down: float = math.radians(66)
    squash: float = 0.37
    row: float = MOUTH_ROW

    @property
    def away(self):
        return self.focal * RADIUS / MOUTH_HALF

    def seen(self, x, y, z):
        """The picture's (unit, row) of a point, and how far it is."""
        c, s = math.cos(self.down), math.sin(self.down)
        ahead = self.away + y * c - z * s
        up = y * s + z * c
        return WIDE / 2 + self.focal * x / ahead, self.row - self.squash * self.focal * up / ahead, ahead

    def set_up(self, window, scale):
        s = bpy.context.scene
        cam = bpy.data.cameras.new("cam")
        cam.type, cam.sensor_fit = "PERSP", "HORIZONTAL"
        cam.lens = cam.sensor_width * self.focal / WIDE
        cam.shift_y = (self.row - TALL / 2) / self.squash / WIDE
        cam.clip_start, cam.clip_end = 0.01, 2000
        o = bpy.data.objects.new("cam", cam)
        o.location = (0, -self.away * math.cos(self.down), self.away * math.sin(self.down))
        o.rotation_euler = (math.pi / 2 - self.down, 0, 0)
        s.collection.objects.link(o)
        s.camera = o
        r = s.render
        r.resolution_x, r.resolution_y, r.resolution_percentage = round(WIDE * scale), round(TALL * scale), 100
        r.pixel_aspect_x, r.pixel_aspect_y = 1.0, 1 / self.squash
        x0, x1, r0, r1 = window
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x = x0 / WIDE, x1 / WIDE
        r.border_min_y, r.border_max_y = 1 - r1 / TALL, 1 - r0 / TALL


VIEWS = {"panel": OverTheRim()}
