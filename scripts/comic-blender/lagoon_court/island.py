"""The bank of sand in the court's middle, dry while the tide comes back
(`island` in backdrops/shallows-ground.ts, and ENDS.island for its edges)."""
import trailkit  # noqa: F401
from shallows_dusk import dusk
from shallows_marsh import plants
from standing import Place

from drifts import rounded

from . import court
from .floor import Floor
from .views import PANEL

# Its edge: across, the row it shows on.
EDGE = ((860, 765), (945, 806), (1300, 840), (1800, 856), (2300, 840), (2655, 806), (2740, 765), (2560, 702), (2280, 672), (1800, 664), (1320, 672), (1040, 702))
HIGH, SLOPE = 0.135, 0.30
# Across, the row each clump's foot shows on, how tall. At the back, by the wall,
# and past the bank's two ends: whoever walks or sits on the bank is nearer.
REEDS = ((790, 655, 0.58, 0), (2790, 655, 0.52, 2))
ON_IT = ((1282, 800, 0.62), (2210, 806, 0.55), (1820, 826, 0.6), (2420, 800, 0.6), (1110, 806, 0.55), (2040, 822, 0.5))


def bank():
    spots = [PANEL.spot(u, PANEL.away_at(row)) for u, row in EDGE]
    return rounded(spots), HIGH, SLOPE


def ground():
    return Floor(bank=bank(), seed=4)


def stand(p):
    court.stand(p, [(u, PANEL.away_at(row, 0.09), k) for u, row, k in ON_IT], 63)
    for u, row, tall, seed in REEDS:
        p.stand(plants.reeds, seed, u, PANEL.away_at(row), tall, 0.5 * seed, sink=0.02)


def build(camera, look_only=False):
    stand(Place(PANEL, ground()))
    dusk()
    return camera
