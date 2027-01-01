"""Mesas across the canyon in the last light (sandstorm-far)."""
from peaks_hours import DUSK
from red_rock import Beds, Block, block, sand

from .views import PANEL

AWAY = 62.0
# From, to (across the picture), the row of its top, how much farther it stands.
MESAS = ((905, 1290, 366, 0), (560, 1000, 436, 6), (1280, 1700, 452, 10), (1735, 2000, 400, 4), (1960, 2300, 452, 12), (2225, 2610, 340, 0), (2560, 3100, 444, 8))


def build(camera, look_only=False):
    beds = Beds(921, 1.05, 8)
    for i, (a, b, row, back) in enumerate(MESAS):
        away = AWAY + back
        block(Block(PANEL.spot(a, away)[0], PANEL.spot(b, away)[0], away, 7.0, camera.eye + (camera.horizon - row) * away / camera.focal, 21 + i), beds, 0.045)
    sand(11.0, 90.0)
    DUSK.light()
    return camera
