"""The stop's air (coil_hours.py)."""
from dataclasses import replace

from coil_hours import STORM
from coil_town.lamps import GLOW

SKY = STORM.sky
AIR = {"stop": replace(STORM.near, least=0.10, most=0.34), "platform": STORM.near, "rail": STORM.near, "tram": STORM.near}
SETTLE = {}
HALOS = {"platform": GLOW}
