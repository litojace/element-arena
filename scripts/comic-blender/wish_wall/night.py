"""The Wall by night, every wish still on it (wish-wall-night)."""
from peaks_hours import NIGHT

from . import wall


def build(camera, look_only=False):
    wall.stand()
    NIGHT.light()
    return camera
