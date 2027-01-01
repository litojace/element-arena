"""Through the yard's far gate (yard-gate): the two great magnets close by,
the lever waiting, the stair dark."""
import trailkit  # noqa: F401
import kit
from coil_hours import STORM
from coil_town import cinders, sheen
from coil_town.switch_lever import lever
from coilworks.props import magnet
from kinds import THING
from lantern_yard.lamps import glow

from . import stair, wall
from .views import GATE, PANEL, at

LEVER = (1310, 646, 230)                    # across, its foot's row, how tall it shows
MAGNETS = ((760, 742, 660, ("#d9503f", "#ef8468"), -1), (2840, 742, 660, ("#4a6fd8", "#7ea2f4"), 1))
POOLS = ((2240, 806, 150), (1250, 822, 130))


def on(mesh, unit, row, k, back):
    away = PANEL.away_at(row)
    size = k * away / PANEL.focal
    x, y = PANEL.spot(unit, away + back * size)
    kit.stand(mesh, (x, y, -0.02), size, index=THING)
    return x, y, size


def build(camera, look_only=False):
    cinders.lay(PANEL, POOLS, far=at(0, 0, 7 * stair.GOING, GATE)[1])
    wall.stand(GATE)
    stair.stand(GATE)
    for unit, row, tall, paint, side in MAGNETS:
        on(magnet(paint, side, 60 + side), unit, row, tall / 1.2, 0.22)
    unit, row, tall = LEVER
    x, y, k = on(lever(2, on=False), unit, row, tall / 0.90, 0.18)
    glow((x + 0.5 * k, y - 0.9 * k, 1.1 * k), 5, "#ffcf8a", 0.3)      # the one small lamp in the dark
    sheen.under(STORM, PANEL)
    return camera
