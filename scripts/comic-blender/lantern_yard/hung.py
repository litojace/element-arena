"""The yard after the fight, only Duskveil's lantern burning, hung on the far
left post: what its light adds (lamplight.py). The lantern itself stays the
game's own picture (YARD_LIGHTS.lantern, scenery/gardens-lights.ts)."""
from gardens.yard_lantern import GLOWING, OUT

from . import court, lamps
from .views import PANEL

AT = (1390, 575)  # its middle in the picture


def build(camera, look_only=False):
    court.court()
    lamps.stand([GLOWING, OUT, OUT, OUT])  # its light fills the glass it hangs beside
    post = PANEL.away_at(664)
    for before, power in ((0.60, 95), (2.00, 330)):  # its pool, and how far that reaches: to Inkpurr's feet
        away = post - before
        lamps.glow((PANEL.spot(AT[0], away)[0], away, PANEL.eye - (AT[1] - PANEL.horizon) * away / PANEL.focal), power, lamps.FLAME)
    return camera
