"""The town at dusk (heights-mid)."""
from floating_stones import stone
from heights_hours import EVENING

from . import town


def build(camera, look_only=False):
    town.stand(camera, look_only)
    stone.cloud_light()
    EVENING.light()
    return camera
