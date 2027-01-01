"""The balcony by night, nobody moored at it (heights-lookout)."""
from floating_stones import stone
from heights_hours import NIGHT

from . import deck


def build(camera, look_only=False):
    deck.stand(camera)
    stone.cloud_light(0.45, "#8f86d6")
    NIGHT.light()
    return camera
