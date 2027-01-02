"""The same coil with its current on."""
from . import coil_still


def build(camera, look_only=False):
    coil_still.stand(True)
    return camera
