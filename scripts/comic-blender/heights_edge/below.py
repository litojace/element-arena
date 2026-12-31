"""The sea of cloud from above, no horizon to it (heights-below)."""
import cloud_floor
from fog import Room, Vapor
from heights_hours import EVENING

AS_FOG = dict(seed=811, calm=0.40, room=Room(long=0.36, grow=0.35, tall=0.65), bands=((11, 28, 820),), soft=0.17, much=0.80, vapor=Vapor(fine=True))


def heap_wide(row, horizon):
    return 300 + 190 * (row / 900)


def build(camera, look_only=False):
    cloud_floor.lay(camera, bottom=1060, first=-camera.horizon - 140, seed=811, wide_at=heap_wide, fog=AS_FOG)
    EVENING.light(EVENING.over_clouds)
    return camera
