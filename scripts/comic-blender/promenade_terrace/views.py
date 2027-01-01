"""Straight north over the rail, whose foot is on row 742."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
RAIL = 742
AWAY = PANEL.away_at(RAIL)
K = AWAY / PANEL.focal


def level(row, away):
    """How high a point stands that shows on this row, so far off."""
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal
