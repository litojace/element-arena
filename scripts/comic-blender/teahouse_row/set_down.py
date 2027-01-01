"""Duskveil's lantern set down on the cobbles among what the copies have moved:
only its light is shipped (gardens-row-lamp; lamplight.py). The lantern itself
is the game's own drawing, laid over this."""
from . import lamps, strays
from .street import night
from .views import PANEL, across

AT = (1220, 826)  # across, the row of its foot


def build(camera, look_only=False):
    strays.place()
    night(gap=strays.OPEN)
    y = PANEL.away_at(AT[1])
    lamps.burn((across(AT[0], y), y, 0.36), 62, size=0.05)
    return camera
