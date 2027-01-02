"""The square in the dead of night: the moon and four lamps are all the light
there is (plaza-night-square)."""
from plaza_hours import NIGHT

from . import square


def build(camera, look_only=False):
    square.stand(False, look_only)
    NIGHT.light()
    return camera
