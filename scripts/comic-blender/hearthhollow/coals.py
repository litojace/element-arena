"""The first hearth caught, at sunset: its light and its coals. Only what they
add is shipped (hearthhollow-hearth; lamplight.py), and the flames are the
comic's own, which move (backdrops/hearthhollow.ts)."""
from peaks_hours import DUSK

from . import square


def build(camera, look_only=False):
    square.stand(first=True, flames=False)
    DUSK.light()
    return camera
