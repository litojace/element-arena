"""The air over the row."""
from gardens_moon import FAR_AIR, NEAR_AIR, sky

from .street import MOON_AT

AIR = {"far": FAR_AIR} | {name: NEAR_AIR for name in ("row", "strayed", "set_down", "window", "lit")}
SKY = sky(MOON_AT, 440)
SETTLE = {}
