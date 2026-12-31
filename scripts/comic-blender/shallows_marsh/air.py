"""The marsh's air: the Shallows' own at dusk."""
from dataclasses import replace

from shallows_dusk import NEAR_AIR, SKY  # noqa: F401

AIR = {"mid": replace(NEAR_AIR, melt=(541, 562), pen=0.6), "pot": NEAR_AIR}
SETTLE = {}
