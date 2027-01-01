"""The hole two of them dig in one go, the road's whole depth, by the moon."""
import trailkit  # noqa: F401

from pit import dig

from .light import moonrise

UNIT = 2016        # across the picture, where chapters/finale-tunnel.ts digs
AWAY, LONG = 8.4, 1.35


def build(camera, look_only=False):
    dig(camera, unit=UNIT, away=AWAY, half_wide=0.76, half_long=LONG, deep=1.8, seed=5, bank=1.2, stones=60, reach=1.35, dark=0.05)
    moonrise()
    return camera
