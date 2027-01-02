"""The same by moonlight (plaza-night-tiers)."""
from . import tiers


def build(camera, look_only=False):
    return tiers.build(camera, look_only, evening=False, calm=0.9)
