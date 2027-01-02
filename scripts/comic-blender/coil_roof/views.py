"""The roof as the comic sees it: level with it, a little over its crown."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
EAVE, CROWN = (5.5, 826), (7.0, 640)                        # how far away, on which row


def up(row, away):
    """The height that shows on this row that far away."""
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal


def at(unit, row, away):
    return PANEL.spot(unit, away)[0], away, up(row, away)
