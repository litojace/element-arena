"""The sea of cloud from above, no horizon to it (heights-below)."""
import cloud_floor
from heights_hours import EVENING


def heap_wide(row, horizon):
    return 300 + 190 * (row / 900)


def build(camera, look_only=False):
    cloud_floor.lay(camera, bottom=1060, first=-camera.horizon - 140, seed=811, wide_at=heap_wide)
    EVENING.light(EVENING.over_clouds)
    return camera
