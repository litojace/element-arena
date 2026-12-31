"""Straight at the front; its foot on row 747. `wall(u, row)` is where a point
of the picture lies on it."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
FOOT = 747
AWAY = PANEL.away_at(FOOT)
K = AWAY / PANEL.focal     # Blender units to one of the picture's, on the wall


def wall(unit, row):
    return (unit - 1800) * K, PANEL.eye + (PANEL.horizon - row) * K
