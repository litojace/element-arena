"""Teahouse Row's eye level and its kerb (paint/gardens-street.ts: EYE, KERB)."""
from panel_camera import PanelCamera

PANEL = PanelCamera(horizon=470.0)
VIEWS = {"panel": PANEL}
KERB_ROW = 668
KERB = PANEL.away_at(KERB_ROW)   # how far away the kerb's foot is
UNIT = KERB / PANEL.focal        # what one of the picture's units is there


def across(unit, away=KERB):
    return (unit - 1800) * away / PANEL.focal
