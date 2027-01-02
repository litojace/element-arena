"""The same with them: what they darken is roots-tunnel-shade."""
from . import place


def build(camera, look_only=False):
    place.build(throws=True)
    return camera
