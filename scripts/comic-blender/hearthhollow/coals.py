"""The first hearth's light and coals without its flames, for the comic's own
moving fire: not shipped (caught.py is what hearthhollow-hearth shows)."""
from peaks_hours import DUSK

from . import square


def build(camera, look_only=False):
    square.stand(first=True, flames=False)
    DUSK.light()
    return camera
