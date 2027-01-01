"""What lies outside it: a lawn, a clipped hedge, cypresses, the Sun Atrium to
the east."""
import trailkit  # noqa: F401
import kit
from glass_town.green import CYPRESS_TALL
from kinds import GRASS, THING
from kit import Shape, hue
from nature import hedge
from promenade import palette as P
from promenade.atrium import atrium
from promenade.props import cypress

from .views import PANEL

HEDGE_AT, HEDGE_TALL, BEYOND, SIZE = 13.9, 0.572, 19.6, 1.12
CYPRESSES = (150, 640, 1290, 1640, 2990, 3420)


def stand(atrium_at, noon, cypresses=CYPRESSES):
    s = Shape("hedge", 8)
    hedge(s, P.HEDGE, -9.6, 9.6, HEDGE_AT, HEDGE_AT + 0.8, HEDGE_TALL)
    kit.stand(s.mesh(), (0, 0, 0), index=THING)
    s = Shape("lawn").use(hue("#7fae58", second="#a6cc70", mottle=0.18, grain=22, bump=0.6, worn=0, vary=0))
    s.sheet([[(x, y, -0.012) for x in (-60, 60)] for y in (4, 90)], smooth=False)
    kit.stand(s.mesh(), (0, 0, 0), index=GRASS)
    for i, u in enumerate(cypresses):
        x, y = PANEL.spot(u, BEYOND - 1.5 + (i % 2))
        kit.stand(cypress(False, i % 4), (x, y, 0), (270 + (i % 3) * 40) * BEYOND / PANEL.focal / CYPRESS_TALL, i, THING)
    x, y = PANEL.spot(atrium_at, BEYOND)
    kit.stand(atrium(noon), (x, y, 0), SIZE, index=THING)
