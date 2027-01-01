"""The mount from the road in, our eye low (scenery/paint/peaks.ts). From down
there the two lowest shelves show their tops; of the higher ones only the
front edge is seen."""
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=1.29)
# The urn, off at the picture's edge, through a long lens, or its round mouth
# leans over; from high enough to see the web across it.
URN = PanelCamera(eye=1.29, focal=11600, horizon=-1440)
VIEWS = {"panel": PANEL, "urn": URN}
WINDOWS = {"urn": (0, 420, 0, 900)}


def across(unit, away, camera=PANEL):
    return camera.spot(unit, away)[0]


def high(row, away, camera=PANEL):
    """How high a thing so far off is that shows on this row."""
    return camera.eye + (camera.horizon - row) * away / camera.focal
