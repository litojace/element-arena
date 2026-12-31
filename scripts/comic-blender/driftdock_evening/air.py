"""Driftdock's air just after sunset; the tide's far edge melts into the far
picture's sea."""
from dataclasses import replace

from shallows_late import NEAR_AIR, SKY  # noqa: F401

AIR = {"evening": replace(NEAR_AIR, near=14.0, melt=(553, 572)), "bell_arm": NEAR_AIR, "bell_only": NEAR_AIR}
SETTLE = {}
