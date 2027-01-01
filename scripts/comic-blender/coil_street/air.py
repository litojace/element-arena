"""The street's air (coil_hours.py)."""
from coil_hours import CLEAR, STORM
from coil_town.lamps import GLOW

SKY = STORM.sky
AIR = {"west": STORM.near, "whole": CLEAR.near, "out": STORM.near}
SETTLE = {}
HALOS = {"west": GLOW, "whole": GLOW}
