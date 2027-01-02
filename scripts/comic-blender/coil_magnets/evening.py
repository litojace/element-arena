"""An evening long before: the carts in two tidy rows, the sun low behind the
town, everything's shade long toward us (magnet-yard-evening)."""
from coil_hours import EVENING

from . import yard

ROWS = (330, 600, 880, 2800, 3060, 3335)


def build(camera, look_only=False):
    yard.stand([(unit, 0.0, 0.0, 0.0, (i + i // 3) % 3) for i, unit in enumerate(ROWS)], 2590)
    EVENING.light()
    return camera
