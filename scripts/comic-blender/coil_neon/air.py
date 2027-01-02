"""The roof's air (coil_hours.py), the signs' light standing in the rain."""
from dataclasses import replace

from coil_hours import STORM
from halos import Halo

SKY = STORM.sky
AIR = {"roof": replace(STORM.near, bloom=1.1)}
SETTLE = {}
HALOS = {"roof": Halo("#ffd08a", 2.4, 0.5, moon=None, tubes=1.6)}
