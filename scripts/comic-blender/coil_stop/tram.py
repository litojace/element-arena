"""The tram on its own (coilworks-tram), lit, its pole up at the wire: it
comes in along the track behind the platform."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town.tram_car import car
from kinds import THING
from lantern_yard.lamps import glow

from . import platform
from .stop import WIRE
from .views import PANEL, RAIL

WIDE, TALL, FOOT = 850, 520, 48            # the picture's box in the frame's units; its wheels over the box's foot
BOX = (1800 - WIDE // 2, RAIL + FOOT - TALL, WIDE, TALL)
TIP = (0.84, 1.31)                         # its pole's end on the car's own scale; on the wire, so that sets how large it is


def build(camera, look_only=False):
    away = PANEL.away_at(RAIL)
    k = (RAIL - WIRE) * away / PANEL.focal / TIP[1]
    kit.stand(car(tip=TIP), (0, away, 0), k, index=THING)
    for x in (-0.7 * k, 0.7 * k):
        glow((x, away - 0.7 * k, 0.45 * k), 8, "#ffbe68", 0.3)
    kerb = platform.kerb()
    for down in range(8):                      # what the platform hides of it stays see-through
        kit.stand(kerb, (0, 0, -0.10 * down), index=THING).is_holdout = True
    STORM.light()
    return camera
