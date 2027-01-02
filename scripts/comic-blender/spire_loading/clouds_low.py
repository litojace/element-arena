"""Soft clouds of fog low over the ranges, behind the Spire's land and clear of
the tower (air.py, BACKED)."""
import trailkit  # noqa: F401
from trails_end.clouds import Flat
from trails_end.cumulus import cloud, land
import model

# Across, foot, how wide, puffs, how flat (trails_end/cumulus.py), in this frame.
CLOUDS = ((1745, 330, 3.0, 26, 0.60), (2470, 345, 2.3, 18, 0.56), (2800, 338, 2.7, 24, 0.50))


def build(camera, look_only=False):
    for i, (x, row, wide, many, flat) in enumerate(CLOUDS):
        cloud(i + 41, x / 100, row, wide, many, flat)
    land(height=-11)
    model.sun()
    model.sky()
    return Flat()
