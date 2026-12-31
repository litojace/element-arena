"""The same with its four posts and the wall's little flames burning: only
what that adds is shipped, over the unlit one (lamplight.py)."""
from gardens_moon import moonlight

from . import court, lamps


def build(camera, look_only=False):
    court.court(lit=True)
    lamps.stand(True)
    lamps.kindle()
    for at in court.flames():
        lamps.glow(at, 1.6, size=0.03)
    moonlight()
    return camera
