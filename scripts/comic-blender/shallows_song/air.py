"""The beach's air: the Shallows' day (shallows_light.py)."""
from shallows_light import FAR_AIR, NEAR_AIR, SKY  # noqa: F401

WAVES = ("swell", "curl", "spent")
AIR = {"far": FAR_AIR, "mid": NEAR_AIR, **{wave: NEAR_AIR for wave in WAVES}}
SETTLE = {}
