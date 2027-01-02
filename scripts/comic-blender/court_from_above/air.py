"""The court's air from above: near and clear, hardly any haze."""
from dataclasses import replace

from shallows_dusk import NEAR_AIR, SKY  # noqa: F401

CLEAR = replace(NEAR_AIR, near=14.0, far=60.0, most=0.35)
AIR = {"below": replace(CLEAR, pen=0.7), "near": replace(CLEAR, pen=0.7), "rim": CLEAR}
SETTLE = {}
