"""The festival's lights with only coals in the open hearth, for the comic's own
moving fire (festival.py is what hearthhollow-lights shows)."""
from peaks_hours import NIGHT

from . import square


def build(camera, look_only=False):
    square.stand(lit=True, lanterns="lit", flames=False)
    NIGHT.light()
    return camera
