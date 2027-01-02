"""The town's air from above (coil_hours.py): wet air lies between its rows."""
from dataclasses import replace

from coil_hours import CLEAR, STORM
from coil_town import coils
from coil_town.lamps import GLOW

SKY = STORM.sky
_WET, _DRY = (replace(h.near, near=15.0, far=62.0, least=0.0, most=0.42) for h in (STORM, CLEAR))
AIR = {"west": _WET, "east": _WET, "out": _WET, "whole": _DRY, "wire": STORM.near}
SETTLE = {}
HALOS = {name: replace(GLOW, strong=0.5, tubes=coils.AIR) for name in ("west", "east", "out", "whole")}
