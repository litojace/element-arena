"""The Wreck's air: the Shallows' own by day; the sea's near edge melts into
the far picture's."""
from dataclasses import replace

from shallows_light import NEAR_AIR, SKY  # noqa: F401

AIR = {"mid": replace(NEAR_AIR, melt=(541, 562))}
SETTLE = {}
