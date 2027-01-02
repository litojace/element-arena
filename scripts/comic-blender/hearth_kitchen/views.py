"""The kitchen's eye level and its far wall (scenery/paint/hearthhollow-kitchen):
places on the wall are the picture's own units."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
FLOOR, CEILING = 639, 50     # the rows where the wall ends
AWAY = PANEL.away_at(FLOOR)
UNIT = AWAY / PANEL.focal
MADE = 1.9                   # hearth_town builds its walls small: this much larger here


def to(unit):
    return (unit - 1800) * UNIT


def up(row):
    return (FLOOR - row) * UNIT


def spot(unit, row):
    """The floor's (x, y) there, and what one of the picture's units is."""
    y = PANEL.away_at(row)
    return (unit - 1800) * y / PANEL.focal, y, y / PANEL.focal


# From where, to where the evening comes in at the door.
DOOR_LIGHT = ((to(2500), AWAY + 0.30, 1.75), (to(2500) - 0.5, AWAY - 2.6, 0.0))
