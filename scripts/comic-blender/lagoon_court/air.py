"""The court's air: the Shallows' own at dusk."""
from kinds import WATER

from shallows_dusk import NEAR_AIR, SKY  # noqa: F401

AIR = {"court": NEAR_AIR, "island": NEAR_AIR, "tide": NEAR_AIR}
SETTLE = {}
PART = {"return": ("tide", (WATER,))}
