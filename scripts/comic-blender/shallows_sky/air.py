"""The bay's air by day."""
from dataclasses import replace

from shallows_light import FAR_AIR, SKY

AIR = {"far_wreck": FAR_AIR, "far_dock": FAR_AIR, "clouds": replace(FAR_AIR, sea=SKY.cloud)}
UPRIGHT = ("clouds",)
SETTLE = {}
SKIED = {"far_wreck": None, "far_dock": None}  # the sky behind all of it
