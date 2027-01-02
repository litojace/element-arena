"""A flat-topped rock to stand on or behind, cut out as a thing of its own
(sandstorm-rock, by pictures.py's CUT)."""
from peaks_hours import DUSK
from red_rock import Beds, Block, block

from .views import ROCK

ACROSS, FOOT, WIDE = 1800, 800, 530
DEEP = 1.7  # room on its top for two feet, one behind the other


def build(camera, look_only=False):
    away = ROCK.away_at(FOOT)
    x, half = ROCK.spot(ACROSS, away)[0], WIDE / 2 * away / ROCK.focal
    block(Block(x - half, x + half, away, DEEP, 0.36, 961, near=True), Beds(961, 0.085, 0.4), 0.006)
    DUSK.light()
    return ROCK
