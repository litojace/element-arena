"""The same deck through a longer lens, for a face close by."""
from dataclasses import replace

from . import deck

NEARER = 2.3


def build(camera, look_only=False):
    deck.build(camera, look_only)
    return replace(camera, focal=camera.focal * NEARER)
