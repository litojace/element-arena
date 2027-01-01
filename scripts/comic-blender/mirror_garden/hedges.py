"""Its green: clipped hedges with a cornice, topiary in marble pots, cypresses
beyond, beds of flowers."""
import math

import trailkit  # noqa: F401
import kit
from glass_town import flowers
from glass_town.green import CYPRESS_TALL
from kinds import LITTLE, THING
from kit import Shape, timber
from marblework import pot
from nature import hedge, leaves, leafy
from promenade.land import marble
from promenade.props import cypress, topiary

from .views import Spot

GREEN = ("#3f7d45", "#5b9a50", "#98c566")   # shade, body, light: a little of the Glare in all three
BALLS_TALL, CONE_TALL = 0.866, 1.02       # as built


def wall(camera, x0, x1, foot, tall, deep=0.7, cornice=0.0, seed=1):
    """A clipped hedge across the picture; `cornice`: how far its top, left to
    grow thicker, stands out (picture units)."""
    a, b = Spot(camera, x0, foot), Spot(camera, x1, foot)
    h, out = tall * a.k, cornice * a.k
    s = Shape("garden-hedge", seed)
    hedge(s, GREEN, a.x, b.x, a.y, a.y + deep, h)
    if cornice:
        s.move((0, 0, h - 3.2 * out))
        hedge(s, GREEN, a.x - out, b.x + out, a.y - out, a.y + deep, 3.6 * out)
        s.move()
    return kit.stand(s.mesh(), (0, 0, 0), index=THING)


def pilasters(camera, units, foot, tall, wide=150, proud=16, seed=1):
    """Where a long wall is left to grow a little proud of itself."""
    for i, unit in enumerate(units):
        at = Spot(camera, unit, foot)
        s, k = Shape("pilaster", seed + i), at.k
        hedge(s, GREEN, at.x - wide / 2 * k, at.x + wide / 2 * k, at.y - proud * k, at.y + 0.2, tall * k)
        kit.stand(s.mesh(), (0, 0, 0), index=THING)


def _cone(seed):
    s = Shape("cone", seed)
    pot(s, 0, 0, 0.13, 0.19, marble)
    s.use(timber("#8c6a48")).tube([(0, 0, 0.12), (0, 0, 0.9)], 0.020, 8)
    leaf = leaves(GREEN)
    for i in range(17):
        u = i / 16
        r = 0.205 * (1 - u) + 0.012
        leafy(s, (0, 0, 0.27 + 0.70 * u), r, leaf, (1, 1, 0.55), int(3300 * r * r) + 12, (0.020, 0.034), -0.8)
    return s.mesh()


def clipped(camera, unit, row, tall, shape, seed):
    """Topiary: "balls" on a stem, or a "cone"."""
    at = Spot(camera, unit, row)
    make, full = (topiary, BALLS_TALL) if shape == "balls" else (_cone, CONE_TALL)
    kit.stand(make(seed), at.on, tall * at.k / full, seed * 1.3, THING)


def cypresses(camera, trees, foot):
    """(across, how tall they show over the row `foot`)."""
    for i, (unit, tall) in enumerate(trees):
        at = Spot(camera, unit, foot)
        kit.stand(cypress(False, i % 4), at.on, tall * at.k / CYPRESS_TALL, i * 1.1, THING)


def bed(camera, x0, x1, row, tall, many, r=11.5, seed=1):
    """A heap of flowers along the picture, highest in its middle."""
    at, s = Spot(camera, (x0 + x1) / 2, row), Shape("bed", seed)
    k, n = at.k, max(1, round((x1 - x0) / 90))
    for i in range(n):
        u = (i + 0.5) / n
        high = tall * (0.62 + 0.38 * math.sin(math.pi * u)) * k
        left = (x0 + (x1 - x0) * i / n - 1800) * k
        flowers.heap(s, ((left, left + (x1 - x0) / n * k), (at.y, at.y + 26 * k), (0.1 * high, 0.86 * high)), many // n, r * k)
    kit.stand(s.mesh(), (0, 0, 0), index=LITTLE)
