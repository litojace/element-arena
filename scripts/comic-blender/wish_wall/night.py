"""The Wall by night, every wish still on it (wish-wall-night)."""
from dataclasses import replace

from peaks_hours import NIGHT

from . import wall


def build(camera, look_only=False):
    wall.stand(night=True)
    replace(NIGHT, fill=(NIGHT.fill[0], 0.52), sun=(NIGHT.sun[0], 1.0, *NIGHT.sun[2:])).light()
    return camera
