"""The air over the whole garden: the Yard lies far off in it."""
from dataclasses import replace

from gardens_moon import FAR_AIR, NEAR_AIR

from .garden import SKY  # noqa: F401

_OVER = replace(NEAR_AIR, near=24.0, far=95.0, most=0.55, pen=0.7)
AIR = {"wide": _OVER, "near": _OVER, "middle": _OVER, "last": _OVER, "far": FAR_AIR}
SETTLE = {}
