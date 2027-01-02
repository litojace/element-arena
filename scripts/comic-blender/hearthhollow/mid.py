"""The square at sunset, every hearth cold (hearthhollow-mid)."""
from peaks_hours import DUSK

from . import square


def build(camera, look_only=False):
    square.stand()
    DUSK.light()
    return camera
