"""The tunnel by its light, without the shadows that light throws
(roots-tunnel)."""
from . import place


def build(camera, look_only=False):
    place.build()
    return camera
