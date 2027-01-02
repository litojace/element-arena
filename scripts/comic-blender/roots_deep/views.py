"""Where the comic's camera stands under the ground: the eye line the painters
gave the hall (scenery/roots-frame.ts HALL), with everyone as tall as they are
in the other places."""
from panel_camera import PanelCamera

PANEL = PanelCamera(eye=0.83, horizon=432.0)
VIEWS = {"panel": PANEL}
ROOF = 2.04          # how high the slabs overhead lie
LAMP = (0.0, 10.0, 0.55)   # the one light low over the hall's floor (HALL.light), before the Spire


def world(unit, row, away):
    """The place in the land that shows here, so far away."""
    x, y = PANEL.spot(unit, away)
    return x, y, PANEL.eye - (row - PANEL.horizon) * away / PANEL.focal


def lying(unit, row, z=0.0):
    """The same for something that lies this high over the floor."""
    return world(unit, row, PANEL.away_at(row, z))
