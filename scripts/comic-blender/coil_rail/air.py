"""The storm's air (coil_hours.py); far off the stones melt into it."""
from dataclasses import replace

from coil_hours import STORM

SKY = STORM.sky
AIR = {"rail": replace(STORM.near, near=9.0, far=60.0, most=0.75, melt=(541, 560))}
SETTLE = {}
