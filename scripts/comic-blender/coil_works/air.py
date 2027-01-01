"""The shed's air: the storm's night outside, working lamps within."""
from dataclasses import replace

from coil_hours import STORM

SKY = STORM.sky
NEAR = replace(STORM.near, least=0.03, most=0.20)
AIR = {"floor": NEAR, "hush": NEAR, "screen": NEAR, "front": STORM.near}
SETTLE = {}
