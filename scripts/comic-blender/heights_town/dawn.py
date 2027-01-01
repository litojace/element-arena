"""The town waking, as the Nest's balcony sees it (heights-town-dawn)."""
from floating_stones import stone
from heights_hours import SUNRISE

from . import town


def build(camera, look_only=False):
    town.stand(camera, look_only, from_nest=True)
    stone.cloud_light(0.5, "#fbe0d8")
    SUNRISE.light()
    return camera
