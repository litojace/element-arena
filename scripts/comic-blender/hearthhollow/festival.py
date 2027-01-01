"""Every hearth, window and lantern alight: only what they add is shipped
(hearthhollow-lights; lamplight.py)."""
from peaks_hours import NIGHT

from . import square


def build(camera, look_only=False):
    square.stand(lit=True, lanterns="lit")
    NIGHT.light()
    return camera
