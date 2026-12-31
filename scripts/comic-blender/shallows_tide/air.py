"""The Flats' air by day, the tide out or in; the flood's far edge melts into
the far picture's sea."""
from dataclasses import replace

from shallows_light import NEAR_AIR, SKY  # noqa: F401

AIR = {"ebb": NEAR_AIR, "flood": replace(NEAR_AIR, melt=(586, 604)), "surge": NEAR_AIR}
SETTLE = {}
