"""The Terrace by night, still cold (sky-terrace-night)."""
from peaks_hours import NIGHT

from . import deck


def build(camera, look_only=False):
    deck.stand()
    NIGHT.light()
    return camera
