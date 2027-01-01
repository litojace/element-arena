"""Inside the teahouse: its eye level and its far wall
(paint/gardens-teahouse.ts: FLOOR, LINTEL, CEILING, BAY)."""
from panel_camera import PanelCamera

PANEL = PanelCamera(horizon=360.0)
VIEWS = {"panel": PANEL}
FLOOR, LINTEL, CEILING, BAY = 640, 214, 74, 300
AWAY = PANEL.away_at(FLOOR)
UNIT = AWAY / PANEL.focal
to = lambda unit: (unit - 1800) * UNIT
up = lambda row: (FLOOR - row) * UNIT


def spot(unit, row):
    """The floor's (x, y) there, and what one of the picture's units is."""
    y = PANEL.away_at(row)
    return (unit - 1800) * y / PANEL.focal, y, y / PANEL.focal
