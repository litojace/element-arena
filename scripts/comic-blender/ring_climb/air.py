"""The stair's air (coil_hours.py)."""
from coil_hours import STORM
from coil_town import coils
from halos import Halo

SKY = STORM.sky
_LIT = tuple(f"lit_{i}" for i in range(1, 5))
AIR = {name: STORM.near for name in ("dark", "gate", *_LIT)}
SETTLE = {}
HALOS = {name: Halo("#ffcf7e", 2.6, 0.6, moon=None, tubes=coils.AIR) for name in AIR}
