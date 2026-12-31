"""The landing's air by night; the water's far edge melts into the far
picture's sea."""
from dataclasses import replace

from shallows_moon import NEAR_AIR, SKY  # noqa: F401

AIR = {"steps": replace(NEAR_AIR, melt=(548, 568))}
SETTLE = {}
