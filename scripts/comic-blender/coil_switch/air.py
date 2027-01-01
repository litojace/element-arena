"""The Switchyard's air (coil_hours.py)."""
from coil_hours import STORM
from halos import Halo

SKY = STORM.sky
AIR = {"yard": STORM.near}
SETTLE = {}
HALOS = {"yard": Halo("#ffd9a0", tubes=1.0, moon=None)}         # each signal lights the air in its own color
