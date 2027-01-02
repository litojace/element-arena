"""The Spire with its windows lit. What they add to night.py's picture is the
light that dips (lamplight.py)."""
import lamps

from . import night


def build(camera, look_only=False):
    night.build(camera, look_only, shining=1.0)
    lamps.kindle()
    return camera
