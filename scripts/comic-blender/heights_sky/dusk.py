"""The evening with Snoozaku's Cloud Deck afloat over the town: the trail
map's own Nest (heights/nest.py) on its hanging rock, cloud drawn up under it
(heights-dusk)."""
import trailkit  # noqa: F401
import kit
from cloud_floor import heap
from heights import nest, palette as P
from heights.props import crystals
from heights_hours import EVENING
from kinds import CLOUDSEA, THING
from kit import Shape, hue

from .over_the_clouds import over

MOON = (1494, 212, 46)
DECK = (2036, 356, 430)  # its middle, its deck's row, how wide
AWAY = 60.0


def rock():
    """What the deck stands on, at the Nest's own size: roots of violet stone."""
    s = Shape("nest-rock", 5).use(hue(P.ROCK, second=P.ROCK_LIT, strata=(P.ROCK_DEEP, 9), mottle=0.18, worn=0.35, vary=0.02))
    s.lathe([(0.03, -1.75), (0.30, -1.30), (0.85, -0.80), (1.60, -0.34), (2.05, -0.02), (2.0, 0.04)], 30, (0, 0.60, 0), wobble=0.22, smooth=False)
    for x, down, r in ((-1.45, 0.95, 0.42), (-0.80, 1.45, 0.46), (0.72, 1.55, 0.44), (1.35, 1.05, 0.40), (0.1, 1.2, 0.5)):
        s.lathe([(0.02, -down), (0.4 * r, -down * 0.6), (r, -0.12)], 10, (x, 0.35, 0), wobble=0.28, smooth=False)
    return s.mesh()


def build(camera, look_only=False):
    unit, row, wide = DECK
    k = wide * AWAY / camera.focal / (2 * nest.HALF)
    x, y = camera.spot(unit, AWAY)
    z = camera.eye + (camera.horizon - row) * AWAY / camera.focal - nest.HIGH * k
    kit.stand(nest.nest(), (x, y, z), k, index=THING)
    kit.stand(rock(), (x, y, z - 0.13 * k), k, index=THING)
    kit.stand(crystals(3), (x + 0.9 * k, y - 0.35 * k, z - 0.75 * k), 0.9 * k, index=THING)
    for i, (dx, down, size) in enumerate(((-1.75, 1.75, 0.62), (-1.0, 1.95, 0.50), (1.55, 1.85, 0.70), (0.65, 2.05, 0.46), (2.3, 1.95, 0.40))):
        kit.stand(heap(760 + i, 0.25), (x + dx * k, y - 0.6 * k, z - down * k), size * k, index=CLOUDSEA)
    return over(camera, EVENING, MOON)
