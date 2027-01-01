"""The night road with the hunt's lamps held up over it. What they add to
mid.py's picture is the comic's own picture of the lamps (lamplight.py), so a
panel can dim them."""
import lamps

from . import mid
from .lanterns import hold_up


def build(camera, look_only=False):
    mid.build(camera, look_only)
    hold_up()
    lamps.kindle()
    return camera
