"""The fountain's bowls and its gem in the evening (fountain-tiers)."""
from plaza_hours import EVENING

from . import borrowed, fountain


def build(camera, look_only=False, hour=EVENING, calm=0.7):
    fountain.tiers()
    borrowed.calm(calm)
    fountain.gem()
    hour.light()
    return camera
