"""Where and when the breaker happens: seconds from the moment its lip comes
down (0), places in the panel camera's world (panel_camera.py)."""
import math

import numpy as np

import trailkit  # noqa: F401
from panel_camera import PanelCamera

PANEL = PanelCamera()
# Tidefin's feet stand on row 657, 251 units left of the picture's middle
# (chapter-2-wreck.ts, on a phone's panel): the lip comes down on them.
AWAY = PANEL.away_at(657)
HIT = np.array(PANEL.spot(1800 - 251, AWAY))
# The wave runs in from the sea on the right, across and toward us.
TURN = math.radians(40)
AHEAD = np.array([-math.cos(TURN), -math.sin(TURN)])
ALONG = np.array([math.sin(TURN), -math.cos(TURN)])  # its crest, from far to near
HIGH = 1.95  # its height as it breaks; a champion is about 1


def place(along, ahead):
    """The world's x and y of a point so far along the crest from where it
    hits, and so far ahead of there."""
    along, ahead = np.asarray(along)[..., None], np.asarray(ahead)[..., None]
    at = HIT + along * ALONG + ahead * AHEAD
    return at[..., 0], at[..., 1]
