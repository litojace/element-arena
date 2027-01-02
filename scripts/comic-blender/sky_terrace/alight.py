"""All three braziers burning. Two pictures come of it: the fires alone
(sky-terrace-fires, by air.py's PART) and all their light (sky-terrace-glow,
lamplight.py)."""
import trailkit  # noqa: F401
import kit
from hearth_town.fire import blaze
from kinds import FIRE
from lantern_yard.lamps import glow
from peaks_hours import NIGHT

from . import deck

TALL = 1.12


def build(camera, look_only=False):
    deck.stand(lit=True)
    for i, (unit, row) in enumerate(deck.FIRES):
        x, y = deck.on(unit, row)
        z = deck.COALS * deck.BOWL
        kit.stand(blaze(i + 1), (x, y - 0.02, z), (0.40, 0.40, TALL), 0, FIRE).visible_shadow = False
        glow((x, y - 0.22, z + 0.30), 120, "#ff9a3c", 0.12)
        glow((x, y - 0.05, z + 0.85), 150, "#ffa850", 0.20)
    NIGHT.light()
    return camera
