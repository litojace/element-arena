"""The stair from the lower deck, its lights out; `foot(lit)` with so many of
its flights alight."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import decking, sheen
from coil_town.switch_lever import lever
from kinds import THING

from . import stair, wall
from .views import CLIMB, PANEL, at

LEVER = (1090, 744, 225)                    # across, its foot's row, how tall it shows


def foot(lit):
    _, far, _ = at(0, 0, 6 * stair.GOING, CLIMB)
    decking.lay((-9, 9, 4.2, far + 0.05), keep=lambda x, y: abs(x) < y * 0.66 + 1.0)
    wall.stand(CLIMB)
    stair.stand(CLIMB, stair.FLIGHTS[lit - 1][1] if lit else 0)
    unit, row, tall = LEVER
    away = PANEL.away_at(row)
    k = tall * away / PANEL.focal / 0.90
    kit.stand(lever(1), (*PANEL.spot(unit, away + 0.18 * k), 0), k, index=THING, mirror=True)
    sheen.under(STORM, PANEL)


def build(camera, look_only=False):
    foot(0)
    return camera
