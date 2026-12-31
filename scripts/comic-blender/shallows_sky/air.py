"""The bay's air by day."""
from dataclasses import replace

from shallows_light import FAR_AIR, SKY

CLOUD_SHADE = SKY.cloud[0]  # the shaded side of the clouds that drift over it
AIR = {"far_wreck": FAR_AIR, "far_dock": FAR_AIR, "cumulus": replace(FAR_AIR, least=0.0, most=0.0, pen=0.0, sea=(CLOUD_SHADE, *SKY.cloud[1:]))}
SETTLE = {}
SKIED = {"far_wreck": None, "far_dock": None}  # the sky behind all of it
UPRIGHT = ("cumulus",)  # clouds that stand facing us: all of one as far
