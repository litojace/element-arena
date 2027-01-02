"""The whole of it, the lamps they carry shining behind them."""
import trailkit  # noqa: F401
import lamps
from roots_deep.views import PANEL
from roots_deep.wood import hanging, wood
from roots_hours import DARK

from . import tunnel
from .tunnel import AWAY, FLOOR, FOOT, MIDDLE, WIDE, X

BEFORE = AWAY - 0.55
FRAMES = (([(MIDDLE - WIDE - 90, 1060), (MIDDLE - WIDE - 20, 560), (MIDDLE - 880, 280), (MIDDLE - 430, 112), (MIDDLE + 60, 40), (MIDDLE + 420, -90)], (0.32, 0.12), 891, 0.0),
          ([(MIDDLE + WIDE + 120, 1080), (MIDDLE + WIDE + 30, 600), (MIDDLE + 900, 330), (MIDDLE + 520, 166), (MIDDLE + 150, 60), (MIDDLE - 170, -90)], (0.38, 0.13), 894, -0.35))
LONG = ((-420, 736), (-90, 742), (504, 772), (1368, 792), (2160, 806), (2592, 850), (2844, 960), (2960, 1130))

# Theirs, one behind another down the tunnel; the nearest light the roots' edges.
LAMPS = ((X, AWAY + 7.6, 260), (X - 1.6, AWAY + 4.4, 110), (X + 1.6, AWAY + 4.4, 110), (X - 1.1, AWAY + 1.3, 60), (X + 1.1, AWAY + 1.3, 60))


def build(camera, look_only=False):
    tunnel.stand()
    for points, thick, seed, nearer in FRAMES:
        wood([(unit, row, BEFORE + nearer) for unit, row in points], thick, seed)
    wood([(unit, row, 8.6) for unit, row in LONG], (0.325, 0.29), 861)
    hanging("fringe", [(MIDDLE + u, BEFORE + 0.25, PANEL.eye - (row - PANEL.horizon) * BEFORE / PANEL.focal) for u, row in ((-720, 236), (-560, 180), (-470, 160), (-250, 120), (-40, 106), (60, 100), (190, 120), (420, 168), (700, 262), (860, 340), (1010, 470))], 896, (0.12, 0.30))
    for x, y, power in LAMPS:
        lamps.light((x, y, FLOOR + 0.55), power, "#ffdfb4", 0.25)
    DARK.light(0.25)
    return camera
