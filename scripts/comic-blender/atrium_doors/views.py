"""Straight at them. The wall meets the marble on row 643; everything is the
comic's own, its light's too (scenery/paint/atrium-doors.ts), at BACK's size."""
from panel_camera import PanelCamera

PANEL = PanelCamera()
VIEWS = {"panel": PANEL}
BACK, MIDDLE = 0.86, 1800
FOOT = 748 * BACK
AWAY = PANEL.away_at(FOOT)
K = AWAY / PANEL.focal                       # a picture unit on the wall, in Blender


def wall(off, row):
    """A point of the wall: so far from the middle, on that row (its painter's own)."""
    return off * BACK * K, PANEL.eye + (PANEL.horizon - row * BACK) * K


def foot(off, row):
    """Where a thing stands whose foot shows there, and a picture unit's size there."""
    away = PANEL.away_at(row * BACK)
    return off * BACK * away / PANEL.focal, away, BACK * away / PANEL.focal
