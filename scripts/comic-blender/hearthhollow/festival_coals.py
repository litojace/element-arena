"""Every hearth, window and lantern alight: only what they add is shipped
(hearthhollow-lights; lamplight.py). The open hearth has only its coals: the
flames are the comic's own, which move (backdrops/hearthhollow.ts)."""
from peaks_hours import NIGHT

from . import square


def build(camera, look_only=False):
    square.stand(lit=True, lanterns="lit", flames=False)
    NIGHT.light()
    return camera
