"""All three braziers burning: only their light is shipped (sky-terrace-glow,
lamplight.py). The fires themselves are the comic's own, which move
(backdrops/sky-terrace.ts)."""
import trailkit  # noqa: F401
from lantern_yard.lamps import glow
from peaks_hours import NIGHT

from . import deck


def build(camera, look_only=False):
    deck.stand(lit=True)
    for unit, row in deck.FIRES:
        x, y = deck.on(unit, row)
        z = deck.COALS * deck.BOWL
        glow((x, y - 0.22, z + 0.30), 120, "#ff9a3c", 0.12)
        glow((x, y - 0.05, z + 0.85), 150, "#ffa850", 0.20)
    NIGHT.light()
    return camera
