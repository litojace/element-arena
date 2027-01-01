"""The balcony at sunrise, the airship at it (heights-balcony)."""
from floating_stones import stone
from heights_hours import SUNRISE

from . import deck, ship


def build(camera, look_only=False):
    ship.stand(camera)
    deck.stand(camera)
    stone.cloud_light(0.5, "#fbe0d8")
    SUNRISE.light()
    return camera
