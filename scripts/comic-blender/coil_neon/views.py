"""The roof as the comic sees it, straight across to its parapet."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
WALL, CAP = 600, 474                        # the rows of the parapet's foot and of its cap
BACK = PANEL.away_at(WALL)


def spot(unit, row):
    """Where a thing's foot stands, and how large one of the picture's units
    is there."""
    away = PANEL.away_at(row)
    return (*PANEL.spot(unit, away), away / PANEL.focal)


def up(row, away=BACK):
    return PANEL.eye + (PANEL.horizon - row) * away / PANEL.focal
