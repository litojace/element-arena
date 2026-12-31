"""The street's air (coil_hours.py)."""
from coil_hours import CLEAR, STORM

SKY = STORM.sky
AIR = {"west": STORM.near, "whole": CLEAR.near, "out": STORM.near}
SETTLE = {}
