"""The evening bay's air with the sun where the court sees it."""
from dataclasses import replace

from shallows_dusk import FAR_AIR, SUN_AT
from shallows_dusk import SKY as BAY_SKY

from .far import SUN_ACROSS

AIR = {"far": FAR_AIR}
SKY = replace(BAY_SKY, glow_at=(SUN_ACROSS, SUN_AT[1], BAY_SKY.glow_at[2]))
SETTLE = {}
SUN = (SUN_ACROSS, SUN_AT[1], 44, "#fff3cf")
