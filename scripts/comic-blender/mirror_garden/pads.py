"""The pads nearest the eye, along the foot of the pond from above
(mirror-garden-lilies)."""
import trailkit  # noqa: F401
import kit
from kinds import THING
from kit import Shape

from promenade_hours import GARDEN

from . import lilies
from .above import NEAR, POOL
from .views import ABOVE, Spot


def build(camera, look_only=False):
    for i, (unit, row, r, flower) in enumerate(NEAR):
        at, s = Spot(ABOVE, unit, row), Shape("near-pad", i)
        lilies.pad(s, 1.0, i)
        if flower:
            lilies.lotus(s, (0.10, -0.05, 0.05), 0.60, lilies.PETALS[i % 2])
        kit.stand(s.mesh(), (at.x, at.y, POOL.level), r * at.k, 0, THING)
    GARDEN.light()
    return camera
