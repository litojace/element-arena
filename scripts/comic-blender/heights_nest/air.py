"""The Nest's air by night and at sunrise. It is seen from far off through a
long lens: the haze begins behind it."""
from dataclasses import replace

from heights_hours import AFTER_DARK, NIGHT, SUNRISE

_clear = lambda air: replace(air, near=26.0, far=120.0)
AIR = {"night": _clear(NIGHT.near), "dawn": _clear(SUNRISE.near)}
SKY = NIGHT.sky
SETTLE = {}
HALOS = {"night": AFTER_DARK}
