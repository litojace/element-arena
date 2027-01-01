"""Madame Sunny's doorstep: butter curtains, flowers, a palm (promenade-door)."""
import math

from glass_town import door, front, potted

from promenade_hours import DOORSTEP

from .views import AWAY, K, PANEL, wall

CURTAIN = "#eed592"


def build(camera, look_only=False):
    front.pavement(AWAY)
    front.front(wall, K, AWAY, CURTAIN, clear=door.hides)
    front.shine(wall, AWAY)
    door.door(wall, K, AWAY, CURTAIN, (("#c99450", "#8f6234"), ("#c08a48", "#8f6234"), ("#d09c58", "#94683a")))
    door.flower_box(wall, K, AWAY - 0.06, 2230, 560, 420)
    away = PANEL.away_at(797)
    x, y = PANEL.spot(1288, away)
    potted.stand((x, y, 0), 745 * away / PANEL.focal, 0.3 + math.pi, 5, spread=0.8)  # leaning away from the door, which stays clear
    DOORSTEP.light()
    return camera
