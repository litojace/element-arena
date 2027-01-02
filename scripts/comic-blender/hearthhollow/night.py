"""The square by night, no lamp lit and no lantern hung (hearthhollow-night-mid)."""
from peaks_hours import NIGHT

from . import square


def build(camera, look_only=False):
    square.stand()
    NIGHT.light()
    return camera
