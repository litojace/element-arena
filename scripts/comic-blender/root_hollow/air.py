"""The air there: the dark under the ground, darkest behind the one who hides."""
from dataclasses import replace

from roots_hours import DARK

SKY = DARK.sky
AIR = {"back": replace(DARK.near, haze="#2c2129", most=0.80), "front": DARK.near, "loose": DARK.near}
SETTLE = {}
