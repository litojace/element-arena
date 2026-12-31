"""Driftdock's air from afar: the Shallows' own by day, a little thicker over
the village and the Wreck."""
from dataclasses import replace

from shallows_light import NEAR_AIR, SKY  # noqa: F401

AIR = {"wide": replace(NEAR_AIR, near=14.0, far=70.0), "ladder": NEAR_AIR}
SETTLE = {}
