"""The Wall at first light (wish-wall-dawn)."""
from peaks_hours import DAWN

from . import wall


def build(camera, look_only=False):
    wall.stand()
    DAWN.light()
    return camera
