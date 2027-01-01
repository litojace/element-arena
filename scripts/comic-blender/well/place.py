"""Round the well: the square's old paving, sunk in grass, and further off the
way across the square."""
import trailkit  # noqa: F401
import numpy as np
from kinds import LITTLE
from vale import props

from meadow_ground import Meadow
from panel_camera import PanelCamera
from standing import Place, lay_ground, pebbles, sow
from stonework import paving
import world_noise as wn

from . import stones
from .views import RADIUS

DOWN = 0.20                                   # how far under the rim the ground lies
STAND = 4.2                                   # where the ground is laid out from: so far this side of the well


def off_the_paving(x, y):
    grown_over = np.maximum(0, wn.at(x, y, 0.8, 63, 4) - 0.53) * 4.0
    return grown_over - 0.25


class Sunk(Meadow):
    """The meadow, let down under the rim, with a hole for the well."""

    def heights(self, x, y, lie=None):
        k = lie or self.Lie(x, y)
        inside = np.hypot(k.x, k.y) < RADIUS + 0.10
        return np.where(inside, -4.0, super().heights(k.x, k.y, k) * 0.4 - DOWN)


GROUND = Sunk(off_the_paving, level=60.0, hills=0.0, seed=2, ragged=0.35)


def build(sea=None):
    """`sea`: the hour of the sea it brims with (stones.SEA), or none."""
    frame = PanelCamera(y=-STAND, focal=1500.0)
    p = Place(frame, GROUND)
    lay_ground(frame, (3.0, 16.0), GROUND)
    paving(p, "well-paving", 61, (-1.6, 10.5), 4.6, lambda y: 0.0, lambda x, y: 1.0 if np.hypot(x, y) < RADIUS + stones.RIM + 0.06 else 0.04, size=((0.13, 0.24), (0.17, 0.26)), corner=0.024, gap=0.016)
    sow(frame, GROUND, count=520_000, near=3.1, reach=13.0)  # from below the picture's foot
    r = np.random.default_rng(64)
    for i in range(90):
        u, away = float(r.uniform(300, 3300)), float(r.uniform(3.9, 10))
        x, y = frame.spot(u, away)
        if np.hypot(x, y) > RADIUS + 0.45 and GROUND.Lie([[x]], [[y]]).gap[0, 0] > 0.12:
            p.stand(props.flowers, i % 4 + 1, u, away, float(r.uniform(0.3, 0.42)), 0.0, LITTLE)
    pebbles(p, [(float(r.uniform(300, 3300)), float(r.uniform(3.4, 12))) for _ in range(160)])
    stones.round_wall()
    stones.rim()
    if sea:
        stones.sea(sea)
    else:
        stones.dry_bed()


