"""Indoors: near and clear; the sky shows through the door only."""
from gardens_moon import NEAR_AIR, sky

from .outside import MOON

AIR = {"far": NEAR_AIR}
SKY = sky(MOON[:2], 352)
SETTLE = {}
