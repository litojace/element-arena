"""How the night map looks at the Spire: from above at a slant and without
perspective, as the world map the player flies over does
(scripts/world-map-paint/scene.py), measured in the comic's frame."""
import math
from dataclasses import dataclass

import bpy
from panel_camera import TALL, WIDE

SIZE = 22.5                # units of the frame to one of the tower's own
MIDDLE, FOOT = 1800, 540   # where the tower's middle stands on the map


@dataclass(frozen=True)
class MapCamera:
    """The tower's foot is the world's origin and shows at (MIDDLE, FOOT)."""
    slant: float = math.radians(43)

    def set_up(self, window, scale):
        """Points Blender's camera; only `window` (x0, x1, row0, row1) renders."""
        s = bpy.context.scene
        cam = bpy.data.cameras.new("cam")
        cam.type, cam.sensor_fit = "ORTHO", "HORIZONTAL"
        cam.ortho_scale = WIDE / SIZE
        cam.shift_x, cam.shift_y = (WIDE / 2 - MIDDLE) / WIDE, (FOOT - TALL / 2) / WIDE
        cam.clip_end = 400
        o = bpy.data.objects.new("cam", cam)
        o.location = (0, -60 * math.cos(self.slant), 60 * math.sin(self.slant))
        o.rotation_euler = (math.pi / 2 - self.slant, 0, 0)
        s.collection.objects.link(o)
        s.camera = o
        r = s.render
        r.resolution_x, r.resolution_y, r.resolution_percentage = round(WIDE * scale), round(TALL * scale), 100
        x0, x1, r0, r1 = window
        r.use_border = r.use_crop_to_border = True
        r.border_min_x, r.border_max_x = x0 / WIDE, x1 / WIDE
        r.border_min_y, r.border_max_y = 1 - r1 / TALL, 1 - r0 / TALL


VIEWS = {"panel": MapCamera()}
