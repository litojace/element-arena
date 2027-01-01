"""The first hearth catching, at sunset: only its light is shipped
(hearthhollow-hearth; lamplight.py)."""
from peaks_hours import DUSK

from . import square


def build(camera, look_only=False):
    square.stand(first=True)
    DUSK.light()
    return camera
