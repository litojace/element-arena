"""The ship's near side alone (heights-hull), cut where the balcony stands
before it."""
import trailkit  # noqa: F401
import bpy
from floating_stones import stone
from heights_hours import SUNRISE

from . import deck, ship


def build(camera, look_only=False):
    ship.near_side(camera)
    before = set(bpy.data.objects)
    deck.stand(camera)
    for o in set(bpy.data.objects) - before:
        o.is_holdout = True
    stone.cloud_light(0.5, "#fbe0d8")
    SUNRISE.light()
    return camera
