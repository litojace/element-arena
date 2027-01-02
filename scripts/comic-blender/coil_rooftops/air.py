"""The rooftops' air (coil_hours.py)."""
from dataclasses import replace

from coil_hours import STORM

SKY = STORM.sky
AIR = {"rooftops": replace(STORM.far, least=0.0, most=0.46)}
SETTLE = {}
