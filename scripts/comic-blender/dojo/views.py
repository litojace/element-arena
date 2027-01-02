"""One look at it. Things are laid out in the comic's picture units
(scenery/paint/dojo.ts). The deck is level ground; the garden lies lower."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
DOME = 2650                                  # scenery/dojo-places.ts DOME_X
DECK_END = PANEL.away_at(672)
LOW = -0.12                                  # the garden, under the boards


def garden(unit, row):
    """A place in the garden whose foot shows there, and a unit's size there."""
    away = PANEL.away_at(row, LOW)
    x, y = PANEL.spot(unit, away)
    return x, y, away / PANEL.focal


FENCE = dict(foot=622, top=478)
