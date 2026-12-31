"""That evening from farther along: one hammock in the middle, empty, and only
Lumoth's light, low beside it (shade-dusk; scenery/shade-dusk-places.ts)."""
import trailkit  # noqa: F401
import bpy
from lantern_yard.lamps import glow

from promenade_hours import SHADE_DUSK

from . import hammock, roofed
from .views import PANEL

MINE, NEXT = (1730, 2410, 380), (3070, 3750, 380)
COLOURS = ("#a98fd6", "#f3e9f6")
LUMOTH = (1520, 610, 780)            # across, the row it glows on, the row it stands on


def light():
    away = PANEL.away_at(LUMOTH[2])
    x, y = PANEL.spot(LUMOTH[0], away)
    glow((x, y, PANEL.eye + (PANEL.horizon - LUMOTH[1]) * away / PANEL.focal), 44, "#ffb45c", 0.10)
    lamp = bpy.data.objects["lamp"]
    lamp.visible_glossy = lamp.visible_camera = False
    SHADE_DUSK.light()


def build(camera, look_only=False):
    roofed.stand(True)
    hammock.stand(*MINE, COLOURS, "far")
    hammock.stand(*NEXT, COLOURS)
    light()
    return camera
