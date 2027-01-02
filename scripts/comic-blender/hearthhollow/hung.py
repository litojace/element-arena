"""That night with the lanterns hung, still dark: only they are shipped
(hearthhollow-lanterns, by air.py's CHANGED)."""
from peaks_hours import NIGHT

from . import square


def build(camera, look_only=False):
    square.stand(lanterns="cold")
    NIGHT.light()
    return camera
