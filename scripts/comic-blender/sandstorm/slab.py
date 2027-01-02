"""A flat-topped rock to stand on or behind, cut out as a thing of its own
(sandstorm-rock, by pictures.py's CUT)."""
from peaks_hours import DUSK
from red_rock import Beds, Block, block

from .views import PANEL

ACROSS, FOOT, WIDE = 1800, 800, 530


def build(camera, look_only=False):
    away = PANEL.away_at(FOOT)
    x, half = PANEL.spot(ACROSS, away)[0], WIDE / 2 * away / PANEL.focal
    block(Block(x - half, x + half, away, 1.4, 0.36, 961), Beds(961, 0.085, 0.4), 0.006)
    DUSK.light()
    return camera
