"""The fountain's bowls and its gem in the evening (fountain-tiers)."""
from plaza_hours import EVENING, NIGHT

from . import borrowed, fountain, water


def build(camera, look_only=False, evening=True, calm=0.7):
    fountain.tiers(evening)
    borrowed.calm(calm, but=(water.blue(evening),))
    fountain.gem()
    (EVENING if evening else NIGHT).light()
    return camera
