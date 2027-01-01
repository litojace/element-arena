"""Looking up between the chimneys (hearthhollow-sky-roofs): two houses near,
two behind them, and a fence at the mount's edge, past it only sky. Places are
the painter's own (scenery/paint/hearthhollow-sky.ts)."""
from hearth_town import fence, flags, houses, wax
from hearth_town.houses import House
from peaks_hours import DUSK

from .views import PANEL

GROUND, FENCE = 786, 676                      # the rows of the paving's far end and of the fence's top
WOOD = "#8a5a3c"
HOUSES = (House(1210, GROUND + 10, 330, "slate", WOOD, True, 903), House(2420, GROUND + 10, 330, "honey", WOOD, False, 904),
          House(700, GROUND + 40, 540, "rust", WOOD, False, 901), House(2900, GROUND + 40, 540, "plum", WOOD, True, 902))
CANDLES = (1482, 818, 110, 146)


def build(camera, look_only=False):
    for h in HOUSES:
        houses.stand(h, PANEL)
    away = PANEL.away_at(GROUND) + 0.75
    flags.lay((-6.5, 6.5, 4.0, away + 0.1), keep=lambda x, y: abs(x) < y * 0.64 + 0.8, seed=45)
    fence.stand((PANEL.spot(-60, away)[0], PANEL.spot(3660, away)[0]), away, 55, PANEL.eye - (FENCE - PANEL.horizon) * away / PANEL.focal)
    unit, row, tall, seed = CANDLES
    near = PANEL.away_at(row)
    wax.group(PANEL.spot(unit, near)[0], near, tall * near / PANEL.focal, seed)
    DUSK.light()
    return camera
