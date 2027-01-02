"""What is left of the storm's clouds once it is over, before the stars
(air.py, BACKED)."""
from dataclasses import replace

from coil_hours import ABOVE, CLEAR
from coil_town import thunder


def build(camera, look_only=False):
    thunder.ceiling(camera, thunder.LEFT, 81, 0.55)
    replace(CLEAR, sun=ABOVE).light()
    return camera
