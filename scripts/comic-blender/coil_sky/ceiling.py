"""The storm's clouds alone: the far storm and both towns are laid before them
(air.py, BACKED)."""
from dataclasses import replace

from coil_hours import ABOVE, STORM
from coil_town import thunder


def build(camera, look_only=False):
    thunder.ceiling(camera)
    replace(STORM, sun=ABOVE).light()
    return camera
