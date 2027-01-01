"""The Terrace at dusk, every brazier cold (sky-terrace-mid)."""
from peaks_hours import DUSK

from . import deck


def build(camera, look_only=False):
    deck.stand()
    DUSK.light()
    return camera
