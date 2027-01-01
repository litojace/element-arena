"""The evening of the goodbyes (atrium-front)."""
from promenade_hours import EAST_DUSK

from . import court


def build(camera, look_only=False):
    court.stand(34)
    EAST_DUSK.light()
    return camera
