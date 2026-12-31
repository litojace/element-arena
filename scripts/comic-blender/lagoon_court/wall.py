"""The low wall round the court: blocks, a coping, and the waves set into it,
some of them long gone."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import hue
from shallows.stonework import ruin

from ruins import wall

from .views import PANEL

FOOT = PANEL.away_at(598)          # how far away it stands
HIGH, COPING = 0.30, 0.085
# One wave, its foot a unit wide.
WAVE = ((0.0, 0.0), (0.22, 0.10), (0.38, 0.32), (0.50, 0.68), (0.68, 0.94), (0.90, 0.98), (1.04, 0.80), (1.03, 0.58), (0.92, 0.46),
        (0.90, 0.62), (0.80, 0.70), (0.70, 0.60), (0.68, 0.38), (0.78, 0.16), (1.0, 0.0))
GONE = ((8, 11), (31, 32), (52, 55), (68, 68))  # by number, from the left


def build():
    x0, x1 = PANEL.spot(-450, FOOT)[0], PANEL.spot(4050, FOOT)[0]
    s = kit.Shape("court-wall")
    wall(s, x0, x1, FOOT + 0.16, -0.06, 1, HIGH + 0.06, 0.30, 1.25, (ruin(0), ruin(1)))
    wall(s, x0, x1, FOOT + 0.15, HIGH, 1, COPING, 0.40, 1.6, (ruin(0),))
    s.use(hue("#2f8f92", second="#4aa9a4", mottle=0.15, worn=0.35, vary=0))
    size, apart = 0.185, 0.262
    for i in range(int((x1 - x0) / apart)):
        if any(a <= i <= b for a, b in GONE) or s.rnd.random() < 0.05:
            continue
        x = x0 + i * apart
        s.slab([(x + u * size * 1.15, 0.058 + v * size) for u, v in WAVE][::-1], FOOT + 0.004, FOOT + 0.05)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
