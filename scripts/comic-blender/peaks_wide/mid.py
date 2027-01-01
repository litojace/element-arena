"""The mount, the village on it, and the road in (peaks-mid)."""
from peaks_hours import DUSK

from . import road, shelves, village


def build(camera, look_only=False):
    shelves.stand()
    village.stand()
    road.stand()
    DUSK.light()
    return camera
