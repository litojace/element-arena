"""The yard after the fight, only Duskveil's lantern burning, hung on the far
left post: what its light adds (lamplight.py). The lantern itself stays the
game's own picture (YARD_LIGHTS.lantern, scenery/gardens-lights.ts)."""

from . import court, lamps
from .views import PANEL

AT = (1390, 575)  # its middle in the picture


def build(camera, look_only=False):
    court.court()
    lamps.stand(False)
    away = PANEL.away_at(664) - 0.60  # before its post, so that its pool lies where Inkpurr stands
    lamps.glow((PANEL.spot(AT[0], away)[0], away, PANEL.eye - (AT[1] - PANEL.horizon) * away / PANEL.focal), 150)
    return camera
