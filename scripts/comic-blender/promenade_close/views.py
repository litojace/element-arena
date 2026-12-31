"""The same camera as the road's, and where each close thing stands on it:
across, the row of its foot."""
from promenade_east.views import PANEL

VIEWS = {"panel": PANEL}


def foot(across, row):
    away = PANEL.away_at(row)
    return (*PANEL.spot(across, away), 0), away / PANEL.focal
