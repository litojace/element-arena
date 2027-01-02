"""Where the comic's camera stands: in the middle of the room, low."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
WALL = 7.6  # how far ahead the back wall is


def across(unit, away=WALL):
    """Where a place across the picture is, so far ahead."""
    return float(PANEL.spot(unit, away)[0])
